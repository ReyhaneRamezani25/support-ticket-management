import { Injectable,inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ICreateTicketRequest,ITicket, IUpdateTicketStatusRequest } from '../../../shared/models/ticket.model';
import { ITicketMessage,ISendTicketMessageRequest } from '../../../shared/models/ticket-message.model';
import { IAssignTicketRequest } from '../../../shared/models/ticket.model';
import { ITicketStats } from '../../../shared/models/ticket-stats.model';
import { HttpClientBase } from '../../../core/services/http-client-base';
@Injectable({
  providedIn: 'root',
})
export class Ticket {
  private _http = inject(HttpClientBase);

  getTickets():Observable<ITicket[]>{
    return this._http.get<ITicket[]>('api/tickets');
  }

  getTicketDetails(ticketId:number):Observable<ITicket>{
    return this._http.get<ITicket>(`api/tickets/${ticketId}`);
  }

  createTicket(data:ICreateTicketRequest):Observable<ITicket>{
    return this._http.post<ITicket,ICreateTicketRequest>('api/tickets', data);
  }

  getTicketMessages(ticketId:number):Observable<ITicketMessage[]>{
    return this._http.get<ITicketMessage[]>(`api/tickets/${ticketId}/messages`);
  }

  sendTicketMessage(ticketId:number , data:ISendTicketMessageRequest):Observable<ITicketMessage>{
    return this._http.post<ITicketMessage,ISendTicketMessageRequest>(`api/tickets/${ticketId}/messages`, data);
  }

  claimTicket(ticketId:number):Observable<ITicket>{
    return this._http.post<ITicket,{}>(`api/tickets/${ticketId}/claim`,{});
  }

  assignTicket(ticketId:number , data:IAssignTicketRequest):Observable<ITicket>{
    return this._http.patch<ITicket,IAssignTicketRequest>(`api/tickets/${ticketId}/assign`, data);
  }

  updateTicketStatus(ticketId:number ,data:IUpdateTicketStatusRequest):Observable<ITicket>{
    return this._http.patch<ITicket,IUpdateTicketStatusRequest>(`api/tickets/${ticketId}/status`, data);
  }

  getDashboardStats():Observable<ITicketStats>{
    return this._http.get<ITicketStats>('api/tickets/dashboard/stats');
  }

}
