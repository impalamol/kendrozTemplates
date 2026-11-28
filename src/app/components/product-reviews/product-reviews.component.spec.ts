import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ProductReviewsComponent } from './product-reviews.component';
import { ProductReviewsPublicService } from './product-reviews.service';

const review = (id: number, extra: object = {}) => ({
  id, rating: 4, title: `Title ${id}`, comment: `Comment ${id}`, reviewerName: 'Kailash A.', verifiedPurchase: true,
  createDate: '2026-09-20T10:00:00Z', ...extra,
});

const page = (reviews: any[], extra: object = {}) => ({
  productId: 501, averageRating: 4.3, totalCount: 7, pageNumber: 1, pageSize: 5,
  ratingCounts: { '1': 0, '2': 0, '3': 1, '4': 3, '5': 3 }, reviews, ...extra,
});

function setup(getProductReviews: any) {
  TestBed.configureTestingModule({
    providers: [{ provide: ProductReviewsPublicService, useValue: { getProductReviews } }],
  });
  const fixture = TestBed.createComponent(ProductReviewsComponent);
  const component = fixture.componentInstance;
  const el = fixture.nativeElement as HTMLElement;
  const show = (productId: number) => {
    fixture.componentRef.setInput('productId', productId);
    fixture.detectChanges();
  };
  return { fixture, component, el, show };
}

describe('ProductReviewsComponent', () => {
  it('shows the summary, the breakdown and the first page of approved reviews', () => {
    const get = vi.fn(() => of(page([review(1, { image: JSON.stringify([{ fileName: 'a.jpg', filePath: 'ProductReview/a.jpg' }]) }), review(2)])));
    const { el, show } = setup(get);
    show(501);

    expect(get).toHaveBeenCalledWith(501, 1, 5);
    expect(el.querySelector('.ratingSummaryValue')?.textContent?.trim()).toBe('4.3');
    expect(el.textContent).toContain('Based on 7 reviews');
    expect(el.querySelectorAll('.reviewItem').length).toBe(2);
    expect(el.querySelector('.reviewItemAuthor')?.textContent).toBe('Kailash A.');
    expect(el.querySelector('.reviewItemVerified')).not.toBeNull();
    expect(el.querySelector('.reviewItemFile img')?.getAttribute('src')).toContain('ImportFiles/ProductReview/a.jpg');
    // 3 of 7 reviews gave 5 stars
    expect((el.querySelector('.ratingSummaryBars li .ratingSummaryFill') as HTMLElement).style.width).toBe('43%');
  });

  it('loads the next page on "Show more reviews" and appends it', () => {
    const get = vi.fn()
      .mockReturnValueOnce(of(page([1, 2, 3, 4, 5].map(n => review(n)))))
      .mockReturnValueOnce(of(page([6, 7].map(n => review(n)), { pageNumber: 2 })));
    const { el, show, fixture } = setup(get);
    show(501);

    (el.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(get).toHaveBeenLastCalledWith(501, 2, 5);
    expect(el.querySelectorAll('.reviewItem').length).toBe(7);
    expect(el.querySelector('button')).toBeNull(); // all 7 shown
  });

  it('leaves the reviews section out for a product with no reviews yet', () => {
    const { el, show } = setup(vi.fn(() => of(page([], { totalCount: 0, averageRating: 0 }))));
    show(501);

    expect(el.querySelector('.productReviews')).toBeNull();
    expect(el.querySelector('.ratingSummary')).toBeNull();
  });

  it('keeps the product page working when reviews cannot be loaded', () => {
    const { el, show } = setup(vi.fn(() => throwError(() => new Error('401'))));
    show(501);

    expect(el.textContent).toContain('Reviews could not be loaded right now.');
  });

  it('starts over for another product (variant switch)', () => {
    const get = vi.fn()
      .mockReturnValueOnce(of(page([review(1)])))
      .mockReturnValueOnce(of(page([review(9)], { productId: 502, totalCount: 1 })));
    const { el, show } = setup(get);
    show(501);
    show(502);

    expect(get).toHaveBeenLastCalledWith(502, 1, 5);
    expect(el.querySelectorAll('.reviewItem').length).toBe(1);
    expect(el.querySelector('.reviewItemTitle')?.textContent).toBe('Title 9');
  });
});
