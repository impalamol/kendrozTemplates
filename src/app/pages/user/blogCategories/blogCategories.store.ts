import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { BlogCategoriesService } from './blogCategories.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const BlogCategoryStore = signalStore(
  { providedIn: 'root' },
  withDevtools('BlogCategory'),
  // withLoading(),
  withPageList(BlogCategoriesService),
  withPageItem(BlogCategoriesService),
  withPageHome(BlogCategoriesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
