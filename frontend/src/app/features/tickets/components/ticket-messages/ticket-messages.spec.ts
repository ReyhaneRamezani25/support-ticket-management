import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketMessages } from './ticket-messages';

describe('TicketMessages', () => {
  let component: TicketMessages;
  let fixture: ComponentFixture<TicketMessages>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketMessages]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TicketMessages);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
