import { Directive, ElementRef, HostListener, inject, Input, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({
  selector: '[libAutoTab]'
})
export class AutoTabDirective {
  @Input() libAutoTab: string | undefined;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  constructor(private host: ElementRef) {}
  @HostListener('input', ['$event.target']) onInput(input: EventTarget | null) {
    if (!input) {
      return;
    }

    const htmlInput = input as HTMLInputElement;
    const length = htmlInput.value.length;
    const maxLength = htmlInput.maxLength;

    if (length >= maxLength && this.libAutoTab && this.isBrowser) {
      const field = document.getElementById(this.libAutoTab);
      if (field) {
        (field as HTMLInputElement).focus();
      }
    }
  }
}
