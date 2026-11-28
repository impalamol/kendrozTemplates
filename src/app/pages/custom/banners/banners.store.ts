import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { BannersService } from './banners.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';



export const BannerStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Banner'),
  // withLoading(),
  withPageList(BannersService),
  withPageItem(BannersService),
  withPageHome(BannersService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
