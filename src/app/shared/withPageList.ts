/**
 * withPageList — Reusable NgRx Signal Store feature for loading a list
 * of entities from an API with search, filter, and reload support.
 *
 * Use this for any page that displays a table/grid of records.
 * It manages loading state, search conditions, role-based filtering,
 * and prevents duplicate API calls via dataStatus tracking.
 *
 * Usage:
 * ```ts
 * export const MyStore = signalStore(
 *   withPageList(MyService),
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
import { filter, map, switchMap, tap } from 'rxjs/operators';
import { tapResponse } from '@ngrx/operators';
import { updateState } from '@angular-architects/ngrx-toolkit';
import { BaseService } from '../sharedBase/baseService';

export interface WithPageListState<T> {
  list: {
    entities: T[];
    selectedId: number | undefined;
    condition: any | undefined;
    roleCondition:any | undefined;
    loading: boolean;
    dataStatus: string;
    error: object | undefined;
    search: T | undefined;
    tableSearch: object | undefined;
  };
}

export function withPageList<T extends { id?: number | undefined }>(
  Loader: ProviderToken<{
    stateName: string;
    getAll: (condition: any) => Observable<T[]>;
  }>
) {
  return signalStoreFeature(
    withState<WithPageListState<T>>({
      list: {
        entities: [] as T[],
        selectedId: undefined,
        condition: undefined,
        roleCondition: undefined,
        dataStatus: '',
        loading:false,
        error: undefined,
        search: undefined,
        tableSearch: undefined
      },
    }),
    withMethods((state) => {
      const loader = inject(Loader);
      return {
        loadList: rxMethod<any>(
          pipe(
            filter(() => {
              return state.list.dataStatus() == '';
            }),
            debounceTime(200),
            distinctUntilChanged(),
            tap((condition) =>
              updateState(state, 'List Load Start ' + loader.stateName, (state) => ({ list: { ...state.list, condition: condition, loading: true, dataStatus: 'Loading' } }))
            ),
            switchMap((condition) => loader.getAll({...state.list.condition(), ...state.list.search(), ...state.list.roleCondition()})
              .pipe(map((response: any) => (response?.data ?? response) as T[]))),
            tapResponse({
              next: (response: T[]) => {
                updateState(state, 'List Load ' + loader.stateName, (state) => ({ list: { ...state.list, entities: response, error: undefined, loading: false, dataStatus: 'Loaded' } }));
              },
              error: (er:any) =>{
                updateState(state, 'List Load ' + loader.stateName, (state) => ({ list: { ...state.list, entities: [], error:er.message, loading: false, dataStatus: '' } }));
              if(er.status == 401){
                BaseService.helperService.clearInfo();
                BaseService.helperService.redirectToLogin(BaseService.helperService.getCurrentRouteUrl());
                  }

              }
            }),
          )
        ),
        reloadList: rxMethod<void>(
          pipe(
            tap(() =>
              updateState(state, 'List Load Start ' + loader.stateName, (state) => ({ list: { ...state.list, condition: state.list.search, loading: true, dataStatus: 'Loading' } }))
            ),
            switchMap(() => loader.getAll({...state.list.condition(), ...state.list.search(), ...state.list.roleCondition()})
              .pipe(map((response: any) => (response?.data ?? response) as T[]))),
            tapResponse({
              next: (response: T[]) => {
                updateState(state, 'List Reload ' + loader.stateName, (state) => ({ list: { ...state.list, entities: response, error: undefined, loading: false, dataStatus: 'Loaded' } }));
              },
              error: (er:any) =>{
                updateState(state, 'List Reload ' + loader.stateName, (state) => ({ list: { ...state.list, entities: [], error:er.message, loading: false, dataStatus: '' } }));
             if(er.status == 401){
                BaseService.helperService.clearInfo();
                BaseService.helperService.redirectToLogin(BaseService.helperService.getCurrentRouteUrl());
                  }
              }
            }),
          )
        ),
        clearList: function(){
          updateState(state, 'Clear List ' + loader.stateName, (state) => ({ list: { ...state.list, entities: [], error: undefined, loading: false, dataStatus: '' } }));
        },
        setTableSearch: function(search:any){
          updateState(state, 'Set Table Search List ' + loader.stateName, (state) => ({ list: { ...state.list, tableSearch:search } }));
        },
        setListSearch: function(search:any){
          updateState(state, 'Set Search List ' + loader.stateName, (state) => ({ list: { ...state.list, search:search } }));
        },
        setRoleCondition: function(roleCondition:any){
          updateState(state, 'Set Role Condition ' + loader.stateName, (state) => ({ list: { ...state.list, roleCondition:roleCondition } }));
        },
        clearListSearch: function(type: 'search'| 'table' | 'both'){
          if(type == 'search')
            updateState(state, `Set clearListSearch ${type} - ${loader.stateName}`, (state) => ({ list: { ...state.list, search:undefined  } }));
          if(type == 'table')
            updateState(state, `Set clearListSearch ${type} - ${loader.stateName}`, (state) => ({ list: { ...state.list, tableSearch:undefined  } }));
          if(type == 'both')
            updateState(state, `Set clearListSearch ${type} - ${loader.stateName}`, (state) => ({ list: { ...state.list, search:undefined, tableSearch: undefined  } }));
        },

      };
    })
  );
}
