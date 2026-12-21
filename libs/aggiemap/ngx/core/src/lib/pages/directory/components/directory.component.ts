import { HttpClient } from '@angular/common/http';
import {
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  from,
  Observable,
  of,
  shareReplay,
  startWith,
  switchMap,
  tap
} from 'rxjs';
import { Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';

import { DatatableComponent, NgxDatatableModule } from '@swimlane/ngx-datatable';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { TextboxComponent } from '@tamu-gisc/ui-kits/ngx/forms';

import { AsyncPipe } from '@angular/common';
import { FooterComponent } from '@tamu-gisc/aggiemap/ngx/ui/shared';
import { TAMU_CAMPUS_STRUCTURES_URL } from '@tamu-gisc/common/datasets/geographic';
import { fetchAllAttributes, trimAttribute } from '@tamu-gisc/common/utils/database';

/**
 * The fields the table shows. `number` is what the map's `?bldg=` link takes, and the layer's own
 * `aggiemapbuildinglink` field confirms the convention - it holds `https://aggiemap.tamu.edu/?bldg=0007`
 * for the structure whose `number` is `0007`. That field is not read here because it is an absolute
 * production address: following it from development or localhost would leave the environment. The link is
 * built from `number` instead, so each row stays on the site the visitor is already on.
 */
const DIRECTORY_FIELDS = 'number,bldgname,abbrev';

@Component({
  selector: 'tamu-gisc-aggiemap-directory',
  templateUrl: './directory.component.html',
  styleUrls: ['./directory.component.scss'],
  imports: [RouterLink, FormsModule, ReactiveFormsModule, TextboxComponent, NgxDatatableModule, FooterComponent, AsyncPipe]
})
export class DirectoryComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);

  public readonly form = this.fb.group({
    search: this.fb.control<string | null>(null)
  });

  public readonly table = viewChild(DatatableComponent);

  public _rows$: Observable<Array<BuildingDirectoryEntry>>;

  public loadingIndicator = true;

  /**
   * What went wrong, when the layer could not be read. Shown instead of an empty table: a directory
   * missing its rows looks exactly like a directory, and this server refuses some paging requests
   * (#2127), so a failure says so rather than rendering nothing.
   */
  public readonly error = signal<string | null>(null);

  private _data$: Observable<Array<BuildingDirectoryEntry>>;

  public ngOnInit(): void {
    this._data$ = from(this.readBuildings()).pipe(shareReplay(1));

    this._rows$ = combineLatest([
      this._data$,
      this.form.controls.search.valueChanges.pipe(startWith(null), debounceTime(300), distinctUntilChanged())
    ]).pipe(
      tap(() => {
        this.loadingIndicator = true;
      }),
      switchMap(([data, search]) => {
        if (search) {
          const searchLower = search.toLowerCase();

          return of(
            data.filter(
              (building) =>
                building.name.toLowerCase().includes(searchLower) ||
                building.abbreviation.toLowerCase().includes(searchLower) ||
                building.number.toLowerCase().includes(searchLower)
            )
          );
        }

        return of(data);
      }),
      tap(() => {
        this.loadingIndicator = false;
        const table = this.table();
        if (table) {
          table.offset.set(0);
        }
      })
    );
  }

  /**
   * Every named building the main map draws, read from the map's own buildings layer.
   *
   * It used to come from `assets/data/building-directory.json`, a committed facilities inventory of 1,777
   * rows. **932 of those named a building the map does not have**, measured on 21 December 2026, so more
   * than half the directory's links went nowhere - the inventory covers places like Bryan and Houston CIS
   * space that are not on this map (#4222). Reading the layer the map draws means a row exists only if the
   * building does.
   *
   * Only structures with a name are listed. 1,021 of the layer's 1,987 rows carry no `bldgname` and no
   * other field holds one (#3992, open with the GIS team); a row showing a number alone helps nobody find
   * anything.
   */
  private async readBuildings(): Promise<Array<BuildingDirectoryEntry>> {
    try {
      const attributes = await fetchAllAttributes(
        (params) => firstValueFrom(this.http.get(`${TAMU_CAMPUS_STRUCTURES_URL}/query`, { params })),
        DIRECTORY_FIELDS
      );

      return attributes
        .map((attribute) => ({
          // Trimmed: eleven of this layer's text fields are stored padded with trailing spaces (#2736), which
          // would sort and filter wrongly and render with a tail of blanks.
          name: trimAttribute(attribute['bldgname']),
          number: trimAttribute(attribute['number']),
          abbreviation: trimAttribute(attribute['abbrev'])
        }))
        .filter((building) => building.name !== '');
    } catch (error) {
      this.error.set((error as Error)?.message ?? 'The buildings layer could not be read.');

      return [];
    }
  }
}

interface BuildingDirectoryEntry {
  name: string;
  number: string;
  abbreviation: string;
}
