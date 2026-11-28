import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { OurClientsService } from './ourClients.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';



export const OurClientStore = signalStore(
  { providedIn: 'root' },
  withDevtools('OurClient'),
  // withLoading(),
  withPageList(OurClientsService),
  withPageItem(OurClientsService),
  withPageHome(OurClientsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
