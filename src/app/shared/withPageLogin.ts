/**
 * withPageLogin — NgRx Signal Store feature for authentication.
 *
 * This file provides a reusable store "feature" that any signal store can
 * compose in to get login / logout / role-fetching capabilities.
 *
 * HOW IT WORKS:
 * 1. `withState` — defines the shape of the login state (userInfo, roleList, etc.)
 * 2. `withMethods` — exposes reactive methods (login, logout, getRoleData, etc.)
 * 3. `rxMethod` — wraps RxJS pipelines so they work with Angular signals
 * 4. `updateState` — helper from ngrx-toolkit that updates state immutably
 *    and logs the action name for DevTools debugging.
 */
import {
  signalStoreFeature,
  withMethods,
  withState,
} from '@ngrx/signals';
import { inject, ProviderToken } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { debounceTime, distinctUntilChanged, Observable, pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { updateState } from '@angular-architects/ngrx-toolkit';
import { StorageService } from '../core/storage.service';
import { AppStateResetService } from '../core/AppStateResetService';

/**
 * Shape of a single role-detail record returned by the API.
 * Fields like `action`, `hideColumn`, `status`, `dbStatus` are
 * stored as JSON strings in the database and parsed at runtime.
 */
interface RoleDetail {
  id?: number;
  name?: string;
  roleId?: number;
  action?: string;
  hideColumn?: string;
  status?: string;
  dbStatus?: string;
}

/** The slice of state that this feature adds to any signal store. */
export interface WithPageLoginState<T> {
  loginInfo: {
    userInfo: any | undefined;
    roleList: any[];
    loading: boolean;
    isUserLoggedIn: boolean;
    error: any | undefined;
  };
}

/**
 * Creates a signal-store feature that manages the full login lifecycle.
 *
 * @param Loader - The service class that provides `login()` and `getRoleData()` methods.
 *                 Typically this is `LoginsService`.
 *
 * Usage:
 * ```ts
 * export const LoginStore = signalStore(
 *   { providedIn: 'root' },
 *   withPageLogin(LoginsService),
 * );
 * ```
 */
export function withPageLogin<T>(
  Loader: ProviderToken<{
    stateName: string;
    login: (payload: any) => Observable<any>;
    getRoleData: (payload: any) => Observable<any>;
  }>
) {
  return signalStoreFeature(
    // --- Initial state ---
    withState<WithPageLoginState<T>>({
      loginInfo: {
        userInfo: {},
        roleList: [],
        loading: false,
        isUserLoggedIn: false,
        error: undefined,
      },
    }),

    withMethods((state) => {
      const loader = inject(Loader);
      const storageService = inject(StorageService);
      const reset = inject(AppStateResetService);

      return {
        /**
         * Sends login credentials to the API.
         * On success: saves the token to localStorage and updates the store.
         * On failure: sets an error in the store so the UI can react.
         */
        login: rxMethod<any>(
          pipe(
            debounceTime(200),
            distinctUntilChanged(),
            tap(() =>
              updateState(state, 'Login Start ' + loader.stateName, (s) => ({
                loginInfo: { ...s.loginInfo, loading: true, isUserLoggedIn: false },
              }))
            ),
            switchMap((payload: any) => loader.login(payload)),
            tapResponse({
              next: (response: any) => {
                if (response.token) {
                  // Persist login data so the user stays logged in after page refresh
                  response.isUserLoggedIn = true;
                  storageService.setItem('loginInfo', JSON.stringify(response));
                  updateState(state, 'Login Success ' + loader.stateName, (s) => ({
                    loginInfo: {
                      ...s.loginInfo,
                      userInfo: response,
                      loading: false,
                      isUserLoggedIn: true,
                      error: undefined,
                    },
                  }));
                }

                // Empty response means invalid credentials
                if (response === '') {
                  updateState(state, 'Login Error ' + loader.stateName, (s) => ({
                    loginInfo: {
                      ...s.loginInfo,
                      userInfo: undefined,
                      loading: false,
                      isUserLoggedIn: false,
                      error: Error('Login Failed'),
                    },
                  }));
                }
              },
              error: (er: any) => {
                updateState(state, 'Login Error ' + loader.stateName, (s) => ({
                  loginInfo: {
                    ...s.loginInfo,
                    userInfo: undefined,
                    loading: false,
                    isUserLoggedIn: false,
                    error: er,
                  },
                }));
              },
            })
          )
        ),

        /**
         * Fetches role-based permissions for the logged-in user.
         * The API returns RoleDetail[] which contains JSON-encoded
         * action/hideColumn/status/dbStatus fields that we parse here.
         */
        getRoleData: rxMethod<any>(
          pipe(
            debounceTime(200),
            distinctUntilChanged(),
            tap(() => {
              updateState(state, 'RoleData Start ' + loader.stateName, (s) => ({
                loginInfo: { ...s.loginInfo, loading: true },
              }));
            }),
            switchMap((payload: any) => loader.getRoleData(payload)),
            tapResponse({
              next: (response: any) => {
                if (response) {
                  // Parse the JSON-encoded permission fields
                  const listRole = (response as RoleDetail[]).map((element) => ({
                    name: element.name ?? '',
                    action: element.action ? JSON.parse(element.action) : '',
                    hideColumn: element.hideColumn ? JSON.parse(element.hideColumn) : '',
                    status: element.status ? JSON.parse(element.status) : '',
                    dbStatus: element.dbStatus ? JSON.parse(element.dbStatus) : '',
                  }));

                  updateState(state, 'RoleList Success ' + loader.stateName, (s) => ({
                    loginInfo: { ...s.loginInfo, roleList: listRole, loading: false },
                  }));
                } else {
                  updateState(state, 'RoleList Empty ' + loader.stateName, (s) => ({
                    loginInfo: { ...s.loginInfo, roleList: [], loading: false },
                  }));
                }
              },
              error: (er: any) => {
                updateState(state, 'RoleData Error ' + loader.stateName, (s) => ({
                  loginInfo: { ...s.loginInfo, userInfo: undefined, loading: false },
                }));
              },
            })
          )
        ),

        /** Resets login state (called during logout). */
        clearLogin() {
          updateState(state, 'Clear Login ' + loader.stateName, (s) => ({
            loginInfo: {
              ...s.loginInfo,
              userInfo: undefined,
              roleList: [],
              isUserLoggedIn: false,
            },
          }));
        },

        /**
         * Restores login state from localStorage on app startup.
         * Called automatically via `withHooks({ onInit })` in the LoginStore.
         */
        getLoginInfo() {
          let data: any = storageService?.getItem('loginInfo');
          if (data && data !== 'undefined' && data !== 'null' && typeof data === 'string') {
            data = JSON.parse(data);
            updateState(state, 'Login Restore ' + loader.stateName, (s) => ({
              loginInfo: {
                ...s.loginInfo,
                userInfo: data,
                loading: false,
                isUserLoggedIn: true,
              },
            }));
          }
        },

        /** Clears all stored data and resets every registered store. */
        logout() {
          storageService?.clear();
          reset.resetAll();
          this.clearLogin();
        },
      };
    })
  );
}
