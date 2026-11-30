import { Pipe, PipeTransform } from '@angular/core';
import { IUser } from '../models/user.model';
@Pipe({
  name: 'userRoleLabel'
})
export class UserRoleLabelPipe implements PipeTransform {

   transform(role: IUser['role']): string {

    switch (role) {
      case 'employee':
        return 'کاربر عادی';

      case 'support_agent':
        return 'کارشناس پشتیبانی';

      case 'admin':
        return 'مدیر سیستم';

      default:
        return 'نامشخص';
    }

  }

}
