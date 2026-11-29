import { Component,Input,Output,EventEmitter } from '@angular/core';
import { ITicket } from '../../../../shared/models/ticket.model';
import { TicketPreview } from '../ticket-preview/ticket-preview';
@Component({
  selector: 'app-ticket-list',
  imports: [TicketPreview],
  templateUrl: './ticket-list.html',
  styleUrl: './ticket-list.scss',
})
export class TicketList {
  @Input() tickets: ITicket[] = [];
  @Output() ticketSelected = new EventEmitter<number>();
  onTicketSelected(ticketId:number):void{
    this.ticketSelected.emit(ticketId);
  }

}
