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

  getStatusLabel(status: string): string {
    switch (status) {
      case 'Open':
        return 'باز';

      case 'In Progress':
        return 'در حال بررسی';

      case 'Waiting for User':
        return 'منتظر پاسخ';

      case 'Resolved':
        return 'حل‌ شده';

      default:
        return status;
    }
  }

  getPriorityLabel(priority: string): string {
    switch (priority) {
      case 'High':
        return 'بالا';

      case 'Medium':
        return 'متوسط';

      case 'Low':
        return 'پایین';

      default:
        return priority;
    }
  }

  onTicketClick(){
    this.ticketSelected.emit(this.ticket.id);
  }

}
