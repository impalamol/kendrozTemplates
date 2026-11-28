import { Pipe, PipeTransform } from '@angular/core';
import { DatePipe } from '@angular/common';

@Pipe({
  name: 'utcDateTime',
  standalone: true
})
export class UtcDateTimePipe implements PipeTransform {

  private datePipe = new DatePipe('en-US');

  transform(
    value: string | Date | null | undefined,
    format: string = 'dd-MMM-yyyy HH:mm'
  ): string {

    if (!value) {
      return '';
    }

    let utcValue: string | Date = value;

    // If string does not contain timezone then append Z
    if (typeof value === 'string' &&
        !value.endsWith('Z') &&
        !value.includes('+')) {

      utcValue = value.replace(' ', 'T') + 'Z';
    }

    return this.datePipe.transform(utcValue, format) || '';
  }
}
