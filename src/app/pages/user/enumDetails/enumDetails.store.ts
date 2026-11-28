import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { EnumDetailsService } from './enumDetails.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const EnumDetailStore = signalStore(
  { providedIn: 'root' },
  withDevtools('EnumDetail'),
  // withLoading(),
  withPageList(EnumDetailsService),
  withPageItem(EnumDetailsService),
  withPageHome(EnumDetailsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
