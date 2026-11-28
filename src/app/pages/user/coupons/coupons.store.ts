import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { CouponsService } from './coupons.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const CouponStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Coupon'),
  // withLoading(),
  withPageList(CouponsService),
  withPageItem(CouponsService),
  withPageHome(CouponsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
