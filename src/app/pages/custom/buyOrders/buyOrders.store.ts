import { inject } from '@angular/core';
import { signalStore, withHooks, withMethods } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { BuyOrdersService } from './buyOrders.service';
import { LoginStore } from '../../../components/auth-system/login.store';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';



export const BuyOrderStore = signalStore(
  { providedIn: 'root' },
  withDevtools('BuyOrder'),
  // withLoading(),
  withPageList(BuyOrdersService),
  withPageItem(BuyOrdersService),
  withPageHome(BuyOrdersService),
  withMethods((store) => {
    const loginStore = inject(LoginStore);
    return {
      // buyOrders/ORD26000005: GetById only knows Id/Slug, so the public order
      // number is resolved through the list feature's filtered getAll (the order
      // must belong to the logged-in user); the order is list.entities()[0].
      getItemByOrderId(orderId: string) {
        const userId = loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id;
        // Drop a previously viewed order so it can't be shown for this route.
        store.clearItem();
        store.clearList();
        store.setListSearch({ OrderId: orderId, ...(userId ? { AppUserId: userId } : {}) });
        store.loadList({});
      },
    };
  })
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
