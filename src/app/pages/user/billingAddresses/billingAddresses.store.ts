import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { BillingAddressesService } from './billingAddresses.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const BillingAddressStore = signalStore(
  { providedIn: 'root' },
  withDevtools('BillingAddress'),
  // withLoading(),
  withPageList(BillingAddressesService),
  withPageItem(BillingAddressesService),
  withPageHome(BillingAddressesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
