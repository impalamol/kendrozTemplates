import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { OtpsService } from './otps.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const OtpStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Otp'),
  // withLoading(),
  withPageList(OtpsService),
  withPageItem(OtpsService),
  withPageHome(OtpsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
