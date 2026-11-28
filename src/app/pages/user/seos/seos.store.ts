import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { SeosService } from './seos.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const SeoStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Seo'),
  // withLoading(),
  withPageList(SeosService),
  withPageItem(SeosService),
  withPageHome(SeosService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
