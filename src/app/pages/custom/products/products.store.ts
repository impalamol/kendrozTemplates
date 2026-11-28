import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { ProductsService } from './products.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const ProductStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Product'),
  // withLoading(),
  withPageList(ProductsService),
  withPageItem(ProductsService),
  withPageHome(ProductsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
);
