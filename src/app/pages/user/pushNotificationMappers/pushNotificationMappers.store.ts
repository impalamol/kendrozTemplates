import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { PushNotificationMappersService } from './pushNotificationMappers.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const PushNotificationMapperStore = signalStore(
  { providedIn: 'root' },
  withDevtools('PushNotificationMapper'),
  // withLoading(),
  withPageList(PushNotificationMappersService),
  withPageItem(PushNotificationMappersService),
  withPageHome(PushNotificationMappersService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
