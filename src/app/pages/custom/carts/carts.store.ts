import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { CartsService } from './carts.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';



export const CartStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Cart'),
  // withLoading(),
  withPageList(CartsService),
  withPageItem(CartsService),
  withPageHome(CartsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
