import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { VendorConfigurationDesignsService } from './vendorConfigurationDesigns.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const VendorConfigurationDesignStore = signalStore(
  { providedIn: 'root' },
  withDevtools('VendorConfigurationDesign'),
  // withLoading(),
  withPageList(VendorConfigurationDesignsService),
  withPageItem(VendorConfigurationDesignsService),
  withPageHome(VendorConfigurationDesignsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
