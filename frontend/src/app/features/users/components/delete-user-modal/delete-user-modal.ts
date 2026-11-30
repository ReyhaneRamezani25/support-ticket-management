import { Component,inject } from '@angular/core';
import { IUser } from '../../../../shared/models/user.model';
import { MAT_DIALOG_DATA,MatDialogRef,MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { UserRoleLabelPipe } from '../../../../shared/pipes/user-role-label-pipe';

@Component({
  selector: 'app-delete-user-modal',
  imports: [MatDialogModule,MatButtonModule,UserRoleLabelPipe],
  templateUrl: './delete-user-modal.html',
  styleUrl: './delete-user-modal.scss',
})
export class DeleteUserModal {
  private _dialogRef = inject(MatDialogRef<DeleteUserModal>);
  user = inject<IUser>(MAT_DIALOG_DATA);

  confirmDelete(): void {
    this._dialogRef.close(true);
  }

  cancelDelete(): void {
    this._dialogRef.close(false);
  }

}
