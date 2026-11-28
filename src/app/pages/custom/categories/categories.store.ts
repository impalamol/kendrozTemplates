import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { CategoriesService } from './categories.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const CategoryStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Category'),
  // withLoading(),
  withPageList(CategoriesService),
  withPageItem(CategoriesService),
  withPageHome(CategoriesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
