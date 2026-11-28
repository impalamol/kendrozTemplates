import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { VendorsService } from './vendors.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const VendorStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Vendor'),
  // withLoading(),
  withPageList(VendorsService),
  withPageItem(VendorsService),
  withPageHome(VendorsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
