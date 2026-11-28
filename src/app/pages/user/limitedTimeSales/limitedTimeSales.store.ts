import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { LimitedTimeSalesService } from './limitedTimeSales.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const LimitedTimeSaleStore = signalStore(
  { providedIn: 'root' },
  withDevtools('LimitedTimeSale'),
  // withLoading(),
  withPageList(LimitedTimeSalesService),
  withPageItem(LimitedTimeSalesService),
  withPageHome(LimitedTimeSalesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
