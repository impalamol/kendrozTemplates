import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import { HelperService } from '../helperService';

@Directive({
  selector: '[digitOnly]'
})
export class digitOnlyDirective {
  private navigationKeys = [
    'Backspace',
    'Delete',
    'Tab',
    'Escape',
    'Enter',
    'Home',
    'End',
    'ArrowLeft',
    'ArrowRight',
    'Clear',
    'Copy',
    'Paste'
  ];
  constructor() {

  }

  regexStr = /[0-9]/;
  @HostListener('keyup', ['$event'])
  onKeyUp(e: KeyboardEvent) {
    let ch = e.key;
    let regEx =  new RegExp(this.regexStr);
    const PanValue = (ch.match(this.regexStr) || []).join('');

  if (e.key === ' ' || isNaN(Number(e.key))) {
    e.preventDefault();
  }
}

}
