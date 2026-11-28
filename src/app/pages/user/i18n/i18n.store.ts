import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { I18nService } from './i18n.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const I18nStore = signalStore(
  { providedIn: 'root' },
  withDevtools('I18n'),
  // withLoading(),
  withPageList(I18nService),
  withPageItem(I18nService),
  withPageHome(I18nService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
);
