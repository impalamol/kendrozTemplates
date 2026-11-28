import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { BuyOrdersService } from './buyOrders.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const BuyOrderStore = signalStore(
  { providedIn: 'root' },
  withDevtools('BuyOrder'),
  // withLoading(),
  withPageList(BuyOrdersService),
  withPageItem(BuyOrdersService),
  withPageHome(BuyOrdersService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
