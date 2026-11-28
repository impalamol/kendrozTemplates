import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { ImportDatasService } from './importDatas.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const ImportDataStore = signalStore(
  { providedIn: 'root' },
  withDevtools('ImportData'),
  // withLoading(),
  withPageList(ImportDatasService),
  withPageItem(ImportDatasService),
  withPageHome(ImportDatasService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
);
