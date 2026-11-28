import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { EnquiriesService } from './enquiries.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const EnquiryStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Enquiry'),
  // withLoading(),
  withPageList(EnquiriesService),
  withPageItem(EnquiriesService),
  withPageHome(EnquiriesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
