import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { map, Observable, switchMap } from 'rxjs';

import { Sponsor } from '@tamu-gisc/gisday/platform/data-api';
import { SponsorService } from '@tamu-gisc/gisday/platform/ngx/data-access';
import { notFoundPage } from '@tamu-gisc/gisday/platform/ngx/common';
import { AsyncPipe } from '@angular/common';
import { MarkdownParsePipe } from '@tamu-gisc/common/ngx/pipes';

@Component({
  selector: 'tamu-gisc-sponsors-detail',
  templateUrl: './sponsors-detail.component.html',
  styleUrls: ['./sponsors-detail.component.scss'],
  imports: [AsyncPipe, MarkdownParsePipe]
})
export class SponsorsDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private readonly sponsorService = inject(SponsorService);
  private readonly router = inject(Router);

  public $sponsor: Observable<Partial<Sponsor>>;

  public ngOnInit() {
    this.$sponsor = this.route.params.pipe(
      map((params) => params['guid']),
      // A guid nothing has shows the site's not-found page, not a blank body (#3961).
      switchMap((sponsorGuid) => this.sponsorService.getEntity(sponsorGuid).pipe(notFoundPage(this.router)))
    );
  }
}
