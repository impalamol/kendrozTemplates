import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { SchemaDetailsService } from './schemaDetails.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const SchemaDetailStore = signalStore(
  { providedIn: 'root' },
  withDevtools('SchemaDetail'),
  // withLoading(),
  withPageList(SchemaDetailsService),
  withPageItem(SchemaDetailsService),
  withPageHome(SchemaDetailsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
