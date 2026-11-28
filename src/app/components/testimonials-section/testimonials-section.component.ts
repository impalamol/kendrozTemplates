import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, Input, NgZone, OnChanges, SimpleChanges, inject } from '@angular/core';
import { NgTemplateOutlet, SlicePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';

@Component({
  // Swiper (a custom element) rewrites its markup as soon as it upgrades, so this block is re-rendered on the
  // client instead of hydrated.
  host: { ngSkipHydration: 'true' },
  selector: 'app-testimonials-section',
  imports: [SlicePipe, NgTemplateOutlet, ShowImgPipe, TranslateModule, RouterLink],
  templateUrl: './testimonials-section.component.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class TestimonialsSectionComponent implements OnChanges {
  @Input() testimonials: any[] = [];
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;

  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['testimonials'] || changes['variant']) {
      setTimeout(() => {
        const swiperEl = this.elementRef.nativeElement.querySelector('swiper-container') as any;
        // Created with init="false": start Swiper once the slides are in place, otherwise re-measure.
        // Outside the zone: autoplay timers would otherwise keep the app from ever becoming stable.
        if (swiperEl && !swiperEl.swiper) this.zone.runOutsideAngular(() => swiperEl.initialize?.());
        else swiperEl?.swiper?.update();
      });
    }
  }

  // The rating field is admin-entered free text, so clamp it to a sane 0-5 star count
  // instead of trusting it - and default to 5 for older records that predate the field.
  filledStars(item: any): number[] {
    const raw = Number(item?.rating);
    const rating = Number.isFinite(raw) ? Math.min(5, Math.max(0, Math.round(raw))) : 5;
    return Array(rating).fill(0);
  }

  emptyStars(item: any): number[] {
    return Array(5 - this.filledStars(item).length).fill(0);
  }
}
