import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'initialBg'
})
export class InitialBgPipe implements PipeTransform {

  private colors: string[] = [
    '#F44336', '#E91E63', '#9C27B0',
    '#673AB7', '#3F51B5', '#2196F3',
    '#009688', '#4CAF50', '#FF9800',
    '#795548'
  ];

  transform(value: string=''): string {
    if (!value) return this.colors[0];

    const charCode = value.trim().charCodeAt(0);
    const index = charCode % this.colors.length;

    return this.colors[index];
  }
}
