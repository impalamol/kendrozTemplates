import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { LeadershipsService } from './leaderships.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const LeadershipStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Leadership'),
  // withLoading(),
  withPageList(LeadershipsService),
  withPageItem(LeadershipsService),
  withPageHome(LeadershipsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
