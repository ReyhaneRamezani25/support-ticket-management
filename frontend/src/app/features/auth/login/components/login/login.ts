import { Component,inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Auth } from '../../../services/auth';
import { Router } from '@angular/router';
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private _formBuilder = inject(FormBuilder);
  private _auth = inject(Auth);
  private _router = inject(Router);
  errorMessage = '';
  loginForm = this._formBuilder.nonNullable.group({
    email: ['',[Validators.required,Validators.email]],
    password:['',[Validators.required]]
  });

  onSubmit(){
    if(this.loginForm.invalid){
      this.loginForm.markAllAsTouched();
      return;
    }
    this.errorMessage = '';
    const loginData = this.loginForm.getRawValue();
    this._auth.login(loginData).subscribe({
      next:(response)=>{
        console.log('Login successful!');
        this._router.navigate(['/dashboard']);

        sessionStorage.setItem('access_token', response.access_token);
         sessionStorage.setItem(
          'user',
          JSON.stringify(response.user)
        );
      },
      error:(error)=>{
        this.errorMessage =   error.error?.detail || 'خطا در ورود به سیستم';
         console.error('Login error:', error);
      }
    })
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.loginForm.get(fieldName);

    return !!control && control.invalid &&
          (control.touched || control.dirty);
  }


}
