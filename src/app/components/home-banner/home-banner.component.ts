import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, Input, NgZone, OnChanges, SimpleChanges, inject, signal } from '@angular/core';
import { NgTemplateOutlet, SlicePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';

type HeroVariant = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Home page hero (home.hero). One slider, six layouts:
 * 1 bento (slider + side tiles) · 2 studio split · 3 gradient centre-stage · 4 tabbed showcase ·
 * 5 magazine · 6 cinematic with chapter tabs.
 */
@Component({
  // Swiper (a custom element) rewrites its markup as soon as it upgrades, so this block is re-rendered on the
  // client instead of hydrated.
  host: { ngSkipHydration: 'true' },
  selector: 'app-home-banner',
  imports: [RouterLink, ShowImgPipe, TranslateModule, NgTemplateOutlet, SlicePipe],
  templateUrl: './home-banner.component.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class HomeBannerComponent implements OnChanges {
  /** Each slide's `buttons` is a BannerButton[] (see shared/banner-buttons.ts). */
  @Input() slides: any[] = [];
  @Input() variant: HeroVariant = 1;

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);

  /** The slide on screen (drives the tabs). */
  readonly active = signal(0);

  /** Designs with chapter tabs under / beside the slider. */
  get hasTabs(): boolean {
    return this.variant === 4 || this.variant === 6;
  }

  /** Bento design: the next two slides as side tiles. */
  get sideTiles(): any[] {
    return this.variant === 1 ? this.slides.slice(1, 3) : [];
  }

  get pagination(): 'bullets' | 'fraction' {
    return this.variant === 5 ? 'fraction' : 'bullets';
  }

  onSlideChange(event: Event): void {
    const swiper = (event as CustomEvent).detail?.[0];
    if (swiper) this.active.set(swiper.realIndex ?? 0);
  }

  goTo(index: number): void {
    const swiper = (this.host.nativeElement.querySelector('swiper-container') as any)?.swiper;
    swiper?.slideToLoop ? swiper.slideToLoop(index) : swiper?.slideTo(index);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['slides'] && !changes['variant']) return;
    this.active.set(0);
    // The slider is created with init="false" so Swiper starts only once its slides are in place; on later
    // changes (new slides / layout) it re-measures and redraws its pagination.
    setTimeout(() => {
      const el = this.host.nativeElement.querySelector('swiper-container') as any;
      // Outside the zone: autoplay timers would otherwise keep the app from ever becoming stable.
      if (el && !el.swiper) this.zone.runOutsideAngular(() => el.initialize?.());
      const swiper = el?.swiper;
      if (!swiper) return;
      swiper.update();
      swiper.pagination?.render();
      swiper.pagination?.update();
    });
  }
}
