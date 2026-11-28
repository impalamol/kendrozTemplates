import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { BlogTestsService } from './blogTests.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const BlogTestStore = signalStore(
  { providedIn: 'root' },
  withDevtools('BlogTest'),
  // withLoading(),
  withPageList(BlogTestsService),
  withPageItem(BlogTestsService),
  withPageHome(BlogTestsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
