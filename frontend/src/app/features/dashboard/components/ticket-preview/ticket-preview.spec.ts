import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketPreview } from './ticket-preview';

describe('TicketPreview', () => {
  let component: TicketPreview;
  let fixture: ComponentFixture<TicketPreview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketPreview]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TicketPreview);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
