import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { ForgetPasswordsService } from './forgetPasswords.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const ForgetPasswordStore = signalStore(
  { providedIn: 'root' },
  withDevtools('ForgetPassword'),
  // withLoading(),
  withPageList(ForgetPasswordsService),
  withPageItem(ForgetPasswordsService),
  withPageHome(ForgetPasswordsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
