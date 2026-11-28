import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { Banner_MrsService } from './banner_Mrs.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const Banner_MrStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Banner_Mr'),
  // withLoading(),
  withPageList(Banner_MrsService),
  withPageItem(Banner_MrsService),
  withPageHome(Banner_MrsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
