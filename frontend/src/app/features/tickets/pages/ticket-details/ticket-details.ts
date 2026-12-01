import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Ticket } from '../../../dashboard/services/ticket';
import { Auth } from '../../../auth/services/auth';
import { ITicket, TicketStatus } from '../../../../shared/models/ticket.model';
import { ITicketMessage } from '../../../../shared/models/ticket-message.model';
import { ISupportAgent } from '../../../../shared/models/support-agent.model';
import { TicketPriorityLabelPipe } from '../../../../shared/pipes/ticket-priority-label-pipe';
import { TicketStatusLabelPipe } from '../../../../shared/pipes/ticket-status-label-pipe';
import { PersianShortDatePipe } from '../../../../shared/pipes/persian-short-date-pipe';
import { TicketMessages } from '../../components/ticket-messages/ticket-messages';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { concatMap } from 'rxjs';
import {RouterLink } from '@angular/router';

@Component({
  selector: 'app-ticket-details',
  imports: [TicketPriorityLabelPipe,TicketStatusLabelPipe,PersianShortDatePipe,TicketMessages,MatButtonModule,MatFormFieldModule,MatSelectModule,RouterLink],
  templateUrl: './ticket-details.html',
  styleUrl: './ticket-details.scss',
})
export class TicketDetails implements OnInit {

  private _ticket = inject(Ticket);
  private _route = inject(ActivatedRoute);
  private _auth = inject(Auth);

  currentUser = this._auth.getCurrentUser();

  ticket: ITicket | null = null;
  messages: ITicketMessage[] = [];
  supportAgents: ISupportAgent[] = [];

  errorMessage = '';
  claimErrorMessage = '';
  replyErrorMessage = '';
  agentsErrorMessage = '';
  assignErrorMessage = '';

  isLoading = false;
  isMessagesLoading = false;
  isClaiming = false;
  isSending = false;
  isLoadingAgents = false;
  isAssigning = false;

  selectedAgentId: number | null = null;

  ngOnInit(): void {
    const ticketId = Number(this._route.snapshot.paramMap.get('id'));

    if (!ticketId || Number.isNaN(ticketId)) {
      this.errorMessage = 'شناسه تیکت معتبر نیست.';
      return;
    }

    this.loadTicket(ticketId);
  }

  loadTicket(ticketId: number): void {
    this.isLoading = true;

    this._ticket.getTicketDetails(ticketId).subscribe({
      next: (response) => {
        this.ticket = response;
        this.isLoading = false;
        this.loadMessages(ticketId);

        if (this.canAdminAssign) {
          this.loadSupportAgents();
        }
      },
      error: (err) => {
        this.errorMessage = err.error?.detail || 'خطا در دریافت اطلاعات تیکت';
        this.isLoading = false;
      }
    });
  }

  loadMessages(ticketId: number): void {
    this.isMessagesLoading = true;

    this._ticket.getTicketMessages(ticketId).subscribe({
      next: (response) => {
        this.messages = response;
        this.isMessagesLoading = false;
      },
      error: () => {
        this.isMessagesLoading = false;
      }
    });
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

  get canAdminAssign(): boolean {
    return this.currentUser?.role === 'admin'
        && this.ticket?.assigned_to_id === null;
  }

  claimTicket(): void {
    if (
      !this.ticket ||
      this.ticket.assigned_to_id !== null ||
      this.currentUser?.role !== 'support_agent'
    ) {
      return;
    }

    this.isClaiming = true;
    this.claimErrorMessage = '';

    this._ticket.claimTicket(this.ticket.id).subscribe({
      next: (response) => {
        this.ticket = response;
        this.isClaiming = false;
      },
      error: (err) => {
        this.claimErrorMessage = err.error?.detail || 'خطا در دریافت تیکت';
        this.isClaiming = false;
      }
    });
  }

  onReplySubmitted(data: { message: string; status: TicketStatus }): void {
    if (
      !this.ticket ||
      this.isSending ||
      (!this.canAgentReply && !this.canUserReply)
    ) {
      return;
    }

    const ticketId = this.ticket.id;
    const isAgent = this.canAgentReply;

    this.isSending = true;
    this.replyErrorMessage = '';

    const resolveWithoutMessage =
      isAgent &&
      data.status === 'Resolved' &&
      !data.message.trim();

    const request$ = resolveWithoutMessage
      ? this._ticket.updateTicketStatus(ticketId, {
          status: 'Resolved'
        })
      : this._ticket.sendTicketMessage(ticketId, {
          message: data.message
        }).pipe(
          concatMap(() => {
            if (isAgent) {
              return this._ticket.updateTicketStatus(ticketId, {
                status: data.status
              });
            }

            return this._ticket.getTicketDetails(ticketId);
          })
        );

    request$.subscribe({
      next: (response) => {
        this.ticket = response;
        this.isSending = false;
        this.loadMessages(ticketId);
      },
      error: (err) => {
        this.replyErrorMessage = err.error?.detail || 'ارسال پیام یا تغییر وضعیت با خطا مواجه شد.';
        this.isSending = false;

        this.loadMessages(ticketId);

        this._ticket.getTicketDetails(ticketId).subscribe({
          next: (response) => {
            this.ticket = response;
          }
        });
      }
    });
  }

  loadSupportAgents(): void {
    this.isLoadingAgents = true;
    this.agentsErrorMessage = '';

    this._ticket.getSupportAgents().subscribe({
      next: (response) => {
        this.supportAgents = response;
        this.isLoadingAgents = false;
      },
      error: (err) => {
        this.agentsErrorMessage = err.error?.detail || 'خطا در دریافت فهرست کارشناسان';
        this.isLoadingAgents = false;
      }
    });
  }

  onAgentSelectionChange(agentId: number): void {
    this.selectedAgentId = agentId;
    this.assignErrorMessage = '';
  }

  assignTicketToAgent(): void {
    if (
      !this.ticket ||
      !this.canAdminAssign ||
      this.selectedAgentId === null ||
      this.isAssigning
    ) {
      return;
    }

    this.isAssigning = true;
    this.assignErrorMessage = '';

    this._ticket.assignTicket(this.ticket.id, {
      assigned_to_id: this.selectedAgentId
    }).subscribe({
      next: (response) => {
        this.ticket = response;
        this.selectedAgentId = null;
        this.isAssigning = false;
      },
      error: (err) => {
        this.assignErrorMessage = err.error?.detail || 'خطا در اختصاص تیکت به کارشناس';
        this.isAssigning = false;
      }
    });
  }
}
