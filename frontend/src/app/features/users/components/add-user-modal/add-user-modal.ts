import { Component,inject } from '@angular/core';
import { FormBuilder,ReactiveFormsModule,Validators } from '@angular/forms';
import { MatDialogModule,MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { User } from '../../services/user';
import { IUser,ICreateUserRequest } from '../../../../shared/models/user.model';
@Component({
  selector: 'app-add-user-modal',
  imports: [ReactiveFormsModule,MatDialogModule,MatFormFieldModule,MatInputModule,MatSelectModule,MatButtonModule],
  templateUrl: './add-user-modal.html',
  styleUrl: './add-user-modal.scss',
})
export class AddUserModal {
  private _fb = inject(FormBuilder);
  private _user = inject(User);
  private _dialogRef = inject(MatDialogRef<AddUserModal>);

  isSubmitting = false;
  errorMessage = '';

  userForm = this._fb.nonNullable.group({
    full_name: ['',[Validators.required , Validators.minLength(5),Validators.maxLength(50) , Validators.pattern(/^[آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیءئؤإأ\s\u200c]+$/u)]],
    email: ['',[Validators.required,Validators.email]],
    password: ['',[Validators.required,Validators.minLength(8)]],
    role: this._fb.nonNullable.control<IUser['role']>('employee', Validators.required)
  });

  submitUser(){
    if(this.userForm.invalid || this.isSubmitting){
      this.userForm.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.isSubmitting = true;

    const userData : ICreateUserRequest = this.userForm.getRawValue();

    this._user.createUser(userData).subscribe({
      next:(response)=>{
        this.isSubmitting = false;
        this._dialogRef.close(response);
      },
      error:(err)=>{
        this.errorMessage = this.errorMessage = err.error?.detail || 'خطا در ایجاد کاربر جدید';
        this.isSubmitting = false;
      }
    })
  }

  closeModal(){
    if(!this.isSubmitting){
      this._dialogRef.close();
    }
  }


}
