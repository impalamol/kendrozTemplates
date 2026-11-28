import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { RolesService } from './roles.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const RoleStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Role'),
  // withLoading(),
  withPageList(RolesService),
  withPageItem(RolesService),
  withPageHome(RolesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
