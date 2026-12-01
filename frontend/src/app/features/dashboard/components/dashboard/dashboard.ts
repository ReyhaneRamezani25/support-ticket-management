import { Component,inject,OnInit } from '@angular/core';
import { Auth } from '../../../auth/services/auth';
import { TicketFilter } from '../ticket-filter/ticket-filter';
import { ITicketFilterOption } from '../../models/ticket-filter.model';
import { MatButtonModule } from '@angular/material/button';
import { Ticket } from '../../services/ticket';
import { TicketList } from '../ticket-list/ticket-list';
import { ITicket } from '../../../../shared/models/ticket.model';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AddUserModal } from '../../../users/components/add-user-modal/add-user-modal';
import { UsersTable } from '../../../users/components/users-table/users-table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
@Component({
  selector: 'app-dashboard',
  imports: [TicketFilter,MatButtonModule,TicketList,RouterLink,UsersTable,MatFormFieldModule,MatSelectModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private _auth = inject(Auth);
  private _ticket = inject(Ticket);
  private _router  = inject(Router);
  private _dialog = inject(MatDialog);

  currentUser = this._auth.getCurrentUser();
  filterOptions : ITicketFilterOption[] = [];
  selectedFilter : string = 'all';
  selectedPriority: string = 'all';
  allTickets: ITicket[] = [];
  filteredTickets: ITicket[] = [];
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.setFilterOptions();
    this.loadTickets();
  }

  setFilterOptions(){

    if(this.currentUser?.role==='employee'){
      this.filterOptions = [
        { label: 'همه تیکت‌ ها', value: 'all' },
        { label: 'تیکت‌ های باز', value: 'active' },
        { label: 'تیکت‌ های جدید', value: 'Open' },
        { label: 'در حال بررسی', value: 'In Progress' },
        { label: 'منتظر پاسخ', value: 'Waiting for User' },
        { label: 'حل‌ شده', value: 'Resolved' }
      ];
    }

    else if(this.currentUser?.role==='support_agent'){
      this.filterOptions = [
        { label: 'همه تیکت‌ ها', value: 'all' },
        { label: 'تیکت‌ های جدید', value: 'new' },
        { label: 'تیکت‌ های من', value: 'mine' },
        { label: 'تیکت‌ های باز', value: 'active' },
        { label: 'در حال بررسی', value: 'In Progress' },
        { label: 'منتظر پاسخ کاربر', value: 'Waiting for User' },
        { label: 'حل‌ شده', value: 'Resolved' }
      ];
    }

    else{
      this.filterOptions = [
        { label: 'همه تیکت‌ ها', value: 'all' },
        { label: 'تیکت‌ های باز', value: 'active' },
        { label: 'تیکت‌ های جدید', value: 'Open' },
        { label: 'تخصیص‌ یافته', value: 'assigned' },
        { label: 'در حال بررسی', value: 'In Progress' },
        { label: 'منتظر پاسخ', value: 'Waiting for User' },
        { label: 'حل‌ شده', value: 'Resolved' },
        { label: 'جدول کاربران', value: 'users' }
      ];
    }
  }

  onFiterChange(value:string){
    this.selectedFilter = value;
    this.applyFilter();
  }

  onPriorityChange(value: string): void {
    this.selectedPriority = value;
  }

  get displayedTickets():ITicket[]{
    if(this.selectedPriority==='all'){
      return this.filteredTickets;
    }

    return this.filteredTickets.filter(t=> t.priority===this.selectedPriority);

  }


  loadTickets(){
    this.isLoading = true;
    this.errorMessage = '';

    this._ticket.getTickets().subscribe({
      next:(response)=>{
        this.allTickets = response;
        this.applyFilter();
        this.isLoading = false;
      },
      error:(err)=>{
        this.errorMessage = err.error?.detail || 'خطا در دریافت تیکت‌ ها';
        this.isLoading = false;
      }
    })
  }

  applyFilter(){
    if (this.selectedFilter === 'users') {
      return;
    }

    if(this.selectedFilter==='all'){
       this.filteredTickets = [...this.allTickets];
       return;
    }

    if(this.selectedFilter === 'active'){
      if(this.currentUser?.role==='support_agent'){
        this.filteredTickets = this.allTickets.filter(
          ticket => ticket.status!=='Resolved' && ticket.assigned_to_id === this.currentUser?.id
        )
      }
      else{
        this.filteredTickets = this.allTickets.filter(
          ticket => ticket.status !== 'Resolved'
      );
      }
      return;
    }

    
    if(this.selectedFilter === 'Open'){
      this.filteredTickets = this.allTickets.filter(
        ticket => ticket.status === 'Open'
      );
      return;
    }

    if (this.selectedFilter === 'In Progress') {
      this.filteredTickets = this.allTickets.filter(
        ticket => ticket.status === 'In Progress'
      );
      return;
    }

    if (this.selectedFilter === 'Waiting for User') {
      this.filteredTickets = this.allTickets.filter(
        ticket => ticket.status === 'Waiting for User'
      );
      return;
    }

    if (this.selectedFilter === 'Resolved') {
      this.filteredTickets = this.allTickets.filter(
        ticket => ticket.status === 'Resolved'
      );
      return;
    }

    if (this.selectedFilter === 'new') {
      this.filteredTickets = this.allTickets.filter(
        ticket => ticket.status === 'Open' && ticket.assigned_to_id === null
      );
      return;
    }

    if (this.selectedFilter === 'mine') {
      this.filteredTickets = this.allTickets.filter(
        ticket => ticket.assigned_to_id === this.currentUser?.id
      );
      return;
    }

    if (this.selectedFilter === 'assigned') {
      this.filteredTickets = this.allTickets.filter(
        ticket => ticket.assigned_to_id !== null
      );
      return;
    }

    this.filteredTickets = [];
  }

  onTicketSelected(ticketId:number):void{
    this._router.navigate(['/tickets',ticketId]);
  }

  openAddUserModal(){

    const dialogRef = this._dialog.open(AddUserModal, {
      width: '500px',
      maxWidth: '95vw',
      direction: 'rtl',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(response => {

      if(response){
        console.log('کاربر ایجاد شد:', response);
      }

    });

  }

}
