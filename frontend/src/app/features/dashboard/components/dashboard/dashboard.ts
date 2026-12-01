import { Component,computed,inject,OnInit,signal } from '@angular/core';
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
import { DashboardFilter } from '../../services/dashboard-filter';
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
  private _dashboardFilter = inject(DashboardFilter);

  currentUser = this._auth.getCurrentUser();
  filterOptions : ITicketFilterOption[] = [];
  allTickets= signal<ITicket[]>([]);
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.setFilterOptions();
    this.loadTickets();
  }

  get selectedFilter():string{
    return this._dashboardFilter.selectedFilter();
  }

  get selectedPriority():string{
    return this._dashboardFilter.selectedPriority();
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
    this._dashboardFilter.selectedFilter.set(value);
  }

  onPriorityChange(value: string): void {
    this._dashboardFilter.selectedPriority.set(value);
  }


  loadTickets(){
    this.isLoading = true;
    this.errorMessage = '';

    this._ticket.getTickets().subscribe({
      next:(response)=>{
        this.allTickets.set(response);
        this.isLoading = false;
      },
      error:(err)=>{
        this.errorMessage = err.error?.detail || 'خطا در دریافت تیکت‌ ها';
        this.isLoading = false;
      }
    })
  }

  filteredTickets = computed<ITicket[]>(()=>{
    const tickets = this.allTickets();
    const filter = this._dashboardFilter.selectedFilter();

    if(filter === 'users'){
      return [];
    }

    if(filter === 'all'){
      return tickets;
    }

    if(filter === 'active'){
      if(this.currentUser?.role==='support_agent'){
        return tickets.filter(ticket => ticket.status!=='Resolved' && ticket.assigned_to_id === this.currentUser?.id);
      }

      return tickets.filter(ticket => ticket.status !== 'Resolved');
    }

    if(filter === 'Open'){
      return tickets.filter(ticket => ticket.status === 'Open');
  
    }

    if(filter === 'In Progress'){
      return tickets.filter(ticket => ticket.status === 'In Progress');
    }

    if(filter === 'Waiting for User'){
      return tickets.filter(ticket => ticket.status === 'Waiting for User');
    }

    if(filter === 'Resolved'){
      return tickets.filter(ticket => ticket.status === 'Resolved');
    }

    if (filter === 'new'){
      return tickets.filter(ticket => ticket.status === 'Open' && ticket.assigned_to_id === null);
    }

    if(filter === 'mine'){
      return tickets.filter(ticket => ticket.assigned_to_id === this.currentUser?.id);
    }

    if(filter === 'assigned'){
      return tickets.filter(ticket => ticket.assigned_to_id !== null);
    }

    return [];
  });

  displayedTickets = computed<ITicket[]>(()=>{
    const tickets = this.filteredTickets();
    const priority = this._dashboardFilter.selectedPriority();

    if(priority === 'all'){
      return tickets;
    }

    return tickets?.filter(ticket => ticket.priority === priority);
  })

  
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
