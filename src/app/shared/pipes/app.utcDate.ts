import { Pipe, PipeTransform } from '@angular/core';
import { DatePipe } from '@angular/common';

@Pipe({
  name: 'utcDate',
  standalone: true
})
export class UtcDatePipe implements PipeTransform {

  private datePipe = new DatePipe('en-US');

  transform(
    value: string | Date | null | undefined,
    format: string = 'dd-MMM-yyyy'
  ): string {

    if (!value) {
      return '';
    }

    let utcValue: string | Date = value;
    console.log('typeof value',typeof value,utcValue)

    // If string does not contain timezone then append Z
    if (typeof value === 'string' &&
        !value.endsWith('Z') &&
        !value.includes('+')) {

      utcValue = value.replace(' ', 'T') + 'Z';
    }

    return this.datePipe.transform(utcValue, format) || '';
  }
}
