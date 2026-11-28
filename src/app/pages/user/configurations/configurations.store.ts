import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { ConfigurationsService } from './configurations.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const ConfigurationStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Configuration'),
  // withLoading(),
  withPageList(ConfigurationsService),
  withPageItem(ConfigurationsService),
  withPageHome(ConfigurationsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
