import { Component, DestroyRef, Input, NgZone, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ProductsCardComponent } from '../products-card/products-card.component';

/**
 * Home page "Deal of the day": the store's biggest discounts in a swipeable rail, with a live countdown to
 * midnight. The timer only ticks in the browser (the server renders the starting value).
 */
@Component({
  selector: 'app-deal-rail',
  imports: [RouterLink, TranslateModule, ProductsCardComponent],
  templateUrl: './deal-rail.component.html',
})
export class DealRailComponent {
  /** Product card design used inside the rail (common.productCard). */
  @Input() variant: number = 1;

  private readonly productsSignal = signal<any[]>([]);
  @Input() set products(value: any[]) {
    this.productsSignal.set(value ?? []);
  }

  /** Discounted products, biggest saving first (max 10). */
  readonly deals = computed(() =>
    this.productsSignal()
      .map((p) => ({ p, off: discount(p) }))
      .filter((d) => d.off > 0)
      .sort((a, b) => b.off - a.off)
      .slice(0, 10)
      .map((d) => d.p),
  );

  /** Seconds left until midnight. */
  private readonly secondsLeft = signal(untilMidnight());

  readonly clock = computed(() => {
    const s = this.secondsLeft();
    return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0'));
  });

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    // Outside the zone: a forever-ticking timer would keep the app from ever becoming stable (delays hydration
    // clean-up); the signal still refreshes the view.
    const timer = inject(NgZone).runOutsideAngular(() => setInterval(() => this.secondsLeft.set(untilMidnight()), 1000));
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}

function discount(p: any): number {
  const sale = Number(p?.salePrice);
  const regular = Number(p?.regularPrice);
  return sale > 0 && regular > sale ? (regular - sale) / regular : 0;
}

function untilMidnight(): number {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
}
