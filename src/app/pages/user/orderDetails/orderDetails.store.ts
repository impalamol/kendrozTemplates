import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { OrderDetailsService } from './orderDetails.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const OrderDetailStore = signalStore(
  { providedIn: 'root' },
  withDevtools('OrderDetail'),
  // withLoading(),
  withPageList(OrderDetailsService),
  withPageItem(OrderDetailsService),
  withPageHome(OrderDetailsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
