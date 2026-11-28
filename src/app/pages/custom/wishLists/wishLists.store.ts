import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { WishListsService } from './wishLists.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';



export const WishListStore = signalStore(
  { providedIn: 'root' },
  withDevtools('WishList'),
  // withLoading(),
  withPageList(WishListsService),
  withPageItem(WishListsService),
  withPageHome(WishListsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
