/**
 * withPageHome — Reusable NgRx Signal Store feature for loading
 * "home page" data which includes common data, user-specific data,
 * and dynamic HTML content from the CMS.
 *
 * Used by dashboard/home components that display a mix of
 * public and personalized content.
 *
 * Usage:
 * ```ts
 * export const MyStore = signalStore(
 *   withPageHome(MyService),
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
import { debounceTime, distinctUntilChanged, Observable, pipe } from 'rxjs';
import { filter, switchMap, tap } from 'rxjs/operators';
import { tapResponse } from '@ngrx/operators';
import { updateState } from '@angular-architects/ngrx-toolkit';
import { BaseService } from '../sharedBase/baseService';

export interface WithPageHomeState<T> {
  home: {
    homeCommonData: any[];
    homeUserData: any[];
    homeHtmlData: any[];
    dataStatus: string,
    condition: any | undefined;
    loading: boolean;
    error: object | undefined;
    itemSearch: T | undefined;
  };
}

export function withPageHome<T>(
  Loader: ProviderToken<{
    stateName: string;
    getHomeCommonData: (type:string, pageType:string, condition: any) => Observable<any>;
  }>
) {
  return signalStoreFeature(
    withState<WithPageHomeState<T>>({
      home: {
        homeCommonData: [] ,
        homeUserData: [] ,
        homeHtmlData: [] ,
        dataStatus: '',
        condition: undefined,
        loading:false,
        error: undefined,
        itemSearch: undefined,
      },
    }),
    withMethods((state) => {
      const loader = inject(Loader);
      return {
        loadHome: rxMethod<any>(
          pipe(
            filter(() => state.home.dataStatus() == ''),
            debounceTime(200),
            distinctUntilChanged(),
            tap((condition: any) =>
              updateState(state, 'Data Home Start ' + loader.stateName, (state) => ({ home: { ...state.home, condition: condition, loading: true, dataStatus: 'Loading' } }))
            ),
            switchMap((condition: any) => loader.getHomeCommonData(condition.type, condition.pageType, condition.condition)),
            tapResponse({
              next: ({homeCommon,homeUser, htmlData}) => {
                updateState(state, 'Data Home ' + loader.stateName, (state) => ({ home: { ...state.home,
                  homeCommonData: homeCommon,
                  homeUserData: homeUser, homeHtmlData: htmlData, error: undefined, loading: false, dataStatus: 'Loaded' } }));
              },
              error: (er:any) =>{
                updateState(state, 'Data Home ' + loader.stateName, (state) => ({ home: { ...state.home, homeCommonData: [],
                  homeUserData: [], homeHtmlData: [], error:er.message, loading: false, dataStatus: '' } }));
              if(er.status == 401){
                              BaseService.helperService.clearInfo();
                              BaseService.helperService.redirectToLogin(BaseService.helperService.getCurrentRouteUrl());
                                }
                }
            }),
          )
        ),
        reloadHome: rxMethod<void>(
          pipe(
            switchMap(() => loader.getHomeCommonData(state.home.condition().type, state.home.condition().pageType, state.home.condition().condition)),
            tapResponse({
              next: ({homeCommon,homeUser, htmlData}) => {
                updateState(state, 'Reload Home ' + loader.stateName, (state) => ({ home: { ...state.home,
                  homeCommonData: homeCommon,
                  homeUserData: homeUser, homeHtmlData: htmlData, error: undefined, loading: false, dataStatus: 'Loaded' } }));
              },
              error: (er:any) =>{
                updateState(state, 'Reload Home ' + loader.stateName, (state) => ({ home: { ...state.home, homeCommonData: [],
                  homeUserData: [], homeHtmlData: [], error:er.message, loading: false, dataStatus: '' } }));
             if(er.status == 401){
                BaseService.helperService.clearInfo();
                BaseService.helperService.redirectToLogin(BaseService.helperService.getCurrentRouteUrl());
                  }
                }
            }),
          )
        ),
        clearHome: function(){
          updateState(state, 'Clear Home ' + loader.stateName, (state) => ({ home: { ...state.home, homeCommonData: [],
              homeUserData: [], homeHtmlData: [], error:undefined, loading: false, dataStatus: '' } }));
        }
      };
    })
  );
}
