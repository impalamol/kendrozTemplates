import { Directive, ElementRef, Input, OnInit, OnChanges, SimpleChanges, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HelperService } from '../helperService';

@Directive({
  selector: '[libScrollIntoView]',
  standalone: true
})
export class ScrollIntoViewDirective implements OnInit, OnChanges {

  @Input() libScrollIntoView!: 'top' | '';
  @Input() scrollTrigger: any;

  constructor(
    private elementRef: ElementRef,
    private helperService: HelperService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  ngOnInit(): void {
    this.doScroll();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['scrollTrigger']) {
      this.doScroll();
    }
  }

  private doScroll() {
    if (!isPlatformBrowser(this.platformId)) {
      return; // Skip scrolling during SSR
    }

    setTimeout(() => {
      if (this.libScrollIntoView === 'top') {
        this.helperService.scrollToTop();
      } else {
        const el = this.elementRef.nativeElement as HTMLElement;
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 50);
  }
}
