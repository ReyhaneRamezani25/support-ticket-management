
import { ITicketUser } from './ticket.model';


export interface ITicketMessage {
  id: number;
  ticket_id: number;
  sender_id: number;
  message: string;
  sender: ITicketUser;
  created_at: string;
}


export interface ISendTicketMessageRequest {
  message: string;
}
