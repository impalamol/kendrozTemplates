import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { HomesService } from './homes.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';



export const HomeStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Home'),
  // withLoading(),
  withPageList(HomesService),
  withPageItem(HomesService),
  withPageHome(HomesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
