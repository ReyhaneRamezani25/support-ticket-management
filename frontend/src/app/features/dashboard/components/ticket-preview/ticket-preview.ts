import { Component,Input,Output,EventEmitter } from '@angular/core';
import { ITicket } from '../../../../shared/models/ticket.model';
import { PersianShortDatePipe } from '../../../../shared/pipes/persian-short-date-pipe';
import { MatCardModule } from '@angular/material/card';
import { TicketPriorityLabelPipe } from '../../../../shared/pipes/ticket-priority-label-pipe';
import { TicketStatusLabelPipe } from '../../../../shared/pipes/ticket-status-label-pipe';
@Component({
  selector: 'app-ticket-preview',
  imports: [PersianShortDatePipe,MatCardModule,TicketPriorityLabelPipe,TicketStatusLabelPipe],
  templateUrl: './ticket-preview.html',
  styleUrl: './ticket-preview.scss',
})
export class TicketPreview {
  @Input({ required: true }) ticket!: ITicket;
  @Output() ticketSelected = new EventEmitter<number>();

  onTicketClick(){
    this.ticketSelected.emit(this.ticket.id);
  }

}
