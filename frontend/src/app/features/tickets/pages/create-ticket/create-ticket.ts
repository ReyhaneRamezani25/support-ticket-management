import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { noWhitespaceValidator } from '../../../../shared/validators/no-whitespace.validator';
import { Ticket } from '../../../dashboard/services/ticket';
import { Router } from '@angular/router';
import { ICreateTicketRequest, TicketPriority } from '../../../../shared/models/ticket.model';
@Component({
  selector: 'app-create-ticket',
  imports: [ReactiveFormsModule,MatFormFieldModule,MatInputModule,MatSelectModule,MatButtonModule],
  templateUrl: './create-ticket.html',
  styleUrl: './create-ticket.scss',
})
export class CreateTicket {
  private _fb = inject(FormBuilder);
  private _ticket = inject(Ticket);
  private _router = inject(Router);

  isSubmitting = false;
  errorMessage = '';

  ticketForm = this._fb.nonNullable.group({
    title: ['',[Validators.required,Validators.maxLength(200),noWhitespaceValidator()]],
    description: ['',[Validators.required,Validators.minLength(100),Validators.maxLength(500),noWhitespaceValidator()]],
    priority: ['Medium' as TicketPriority,[Validators.required]]
  });

  onSubmit(){
    if(this.ticketForm.invalid){
      this.ticketForm.markAllAsTouched();
      return;
    }

    const data: ICreateTicketRequest = {
      title : this.ticketForm.controls.title.value.trim(),
      description: this.ticketForm.controls.description.value.trim(),
      priority: this.ticketForm.controls.priority.value
    };

    this.isSubmitting = true;
    this.errorMessage = '';

    this._ticket.createTicket(data).subscribe({
      next:(response)=>{
        this.isSubmitting = false;
        this._router.navigate(['/dashboard']);
      },
      error:(err)=>{
        this.isSubmitting = false;
        this.errorMessage = err.error?.detail || 'خطا در ثبت تیکت';
      }
    })
  }
}