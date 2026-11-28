import { Injectable } from '@angular/core';
import { catchError, map } from 'rxjs';
import { ProductReviewsService as service } from '../../core/service';

// One published review as ProductReviewController.GetProductReviews returns it: no user/order ids.
export interface PublicProductReview {
  id: number;
  rating: number;
  title?: string;
  comment?: string;
  /** JSON list of uploaded photos/videos (same shape as ProductReview.Image). */
  image?: string;
  reviewerName: string;
  verifiedPurchase: boolean;
  createDate?: string;
}

export interface ProductReviewsPage {
  productId: number;
  averageRating: number;
  totalCount: number;
  /** Approved reviews per star, keys "1".."5". */
  ratingCounts: Record<string, number>;
  pageNumber: number;
  pageSize: number;
  reviews: PublicProductReview[];
}

// Approved reviews on the product detail page (public: works for anonymous visitors when
// browsing without login is allowed).
@Injectable({
  providedIn: 'root'
})
export class ProductReviewsPublicService extends service {
  getProductReviews(productId: number, pageNumber = 1, pageSize = 5) {
    return this.http.post<any>(this.apiUrl + 'GetProductReviews', { productId, pageNumber, pageSize })
      .pipe(
        map((response: any): ProductReviewsPage => response?.data ?? response),
        catchError(this.handleError)
      );
  }
}
