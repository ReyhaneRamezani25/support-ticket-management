import { Component,computed,inject,OnInit,signal } from '@angular/core';
import { IUser,IDeleteUserResponse } from '../../../../shared/models/user.model';
import { User } from '../../services/user';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DeleteUserModal } from '../delete-user-modal/delete-user-modal';
import { DetailUserModal } from '../detail-user-modal/detail-user-modal';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
@Component({
  selector: 'app-users-table',
  imports: [MatTableModule,MatButtonModule,MatIconModule,MatDialogModule,MatProgressSpinnerModule,MatInputModule,MatFormFieldModule],
  templateUrl: './users-table.html',
  styleUrl: './users-table.scss',
})
export class UsersTable implements OnInit {
  private _user = inject(User);
  private _dialog = inject(MatDialog);
  private _dialogDetail = inject(MatDialog);

  users = signal<IUser[]>([]);
  searchValue = signal<string>('');

  filteredUsers = computed<IUser[]>(()=>{
    const users = this.users();
    const search = this.searchValue().trim().toLowerCase();

    if(!search){
      return users;
    }

    return users.filter(u=>u.fullName.toLowerCase().includes(search)|| u.email.toLowerCase().includes(search)
    || u.role.toLocaleLowerCase().includes(search) || this.getRoleLabel(u.role).includes(search));
  })

  displayedColumns: string[] = [
    'fullName',
    'email',
    'role',
    'actions'
  ];

  isLoading = false;
  isDeletingUserId: number | null = null;

  errorMessage = '';
  successMessage = '';

  userToDelete : IUser | null = null;

  ngOnInit(): void {
      this.loadUsers();
  }

  loadUsers(){
    this.isLoading = true;
    this.errorMessage = '';

    this._user.getUsers().subscribe({
      next:(response)=>{
        this.users.set(response);
        this.isLoading = false;
      },
      error:(err)=>{
        this.errorMessage = err.error?.detail || 'خطا در دریافت کاربران';
        this.isLoading = false;
      }
    })
  }

  onSearchChange(value:string):void{
    this.searchValue.set(value);
  }

   getRoleLabel(role: IUser['role']): string {
    switch (role) {
      case 'employee':
        return 'کاربر عادی';

      case 'support_agent':
        return 'کارشناس پشتیبانی';

      case 'admin':
        return 'مدیر سیستم';

      default:
        return role;
    }
  }

  requestDelete(user:IUser){
    if (this.isDeletingUserId !== null) {
      return;
    }

    const dialogRef = this._dialog.open(DeleteUserModal, {
      width: '430px',
      maxWidth: '95vw',
      direction: 'rtl',
      data: user,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean | undefined) => {

      if (confirmed) {
        this.userToDelete = user;
        this.deleteUser();
      }

    });

  }

  cancelDelete(){
    this.userToDelete = null;
  }

  deleteUser(){
    if(!this.userToDelete || this.isDeletingUserId !== null){
      return;
    }

    const user = this.userToDelete;

    this.isDeletingUserId = user.id;
    this.errorMessage = '';
    this.successMessage = '';

    this._user.deleteUser(this.isDeletingUserId).subscribe({
      next:(response)=>{
        this.successMessage = response.message || 'کاربر با موفقیت حذف شد.';
        this.userToDelete = null;
        this.isDeletingUserId = null;
        this.users.update(users =>
        users.filter(u => u.id !== user.id))
      },
      error:(err)=>{
        this.errorMessage = err.error?.detail || 'خطا در حذف کاربر';
        this.isDeletingUserId = null;
        this.userToDelete = null;
      }
    })
  }

  openDetailModal(user:IUser){
    const dialogRef = this._dialogDetail.open(DetailUserModal, {
      width: '430px',
      maxWidth: '95vw',
      direction: 'rtl',
      data: user,
      disableClose: true
    });
  }

}
