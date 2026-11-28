import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { AboutsService } from './abouts.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const AboutStore = signalStore(
  { providedIn: 'root' },
  withDevtools('About'),
  // withLoading(),
  withPageList(AboutsService),
  withPageItem(AboutsService),
  withPageHome(AboutsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
