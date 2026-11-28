import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ITicketFilterOption } from '../../models/ticket-filter.model';
@Component({
  selector: 'app-ticket-filter',
  imports: [],
  templateUrl: './ticket-filter.html',
  styleUrl: './ticket-filter.scss',
})
export class TicketFilter {
  @Input() options:ITicketFilterOption[] = [];
  @Input() selectedValue: string = 'all';
  @Output() filterChange = new EventEmitter<string>();

  selectFilter(value:string){
    this.filterChange.emit(value);
  }

}
