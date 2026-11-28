import { Directive, ElementRef, HostListener, inject, Input, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({
  selector: '[libAutoBack]'
})
export class AutoBackDirective {
  @Input() libAutoBack: string | undefined;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  constructor(private host: ElementRef) {}

  @HostListener('window:keyup', ['$event']) handleKeyDown(event: KeyboardEvent) {
    if (!this.isBrowser) return;
    const target = event.target as HTMLInputElement;
    if ((event.code === 'Delete' || event.code === 'Backspace') && target.value === '') {
      if (this.libAutoBack) {
        const field = document.getElementById(this.libAutoBack);
        if (field) {
          field.focus();
        }
      }
    }
  }
}