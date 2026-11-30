import { Component,inject,OnInit } from '@angular/core';
import { MAT_DIALOG_DATA,MatDialogRef,MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { UserRoleLabelPipe } from '../../../../shared/pipes/user-role-label-pipe';
import { IUser } from '../../../../shared/models/user.model';
import { ITicket } from '../../../../shared/models/ticket.model';
import { Ticket } from '../../../dashboard/services/ticket';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
@Component({
  selector: 'app-detail-user-modal',
  imports: [MatDialogModule,MatButtonModule,UserRoleLabelPipe,MatDividerModule,MatFormFieldModule],
  templateUrl: './detail-user-modal.html',
  styleUrl: './detail-user-modal.scss',
})
export class DetailUserModal implements OnInit {
  private _dialogRef = inject(MatDialogRef<DetailUserModal>);
  user = inject<IUser>(MAT_DIALOG_DATA);
  userTickets : ITicket[] = [];
  private _ticket = inject(Ticket);

  errorMessage = '';
  isLoading = false;

  allTicketNum = 0;
  newTicketNum = 0;
  openTicketNum = 0;
  inProgressTicketNum = 0;
  waitingToAnswerNum = 0;
  doneTicketNum = 0;
  ngOnInit(): void {
      this.loadUserDetail();
  }

  loadUserDetail(){
    this.errorMessage = '';
    this.isLoading = true;

    if(this.user.role==='employee' || this.user.role==='support_agent'){

      this._ticket.getUserRelatedTickets(this.user.id).subscribe({
        next:(response)=>{
          this.userTickets = response;
          this.isLoading = false;
          this.allTicketNum = this.userTickets.length;
          this.newTicketNum = this.userTickets.filter(t=>t.status==='Open').length;
          this.openTicketNum = this.userTickets.filter(t=>t.status!=='Resolved').length;
          this.inProgressTicketNum = this.userTickets.filter(t=>t.status==='In Progress').length;
          this.waitingToAnswerNum = this.userTickets.filter(t=>t.status==='Waiting for User').length;
          this.doneTicketNum = this.userTickets.filter(t=>t.status==='Resolved').length;

        },
        error:(err)=>{
          this.errorMessage = err.error?.detail || 'خطا در دریافت اطلاعات کاربر';
          this.isLoading = false;
        }
      })
    }
  }

  closeModal(){
    this._dialogRef.close();
  }



}
