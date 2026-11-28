import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { PushNotificationMessagesService } from './pushNotificationMessages.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const PushNotificationMessageStore = signalStore(
  { providedIn: 'root' },
  withDevtools('PushNotificationMessage'),
  // withLoading(),
  withPageList(PushNotificationMessagesService),
  withPageItem(PushNotificationMessagesService),
  withPageHome(PushNotificationMessagesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
