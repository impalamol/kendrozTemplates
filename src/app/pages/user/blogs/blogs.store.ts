import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { BlogsService } from './blogs.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const BlogStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Blog'),
  // withLoading(),
  withPageList(BlogsService),
  withPageItem(BlogsService),
  withPageHome(BlogsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
