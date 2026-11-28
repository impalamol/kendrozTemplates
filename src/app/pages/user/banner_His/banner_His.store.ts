import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { Banner_HisService } from './banner_His.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const Banner_HiStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Banner_Hi'),
  // withLoading(),
  withPageList(Banner_HisService),
  withPageItem(Banner_HisService),
  withPageHome(Banner_HisService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
