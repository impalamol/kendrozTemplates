import { signalStore } from "@ngrx/signals";
import { withPageData } from "./shared/withPageData";
import { WishListsService } from "./pages/custom/wishLists/wishLists.service";

export const WishListStore = signalStore(
  { providedIn: 'root' },

  // Test_Case:1137
  withPageData<any, any, WishListsService>(
    'WishListStore',
    WishListsService,
    (service, payload) => service.getWatchlist(payload),
    // transform the data if needed
    // (data) => ({
    //   ...data,
    //   items: data.items.filter((i: { active: any; }) => i.active),
    // })

    // (user) => ({
    //   id: user.id,
    //   name: `${user.firstName} ${user.lastName}`,
    // })
  )
);
