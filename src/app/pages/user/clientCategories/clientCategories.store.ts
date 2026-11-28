import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { ClientCategoriesService } from './clientCategories.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const ClientCategoryStore = signalStore(
  { providedIn: 'root' },
  withDevtools('ClientCategory'),
  // withLoading(),
  withPageList(ClientCategoriesService),
  withPageItem(ClientCategoriesService),
  withPageHome(ClientCategoriesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
