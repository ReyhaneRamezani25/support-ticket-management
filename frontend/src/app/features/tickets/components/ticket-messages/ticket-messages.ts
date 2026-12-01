import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { ITicketMessage } from '../../../../shared/models/ticket-message.model';
import { TicketStatus } from '../../../../shared/models/ticket.model';
import { PersianShortDatePipe } from '../../../../shared/pipes/persian-short-date-pipe';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { noWhitespaceValidator } from '../../../../shared/validators/no-whitespace.validator';

@Component({
  selector: 'app-ticket-messages',
  imports: [PersianShortDatePipe,ReactiveFormsModule,MatFormFieldModule,MatSelectModule,MatInputModule,MatButtonModule],
  templateUrl: './ticket-messages.html',
  styleUrl: './ticket-messages.scss',
})
export class TicketMessages {
  private _fb = inject(FormBuilder);

  @Input() messages: ITicketMessage[] = [];
  @Input() currentUserId: number | null = null;
  @Input() isLoading = false;
  @Input() canAgentReply = false;
  @Input() canUserReply = false;
  @Input() isSending = false;
  @Input() replyErrorMessage = '';

  @Output() replySubmitted = new EventEmitter<{
    message: string;
    status: TicketStatus
  }>();

  replyForm = this._fb.nonNullable.group({
    message: ['', [Validators.required, noWhitespaceValidator()]],
    status: ['In Progress' as TicketStatus, Validators.required]
  });

  get canResolveWithoutMessage(): boolean {
    return this.canAgentReply &&
      this.replyForm.controls.status.value === 'Resolved';
  }

  onStatusChange(status: TicketStatus): void {
    const messageControl = this.replyForm.controls.message;

    if (status === 'Resolved' && this.canAgentReply) {
      messageControl.clearValidators();
      messageControl.markAsUntouched();
    }
    else {
      messageControl.setValidators([
        Validators.required,
        noWhitespaceValidator()
      ]);
    }

    messageControl.updateValueAndValidity();
  }

  onSubmitReply(): void {
    if (this.replyForm.invalid || this.isSending) {
      this.replyForm.markAllAsTouched();
      return;
    }

    const data = this.replyForm.getRawValue();

    this.replySubmitted.emit({
      message: data.message.trim(),
      status: data.status
    });
  }
}