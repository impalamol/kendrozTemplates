import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { AppUsersService } from './appUsers.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const AppUserStore = signalStore(
  { providedIn: 'root' },
  withDevtools('AppUser'),
  // withLoading(),
  withPageList(AppUsersService),
  withPageItem(AppUsersService),
  withPageHome(AppUsersService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
);
