import {
  signalStore,
  signalStoreFeature,
  withMethods,
  withState,
} from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { LoginsService } from '../../core/service';
import { inject, ProviderToken } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { debounceTime, distinctUntilChanged, Observable, pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { updateState } from '@angular-architects/ngrx-toolkit';
import { AppUser } from '../../core/model';
import { StorageService } from '../../core/storage.service';
import { AppStateResetService } from '../../core/AppStateResetService';


type LoginPayload = Record<string, unknown>;

interface LoginResponse {
  token?: string;
  isUserLoggedIn?: boolean;
  userInfo?: AppUser[];
  expireDate?: string;
  [key: string]: unknown;
}

interface LoginError {
  status?: number;
  message?: string;
}



export interface WithPageLoginState {
  loginInfo: {
    userInfo: LoginResponse | undefined;
    loading: boolean;
    isUserLoggedIn: boolean;
    error: Error | LoginError | undefined;
  };
}

export function withPageLogin(
  Loader: ProviderToken<{
    stateName: string;
    login: (payload: LoginPayload) => Observable<LoginResponse>;
  }>
) {
  return signalStoreFeature(
    withState<WithPageLoginState>({
      loginInfo: {
        userInfo: {},
        loading: false,
        isUserLoggedIn: false,
        error: undefined
      },
    }),

    withMethods((state) => {
      const loader = inject(Loader);
       const storageService = inject(StorageService);
       const reset = inject(AppStateResetService);
      //  const appUsersService = inject(AppUsersService);

      return {
        login: rxMethod<LoginPayload>(
          pipe(
            debounceTime(200),
            distinctUntilChanged(),
            tap(() =>
              updateState(state, 'Login Start ' + loader.stateName, (state) => ({ loginInfo: { ...state.loginInfo, loading: true, isUserLoggedIn: false, error: undefined } }))
            ),
            switchMap((payload: LoginPayload) =>
              loader.login(payload).pipe(
            tapResponse({
              next: (response: LoginResponse) => {
                //add local storage response data,this.storageservice
                //loader.getrole(payload)
                console.log('res',response)
                if(response.token){
                  response.isUserLoggedIn=true;
                  storageService.setItem('loginInfo', (JSON.stringify(response)));
                  // storageService.setItem('expireTokenName', response.expireDate);
                  // storageService.setItem('tokenInfo', btoa(JSON.stringify(response.userInfo)));
                  void (response.userInfo?.[0] as AppUser);
                  //loader.getRoleData(userInfo.role)
              // appUsersService.getRoleData(userInfo.role)

                updateState(
                  state,
                  'Login Success ' + loader.stateName,
                  (state) => ({
                    loginInfo: {
                      ...state.loginInfo,
                      userInfo: response,
                      loading: true,
                      isUserLoggedIn:true,
                      error: undefined
                    },
                  })
                );
                }

                if(!response || !response.token){
                  updateState(
                    state,
                    'Login Error ' + loader.stateName,
                    (state) => ({
                      loginInfo: {
                        ...state.loginInfo,
                        userInfo: undefined,
                        loading: false,
                        isUserLoggedIn:false,
                        error : Error('Login Failed')
                      },
                    })
                );
                }

              },

              error: (er: LoginError) => {
                // if (er.status === 401) {
                //   BaseService.helperService.routeNavigate('login');
                // }

                updateState(
                  state,
                  'Login Error ' + loader.stateName,
                  (state) => ({
                    loginInfo: {
                      ...state.loginInfo,
                      userInfo: undefined,
                      loading: false,
                      isUserLoggedIn:false,
                      error : er
                    },
                  })
                );
              },
            })
              )
            )
          )
        ),

        clearLogin() {
          updateState(
            state,
            'Clear Login ' + loader.stateName,
            (state) => ({
              loginInfo: {
                ...state.loginInfo,
                userInfo: undefined,
                isUserLoggedIn: false,
              },
            })
          );
        },
        getLoginInfo() {
          //read from local storage if available
          const raw: string | null = storageService?.getItem('loginInfo');
          if (raw && raw !== 'undefined' && raw !== 'null' && typeof raw === 'string') {
            const data: LoginResponse = JSON.parse(raw);
             void (data.userInfo?.[0] as AppUser);
             //loader.getRoleData(userInfo.role)
            updateState(
                  state,
                  'Login Success ' + loader.stateName,
                  (state) => ({
                    loginInfo: {
                      ...state.loginInfo,
                      userInfo: data,
                      loading: true,
                      isUserLoggedIn:true
                    },
                  })
                );
          };

        },
        logout() {
          // Clear login storage + token info and notify helperService to handle navigation
          storageService?.clear();
          reset.resetAll();
          this.clearLogin();
        },
      };
    }),

  );
}

export const LoginStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Login'),
  withPageLogin(LoginsService)
);
