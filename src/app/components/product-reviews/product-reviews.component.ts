import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { DatePipe, DecimalPipe, UpperCasePipe } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ProductReviewsPage, ProductReviewsPublicService, PublicProductReview } from './product-reviews.service';
import { ReviewMedia, isVideoMedia, parseReviewMedia } from '../../pages/custom/buyOrders/orderReviews.service';
import { environment } from '../../../environments/environment';

// "Ratings & Reviews" on the product detail page: the rating summary with a per-star breakdown,
// then the approved reviews (newest first), a page at a time.
@Component({
  selector: 'app-product-reviews',
  standalone: true,
  imports: [DatePipe, DecimalPipe, UpperCasePipe, TranslateModule],
  templateUrl: './product-reviews.component.html',
})
export class ProductReviewsComponent implements OnChanges {
  @Input() productId: number | undefined;
  @Input() variant: number = 1;

  private readonly translate = inject(TranslateService);

  get layout(): number {
    const n = Number(this.variant);
    return Number.isInteger(n) && n >= 1 && n <= 6 ? n : 1;
  }

  private readonly service = inject(ProductReviewsPublicService);
  readonly pageSize = 5;

  summary: Omit<ProductReviewsPage, 'reviews'> | null = null;
  reviews: PublicProductReview[] = [];
  loading = false;
  loadError = false;
  private loadedPages = 0;
  // Which product the answers belong to, so a slow answer for the previous product is dropped.
  private requestedFor: number | undefined;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productId'] && this.productId !== this.requestedFor) {
      this.summary = null;
      this.reviews = [];
      this.loadedPages = 0;
      this.loadError = false;
      this.requestedFor = this.productId;
      if (this.productId) this.loadPage(1);
    }
  }

  get hasMore(): boolean {
    return !!this.summary && this.reviews.length < this.summary.totalCount;
  }

  get hasNoReviews(): boolean {
    return !!this.summary && this.summary.totalCount === 0;
  }

  loadMore(): void {
    if (!this.loading && this.hasMore) this.loadPage(this.loadedPages + 1);
  }

  private loadPage(pageNumber: number): void {
    const productId = this.productId!;
    this.loading = true;
    this.service.getProductReviews(productId, pageNumber, this.pageSize).subscribe({
      next: (page) => {
        if (this.requestedFor !== productId) return;
        this.loading = false;
        const { reviews, ...summary } = page;
        this.summary = summary;
        this.reviews = pageNumber === 1 ? reviews ?? [] : [...this.reviews, ...(reviews ?? [])];
        this.loadedPages = pageNumber;
      },
      // Reviews are extra information: a failure must not break the product page.
      error: () => {
        if (this.requestedFor !== productId) return;
        this.loading = false;
        this.loadError = true;
      },
    });
  }

  // Share of approved reviews that gave `star` stars, 0-100 (width of the breakdown bar).
  percentFor(star: number): number {
    const total = this.summary?.totalCount || 0;
    return total ? Math.round(((this.summary?.ratingCounts?.[star] || 0) / total) * 100) : 0;
  }

  countFor(star: number): number {
    return this.summary?.ratingCounts?.[star] || 0;
  }

  // Remix icon per star, rounding the average to the nearest half.
  starIcons(rating: number | undefined): string[] {
    const halves = Math.round((rating || 0) * 2);
    return [1, 2, 3, 4, 5].map(n =>
      halves >= n * 2 ? 'ri-star-fill' : halves === n * 2 - 1 ? 'ri-star-half-fill' : 'ri-star-line');
  }

  mediaOf(review: PublicProductReview): ReviewMedia[] {
    return parseReviewMedia(review.image);
  }

  isVideo(file: ReviewMedia): boolean {
    return isVideoMedia(file.filePath || file.fileName);
  }

  mediaUrl(file: ReviewMedia): string {
    return environment.apiBaseUrl + 'ImportFiles/' + (file.filePath || '').replace(/\\/g, '/');
  }

  ratedAriaLabel(rating: number | undefined): string {
    return this.translate.instant('products.view.reviews.ratedOutOf5', { rating: rating ?? 0 });
  }

  starBreakdownAriaLabel(star: number): string {
    return this.translate.instant('products.view.reviews.starBreakdown', { star, count: this.countFor(star) });
  }

  openMediaAriaLabel(file: ReviewMedia): string {
    return this.translate.instant('products.view.reviews.openMedia', { fileName: file.fileName });
  }
}
