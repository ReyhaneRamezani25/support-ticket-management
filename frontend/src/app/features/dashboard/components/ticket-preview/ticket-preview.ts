import { Component,Input } from '@angular/core';
import { ITicket } from '../../../../shared/models/ticket.model';
import { PersianShortDatePipe } from '../../../../shared/pipes/persian-short-date-pipe';
import { MatCardModule } from '@angular/material/card';
@Component({
  selector: 'app-ticket-preview',
  imports: [PersianShortDatePipe,MatCardModule],
  templateUrl: './ticket-preview.html',
  styleUrl: './ticket-preview.scss',
})
export class TicketPreview {
  @Input({ required: true }) ticket!: ITicket;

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

}
