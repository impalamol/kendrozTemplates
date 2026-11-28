import { Injectable } from '@angular/core';
import { catchError, map } from 'rxjs';
import { ProductReviewsService as service } from '../../../core/service';
import { ProductReview } from '../../../core/model';

// One uploaded review photo/video, as ProductReview/FileUpload returns it and as it is stored
// (a JSON list of these) in ProductReview.Image.
export interface ReviewMedia {
  fileName: string;
  filePath: string;
  type?: string;
}

// Mirrors the API's limits (ProductReviewController) so the customer hears about a bad file
// before uploading it; the API check is the one that counts.
export const REVIEW_MEDIA_LIMITS = {
  maxFiles: 5,
  maxImageBytes: 5 * 1024 * 1024,
  maxVideoBytes: 25 * 1024 * 1024,
  imageExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
  videoExtensions: ['.mp4', '.webm', '.mov'],
};

export function mediaExtension(name: string): string {
  const dot = (name || '').lastIndexOf('.');
  return dot >= 0 ? name.slice(dot).toLowerCase() : '';
}

export function isVideoMedia(name: string): boolean {
  return REVIEW_MEDIA_LIMITS.videoExtensions.includes(mediaExtension(name));
}

// ProductReview.Image -> list of files; anything that is not the upload JSON reads as "no files".
export function parseReviewMedia(value: string | undefined | null): ReviewMedia[] {
  if (!value) return [];
  try {
    const files = JSON.parse(value);
    return Array.isArray(files) ? files.filter((f: any) => f?.filePath) : [];
  } catch {
    return [];
  }
}

// Customer-side product reviews written from a delivered order (ProductReviewController
// GetOrderReviews / SubmitReview / FileUpload). Kept under pages/custom because pages/user is regenerated.
@Injectable({
  providedIn: 'root'
})
export class OrderReviewsService extends service {
  // The logged-in customer's reviews of the products in this order.
  getOrderReviews(buyOrderId: number) {
    return this.http.post<any>(this.apiUrl + 'GetOrderReviews', { buyOrderId })
      .pipe(
        map((response: any): ProductReview[] => response?.data ?? response ?? []),
        catchError(this.handleError)
      );
  }

  // Creates or updates the customer's review of one delivered order line; it goes back to moderation.
  // image: JSON list of ReviewMedia ('' clears the attachments of an existing review).
  submitReview(payload: { orderSubId: number; rating: number; title?: string; comment?: string; image?: string }) {
    return this.http.post<any>(this.apiUrl + 'SubmitReview', payload)
      .pipe(
        map((response: any): ProductReview => response?.data ?? response),
        catchError(this.handleError)
      );
  }
}
