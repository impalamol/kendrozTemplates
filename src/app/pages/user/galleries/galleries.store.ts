import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { GalleriesService } from './galleries.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const GalleryStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Gallery'),
  // withLoading(),
  withPageList(GalleriesService),
  withPageItem(GalleriesService),
  withPageHome(GalleriesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
