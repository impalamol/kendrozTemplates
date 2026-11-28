import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { RoleDetailsService } from './roleDetails.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const RoleDetailStore = signalStore(
  { providedIn: 'root' },
  withDevtools('RoleDetail'),
  // withLoading(),
  withPageList(RoleDetailsService),
  withPageItem(RoleDetailsService),
  withPageHome(RoleDetailsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
