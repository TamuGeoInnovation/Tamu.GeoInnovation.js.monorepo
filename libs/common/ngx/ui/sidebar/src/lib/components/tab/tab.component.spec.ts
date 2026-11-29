import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SidebarTabComponent } from './tab.component';

describe('SidebarTabComponent', () => {
  let component: SidebarTabComponent;
  let fixture: ComponentFixture<SidebarTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarTabComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SidebarTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // A click, Enter and Space each open the tab (#2535): Enter and Space did nothing, though the tab took focus.
  it.each([
    ['a click', new MouseEvent('click', { bubbles: true })],
    ['Enter', new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })],
    ['Space', new KeyboardEvent('keydown', { key: ' ', bubbles: true })]
  ])('says it was chosen on %s', (_how, event) => {
    const seen: Array<unknown> = [];

    component.$clicked.subscribe((clicked) => seen.push(clicked));
    (fixture.nativeElement as HTMLElement).querySelector('div[role=button]').dispatchEvent(event);

    expect(seen).toEqual([{ native: component }]);
  });

  it('is focusable and announced as a button', () => {
    const tab = (fixture.nativeElement as HTMLElement).querySelector('div');

    expect([tab.getAttribute('role'), tab.getAttribute('tabindex')]).toEqual(['button', '0']);
  });
});
