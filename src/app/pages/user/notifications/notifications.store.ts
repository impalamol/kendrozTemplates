import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { NotificationsService } from './notifications.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const NotificationStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Notification'),
  // withLoading(),
  withPageList(NotificationsService),
  withPageItem(NotificationsService),
  withPageHome(NotificationsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
