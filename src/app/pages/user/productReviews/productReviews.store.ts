import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { ProductReviewsService } from './productReviews.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const ProductReviewStore = signalStore(
  { providedIn: 'root' },
  withDevtools('ProductReview'),
  // withLoading(),
  withPageList(ProductReviewsService),
  withPageItem(ProductReviewsService),
  withPageHome(ProductReviewsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
