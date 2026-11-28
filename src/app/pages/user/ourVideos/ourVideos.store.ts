import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { OurVideosService } from './ourVideos.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const OurVideoStore = signalStore(
  { providedIn: 'root' },
  withDevtools('OurVideo'),
  // withLoading(),
  withPageList(OurVideosService),
  withPageItem(OurVideosService),
  withPageHome(OurVideosService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
