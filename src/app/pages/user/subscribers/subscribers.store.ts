import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { SubscribersService } from './subscribers.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const SubscriberStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Subscriber'),
  // withLoading(),
  withPageList(SubscribersService),
  withPageItem(SubscribersService),
  withPageHome(SubscribersService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
