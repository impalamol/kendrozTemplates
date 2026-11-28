import { signalStore } from "@ngrx/signals";
import { EnumDetailsService } from "./core/service";
import { withPageData } from "./shared/withPageData";

export const EnumDataStore = signalStore(
  { providedIn: 'root' },

  withPageData<any, void, EnumDetailsService>(
    'EnumData',
    EnumDetailsService,
    (service) => service.getAll({}),
  )
);
