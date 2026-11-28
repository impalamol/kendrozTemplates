import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { WebTemplatesService } from './webTemplates.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const WebTemplateStore = signalStore(
  { providedIn: 'root' },
  withDevtools('WebTemplate'),
  // withLoading(),
  withPageList(WebTemplatesService),
  withPageItem(WebTemplatesService),
  withPageHome(WebTemplatesService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
