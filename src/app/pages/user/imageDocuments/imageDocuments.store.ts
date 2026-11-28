import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { ImageDocumentsService } from './imageDocuments.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const ImageDocumentStore = signalStore(
  { providedIn: 'root' },
  withDevtools('ImageDocument'),
  // withLoading(),
  withPageList(ImageDocumentsService),
  withPageItem(ImageDocumentsService),
  withPageHome(ImageDocumentsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
