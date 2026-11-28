import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { ProductFaqsService } from './productFaqs.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const ProductFaqStore = signalStore(
  { providedIn: 'root' },
  withDevtools('ProductFaq'),
  // withLoading(),
  withPageList(ProductFaqsService),
  withPageItem(ProductFaqsService),
  withPageHome(ProductFaqsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
