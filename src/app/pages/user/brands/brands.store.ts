import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { BrandsService } from './brands.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const BrandStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Brand'),
  // withLoading(),
  withPageList(BrandsService),
  withPageItem(BrandsService),
  withPageHome(BrandsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
