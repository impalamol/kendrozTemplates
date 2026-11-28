import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { FaqsService } from './faqs.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const FaqStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Faq'),
  // withLoading(),
  withPageList(FaqsService),
  withPageItem(FaqsService),
  withPageHome(FaqsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
