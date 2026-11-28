import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { TicketPriority } from '../../../../shared/models/ticket.model';
import { noWhitespaceValidator } from '../../../../shared/validators/no-whitespace.validator';

@Component({
  selector: 'app-create-ticket',
  imports: [ReactiveFormsModule,MatFormFieldModule,MatInputModule,MatSelectModule,MatButtonModule],
  templateUrl: './create-ticket.html',
  styleUrl: './create-ticket.scss',
})
export class CreateTicket {
  private _fb = inject(FormBuilder);

  ticketForm = this._fb.nonNullable.group({
    title: ['',[Validators.required,Validators.maxLength(200),noWhitespaceValidator()]],
    description: ['',[Validators.required,Validators.minLength(100),Validators.maxLength(300),noWhitespaceValidator()]],
    priority: ['Medium' as TicketPriority,[Validators.required]]
  });
}