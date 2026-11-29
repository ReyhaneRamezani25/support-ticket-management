
import { Component,inject,OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Ticket } from '../../../dashboard/services/ticket';
import { Auth } from '../../../auth/services/auth';
import { ITicket,TicketStatus } from '../../../../shared/models/ticket.model';
import { ITicketMessage } from '../../../../shared/models/ticket-message.model';
import { TicketPriorityLabelPipe } from '../../../../shared/pipes/ticket-priority-label-pipe';
import { TicketStatusLabelPipe } from '../../../../shared/pipes/ticket-status-label-pipe';
import { PersianShortDatePipe } from '../../../../shared/pipes/persian-short-date-pipe';
import { TicketMessages } from '../../components/ticket-messages/ticket-messages';
import { MatButtonModule } from '@angular/material/button';
import { concatMap } from 'rxjs';

@Component({
  selector: 'app-ticket-details',
  imports: [TicketPriorityLabelPipe,TicketStatusLabelPipe,PersianShortDatePipe,TicketMessages,MatButtonModule],
  templateUrl: './ticket-details.html',
  styleUrl: './ticket-details.scss',
})
export class TicketDetails implements OnInit {
    private _ticket = inject(Ticket);
    private _router = inject(ActivatedRoute);
    private _auth = inject(Auth);

    currentUser = this._auth.getCurrentUser();

    ticket: ITicket | null = null;
    messages: ITicketMessage[] = [];

    errorMessage = '';
    claimErrorMessage = '';
    replyErrorMessage = '';

    isLoading = false;
    isMessagesLoading = false;
    isClaiming = false;
    isSending = false;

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
          this.loadMessages(ticketId);
        },
        error:(err)=>{
          this.errorMessage = 'خطا در دریافت اطلاعات تیکت';
          this.isLoading = false;
        }
      })
    }

    loadMessages(ticketId:number){
      this.isMessagesLoading = true;

      this._ticket.getTicketMessages(ticketId).subscribe({
        next:(response)=>{
          this.messages = response;
          this.isMessagesLoading = false;
        },
        error:(err)=>{
          this.isMessagesLoading = false;
          console.error('خطا در دریافت پیام‌ها:',err);
        }
      })
    }

    get canAgentReply(): boolean {
      return this.currentUser?.role === 'support_agent'
          && this.ticket?.assigned_to_id === this.currentUser?.id
          && this.ticket?.status === 'In Progress';
    }

    get canUserReply(): boolean {
      return this.currentUser?.role === 'employee'
          && this.ticket?.created_by_id === this.currentUser?.id
          && this.ticket?.status === 'Waiting for User';
    }

    claimTicket():void{
      if(!this.ticket || this.ticket.assigned_to_id !== null || this.currentUser?.role !== 'support_agent'){
          return;
      }

      this.isClaiming = true;
      this.claimErrorMessage = '';

      this._ticket.claimTicket(this.ticket.id).subscribe({
          next:(response)=>{
              this.ticket = response;
              this.isClaiming = false;
          },
          error:(err)=>{
              this.claimErrorMessage = err.error?.detail || 'خطا در دریافت تیکت';
              this.isClaiming = false;
          }
      })
    }

    onReplySubmitted(data: {message:string;status:TicketStatus}):void{
      if(!this.ticket || this.isSending || (!this.canAgentReply && !this.canUserReply)){
          return;
      }

      const ticketId = this.ticket.id;
      const isAgent = this.canAgentReply;

      this.isSending = true;
      this.replyErrorMessage = '';

      this._ticket.sendTicketMessage(ticketId,{message:data.message}).pipe(
          concatMap(() => {
              if(isAgent){
                  return this._ticket.updateTicketStatus(ticketId,{status:data.status});
              }

              return this._ticket.getTicketDetails(ticketId);
          })
      ).subscribe({
          next:(response)=>{
              this.ticket = response;
              this.isSending = false;
              this.loadMessages(ticketId);
          },
          error:(err)=>{
              this.isSending = false;
              this.replyErrorMessage = err.error?.detail || 'ارسال پیام یا تغییر وضعیت با خطا مواجه شد.';

              this.loadMessages(ticketId);

              this._ticket.getTicketDetails(ticketId).subscribe({
                  next:(response)=>{
                      this.ticket = response;
                  }
              });
          }
      });
    }

}
