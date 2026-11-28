/**
 * withPageItem — Reusable NgRx Signal Store feature for loading a
 * single item by ID from an API.
 *
 * Use this for detail/view pages that show one record.
 * It caches the loaded item and avoids re-fetching if the same ID
 * is requested again (unless the previous load errored).
 *
 * Usage:
 * ```ts
 * export const MyStore = signalStore(
 *   withPageItem(MyService),
 * );
 * ```
 */
import {
  signalStoreFeature,
  withMethods,
  withState,
} from '@ngrx/signals';
import { inject, ProviderToken } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { Observable, pipe } from 'rxjs';
import { filter, map, switchMap, tap } from 'rxjs/operators';
import { tapResponse } from '@ngrx/operators';
import { updateState } from '@angular-architects/ngrx-toolkit';
import { BaseService } from '../sharedBase/baseService';

export interface WithPageItemState<T> {
  item: {
    value: T|undefined;
    id: string|undefined;
    slug: string;
    dataStatus: string;
    loading: boolean;
    error: Object | undefined;
    condition: any | undefined;
  };
}

export function withPageItem<T extends { id?: number }>(
  Loader: ProviderToken<{
    stateName: string;
    get: (id: string) => Observable<T>;
  }>
) {
  return signalStoreFeature(
    withState<WithPageItemState<T>>({
      item: {
        value: undefined,
        id: undefined,
        slug: '',
        dataStatus: '',
        loading: false,
        error: undefined,
        condition: undefined,
      },
    }),
    withMethods((state) => {
      const loader = inject(Loader);
      return {
        getItem: rxMethod<string>(
          pipe(
            filter((id) => id != state.item.id() || ['','error'].indexOf(state.item.dataStatus()) >= 0),
            tap((id) =>
              updateState(state, 'Item Get Start ' + loader.stateName, (state) => ({ item: { ...state.item, id: id, loading: false, dataStatus: 'loading' } }))
            ),
            switchMap((id) => loader.get(id).pipe(map((response: any) => (response?.data ?? response) as T))),
            tapResponse({
              next: (response: T) => {
                updateState(state, 'Item Get Load ' + loader.stateName, (state) => ({ item: { ...state.item, value: response, error: undefined, loading: true, dataStatus: 'loaded' } }));
              },
              error: (er:any) =>{
                updateState(state, 'Item Get Error ' + loader.stateName, (state) => ({ item: { ...state.item, value: {} as T, error:er.message, loading: false, dataStatus: 'error' } }));
             if(er.status == 401){
                             BaseService.helperService.clearInfo();
                             BaseService.helperService.redirectToLogin(BaseService.helperService.getCurrentRouteUrl());
                               }
              }
            })
          )
        ),
        clearItem:function(){
          updateState(state, 'Clear item '+ loader.stateName, (state) => ({ item: { ...state.item, value: undefined, id:undefined, slug: '', loading:false,dataStatus:'' } }))
        }
      };
    })
  );
}
