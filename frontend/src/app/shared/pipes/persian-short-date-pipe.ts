import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'persianShortDate',
  standalone: true
})
export class PersianShortDatePipe implements PipeTransform {

  transform(value: string | Date | null | undefined): string {

    if (!value) {
      return '';
    }

    const date = value instanceof Date
      ? value
      : new Date(
          /(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
            ? value
            : `${value}Z`
        );

    if (isNaN(date.getTime())) {
      return '';
    }

    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      day: 'numeric',
      month: 'long',
      timeZone: 'Asia/Tehran'
    }).format(date);
  }
}