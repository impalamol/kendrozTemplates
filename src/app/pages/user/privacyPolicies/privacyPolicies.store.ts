import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { PrivacyPoliciesService } from './privacyPolicies.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const PrivacyPolicyStore = signalStore(
  { providedIn: 'root' },
  withDevtools('PrivacyPolicy'),
  // withLoading(),
  withPageList(PrivacyPoliciesService),
  withPageItem(PrivacyPoliciesService),
  withPageHome(PrivacyPoliciesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
