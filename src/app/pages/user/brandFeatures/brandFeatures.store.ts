import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { BrandFeaturesService } from './brandFeatures.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const BrandFeatureStore = signalStore(
  { providedIn: 'root' },
  withDevtools('BrandFeature'),
  // withLoading(),
  withPageList(BrandFeaturesService),
  withPageItem(BrandFeaturesService),
  withPageHome(BrandFeaturesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
