import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'ticketStatusLabel'
})
export class TicketStatusLabelPipe implements PipeTransform {

   transform(status: string): string {
    switch (status) {
      case 'Open':
        return 'جدید';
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

}
