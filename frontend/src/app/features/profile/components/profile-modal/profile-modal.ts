import { Component,EventEmitter,inject, Output } from '@angular/core';
import { Auth } from '../../../auth/services/auth';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
@Component({
  selector: 'app-profile-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './profile-modal.html',
  styleUrl: './profile-modal.scss',
})
export class ProfileModal {
  private _auth = inject(Auth);
  private _router = inject(Router);
  private _fomrBuilder = inject(FormBuilder);
  currentUser = this._auth.getCurrentUser();
  @Output() closeModal = new EventEmitter<boolean>();
  showChangePasswordForm = false;
  errorMessage = '';
  successMessage = '';

  changePasswordForm = this._fomrBuilder.nonNullable.group({
    currentPassword : ['' , Validators.required],
    newPassword : ['',[Validators.required,Validators.minLength(8)]],
    confirmPassword : ['',Validators.required]
  });

  openChangePasswordForm(){
    this.showChangePasswordForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

   cancelChangePassword(){
    this.showChangePasswordForm = false;
    this.changePasswordForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
   }

   isFieldInvalid(fieldName : string): boolean{
    const control = this.changePasswordForm.get(fieldName);
    return !!control && control.invalid && (control.touched && control.dirty);
   }

   onChangePassword(){
    if(this.changePasswordForm.invalid){
      this.changePasswordForm.markAllAsTouched();
      return;
    }
    const formData = this.changePasswordForm.getRawValue();
    if(formData.newPassword!==formData.confirmPassword){
       this.errorMessage = 'تکرار رمز عبور با رمز جدید مطابقت ندارد';
       return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this._auth.changePassword({
      current_password:formData.currentPassword,
      new_password:formData.newPassword
    }).subscribe({
      next:(response)=>{
        this.successMessage = response.message;
        this.changePasswordForm.reset();
      },
      error:(err)=>{
        this.errorMessage = err.error?.detail || 'خطا در تغییر رمز عبور';
      }
    })
   }

  onLogout(){
    this._auth.logout();
    this._router.navigate(['/login'],{ replaceUrl: true });
  }

}
