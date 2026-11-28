/**
 * withPageData — Reusable NgRx Signal Store feature for loading a single
 * data object from an API.
 *
 * Use this when a page needs to fetch one record (e.g. a detail page).
 * It manages loading/loaded/error states automatically.
 *
 * Usage:
 * ```ts
 * export const MyStore = signalStore(
 *   withPageData('MyData', MyService, (svc, id) => svc.get(id)),
 * );
 * ```
 */
import {
  signalStoreFeature,
  withMethods,
  withState,
} from '@ngrx/signals';
import { inject } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { Observable, pipe, switchMap, tap, distinctUntilChanged } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { updateState } from '@angular-architects/ngrx-toolkit';

/* ✅ DEFINE STATE HERE */
export interface WithPageDataState<T> {
  pageData: {
    data: T | null;
    loading: boolean;
    loaded: boolean;
    error: any | null;
  };
}
export type PageDataProcessor<T> = (data: T) => T;

/* ✅ FEATURE */
export function withPageData<T, P = void, S = unknown>(
  stateName: string,
  service: new (...args: any[]) => S,
  loadFn: (service: S, payload: P) => Observable<T>,
  processFn?: PageDataProcessor<T> | null // ✅ optional
) {
  return signalStoreFeature(
    withState<WithPageDataState<T>>({
      pageData: {
        data: null,
        loading: false,
        loaded: false,
        error: null,
      },
    }),

    withMethods((state) => {
      const svc = inject(service); // ✅ injection context safe
      const process = processFn ?? ((v: T) => v);

      return {
        load: rxMethod<P>(
          pipe(
            distinctUntilChanged(),

            tap(() =>
              updateState(
                state,
                `[${stateName}] Load Start`,
                (s) => ({
                  pageData: {
                    ...s.pageData,
                    loading: true,
                    error: null,
                  },
                })
              )
            ),

            switchMap((payload) => loadFn(svc, payload)),

            tapResponse({
              next: (data) =>
                updateState(
                  state,
                  `[${stateName}] Load Success`,
                  () => ({
                    pageData: {
                      data: process(data),
                      loading: false,
                      loaded: true,
                      error: null,
                    },
                  })
                ),

              error: (error) =>
                updateState(
                  state,
                  `[${stateName}] Load Error`,
                  (s) => ({
                    pageData: {
                      ...s.pageData,
                      loading: false,
                      loaded: false,
                      error,
                    },
                  })
                ),
            })
          )
        ),
      };
    })
  );
}
