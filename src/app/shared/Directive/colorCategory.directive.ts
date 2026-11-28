import { Directive, ElementRef, HostListener, Input, OnInit, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[colorCategory]'
})
export class ColorCategoryDirective implements OnInit {
  @Input() colorCategory: number | undefined;
  constructor(private _elementRef: ElementRef) {

  }
  setColor(): void {
    if (this.colorCategory !== undefined) {
      if (this.colorCategory >= 0) {
        this._elementRef.nativeElement.style.color = 'green';
      }
      if (this.colorCategory < 0) {
        this._elementRef.nativeElement.style.color = 'red';
      }
    }
  }
  ngOnInit() {
    setTimeout(() => {
      this.setColor();
    }, 300);
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['colorCategory']) {
      this.setColor();
    }

  }
}
