import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { VendorConfigurationsService } from './vendorConfigurations.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const VendorConfigurationStore = signalStore(
  { providedIn: 'root' },
  withDevtools('VendorConfiguration'),
  // withLoading(),
  withPageList(VendorConfigurationsService),
  withPageItem(VendorConfigurationsService),
  withPageHome(VendorConfigurationsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
