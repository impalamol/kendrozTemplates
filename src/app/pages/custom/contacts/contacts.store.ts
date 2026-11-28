import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { ContactsService } from './contacts.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';



export const ContactStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Contact'),
  // withLoading(),
  withPageList(ContactsService),
  withPageItem(ContactsService),
  withPageHome(ContactsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
