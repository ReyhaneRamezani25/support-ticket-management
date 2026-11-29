import { Component,inject,OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Ticket } from '../../../dashboard/services/ticket';
import { ITicket } from '../../../../shared/models/ticket.model';
import { TicketPriorityLabelPipe } from '../../../../shared/pipes/ticket-priority-label-pipe';
import { TicketStatusLabelPipe } from '../../../../shared/pipes/ticket-status-label-pipe';
import { PersianShortDatePipe } from '../../../../shared/pipes/persian-short-date-pipe';
@Component({
  selector: 'app-ticket-details',
  imports: [TicketPriorityLabelPipe,TicketStatusLabelPipe,PersianShortDatePipe],
  templateUrl: './ticket-details.html',
  styleUrl: './ticket-details.scss',
})
export class TicketDetails implements OnInit {
  private _ticket = inject(Ticket);
  private _router = inject(ActivatedRoute);

  ticket: ITicket | null = null;
  errorMessage = '';
  isLoading = false;
  ngOnInit(){
    const ticketId = Number(this._router.snapshot.paramMap.get('id'));
    if(!ticketId || Number.isNaN(ticketId)){
      this.errorMessage = 'شناسه تیکت معتبر نیست.';
      return;
    }

    this.loadTicket(ticketId);

  }

  loadTicket(ticketId:number){
    this.isLoading = true;
    this._ticket.getTicketDetails(ticketId).subscribe({
      next:(response)=>{
        this.ticket = response;
        this.isLoading = false;
      },
      error:(err)=>{
        this.errorMessage = 'خطا در دریافت اطلاعات تیکت';
        this.isLoading = false;
      }
    })
  }


}
