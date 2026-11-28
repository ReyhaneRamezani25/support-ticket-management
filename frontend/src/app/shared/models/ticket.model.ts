
export type TicketPriority = 'Low' | 'Medium' | 'High';

export type TicketStatus =
  | 'Open'
  | 'In Progress'
  | 'Waiting for User'
  | 'Resolved';


export interface ITicketUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
}


export interface ITicket {
  id: number;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  created_by_id: number;
  assigned_to_id: number | null;
  created_by: ITicketUser;
  assigned_to: ITicketUser | null;
  created_at: string;
  updated_at: string;
}


export interface ICreateTicketRequest {
  title: string;
  description: string;
  priority: TicketPriority;
}


export interface IUpdateTicketStatusRequest {
  status: TicketStatus;
}


export interface IAssignTicketRequest {
  assigned_to_id: number;
}
