import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { SidebarComponent } from './sidebar.component';
import { SidebarTabComponent } from '../tab/tab.component';

describe('SidebarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // No animations provider: the sidebar slides with CSS, not an @angular/animations trigger (#1218). It used to need
      // one because, zoneless, Angular renders a created component by itself (#1478).
      imports: [RouterTestingModule.withRoutes([{ path: 'test', component: SidebarComponent }]), SidebarComponent]
    }).compileComponents();
  });

  it('should create', () => {
    const sidebarComponent = TestBed.createComponent(SidebarComponent).componentInstance;

    const tabFixture = TestBed.createComponent(SidebarTabComponent);
    const sidebarTab = tabFixture.componentInstance;
    const press = () => (tabFixture.nativeElement as HTMLElement).querySelector<HTMLElement>('div[role=button]').click();
    tabFixture.componentRef.setInput('route', 'test');

    expect(sidebarComponent).toBeTruthy();
    // The tab a template would project, in place of the content query.
    Object.defineProperty(sidebarComponent, 'tabs', { value: () => [sidebarTab] });
    expect(sidebarComponent.ngAfterContentInit()).toBeUndefined();

    press();
    expect(sidebarComponent.currentView).toEqual(sidebarTab.route());
    expect(sidebarComponent.visible()).toBeTruthy();

    press();
    expect(sidebarComponent.currentView).toEqual(sidebarTab.route());
    expect(sidebarComponent.visible()).toBeFalsy();

    expect(sidebarComponent.ngOnDestroy()).toBeUndefined();
  });
});
