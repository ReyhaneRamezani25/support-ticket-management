import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'ticketPriorityLabel'
})
export class TicketPriorityLabelPipe implements PipeTransform {

    transform(priority: string): string {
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
