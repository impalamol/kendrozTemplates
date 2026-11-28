import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { CollectionsService } from './collections.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const CollectionStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Collection'),
  // withLoading(),
  withPageList(CollectionsService),
  withPageItem(CollectionsService),
  withPageHome(CollectionsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
