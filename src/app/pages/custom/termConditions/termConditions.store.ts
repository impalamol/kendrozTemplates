import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { TermConditionsService } from './termConditions.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const TermConditionStore = signalStore(
  { providedIn: 'root' },
  withDevtools('TermCondition'),
  // withLoading(),
  withPageList(TermConditionsService),
  withPageItem(TermConditionsService),
  withPageHome(TermConditionsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
