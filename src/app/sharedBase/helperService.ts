import { Injectable, Injector, PLATFORM_ID, Renderer2, RendererFactory2, inject } from '@angular/core';
import { Subject } from 'rxjs';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { StorageService } from '../core/storage.service';
import { PREVIEW_PARAM } from '../shared/preview-param';
import { VariantConfigService } from '../variant-config.service';

@Injectable({
  providedIn: 'root',
})
export abstract class HelperServiceBase {
  searchHistory: any[] = [];
  loggedInUser: any = undefined;
  token: string = '';
  language: string = '';
  tokenName = 'token';
  expireTokenName = 'expireTokenName';
  tokenInfo = 'tokenInfo';
  public UserLocation = '';
  pushNotificationToken = '';
  public globalLoading = false;
  public isRefreshToken = false;
  public loginChange = new Subject<string>();
  public dataChange = new Subject<string>();
  public loggedInUserComplete = new Subject<Object>();
  public ionWillEnterChange = new Subject<string>();
  public renderer: Renderer2;
  urlNavigation = '';
  routeData: any = null;
  public watchListBind = false;
  public watchListList = [];
  public cartListBind = false;
  public cartListList = [];
  public roleDataList: any[] = [];
  public enumDataList: any[] = [];
  public wishListData: any[] = [];
  public trendingProduct = [];
  public limitedSale = [];
  public recommendData = [];
  private readonly isBrowser: boolean;
  // Looked up when needed, not injected: VariantConfigService needs HttpClient, whose interceptors use this service.
  private readonly injector = inject(Injector);
  constructor(
    public router: Router,
    private rendererFactory: RendererFactory2,
    private storageService: StorageService
  ) {
    this.isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    this.renderer = rendererFactory.createRenderer(null, null);
    this.getLoggedInUserInfo();
  }

  /**
   * A 401 (a page the account may not open) clears the login. An admin's "Login As User" session is kept instead: its
   * Exit Impersonation bar must stay, and the login page would send the visitor straight back to the failing page.
   */
  clearInfo() {
    if (this.isImpersonatedSession()) return;
    this.forgetLogin();
  }

  logout(): void {
    this.forgetLogin();
    this.routeNavigate('login');
  }

  /** Whether the stored login is an admin's "Login As User" session (it carries the impersonation details). */
  isImpersonatedSession(): boolean {
    try {
      const raw = this.getStorageValue('storefront.impersonation');
      return !!(raw && JSON.parse(raw)?.sessionId);
    } catch {
      return false;
    }
  }

  private forgetLogin() {
    this.storageService.removeItem(this.tokenInfo);
    this.storageService.removeItem(this.tokenName);
    this.storageService.removeItem('loginInfo');
    this.storageService.removeItem('storefront.impersonation');
    this.loggedInUser = undefined;
    // Notify LoginStore (a separate NgRx signal state) so its stale
    // isUserLoggedIn signal doesn't keep believing the user is logged in
    // after a 401/guard-triggered clear — see App's loginChange subscription.
    this.loginChange.next('logout');
  }

  routeNavigate(path: any): void {
    this.router.navigate(['./' + path]);
  }

  getStorageValue(keyName: any) {
    return this.storageService.getItem(keyName) || '';
  }

  getLoggedInUserInfo() {
    if (this.loggedInUser) {
      this.loggedInUserComplete.next(this.loggedInUser);
      return this.loggedInUser;
    }

    // Primary source: the 'loginInfo' blob written by LoginStore on login
    // (also what AuthInterceptor reads for the bearer token).
    const raw = this.getStorageValue('loginInfo');
    if (raw && raw !== 'undefined' && raw !== 'null') {
      const data = JSON.parse(raw);
      const userInfo = data?.userInfo?.[0];
      if (data?.token && userInfo) {
        this.token = data.token;
        this.loggedInUser = userInfo;
        this.language = this.loggedInUser.defaultLanguage;
        this.loggedInUserComplete.next(this.loggedInUser);
        return this.loggedInUser;
      }
    }

    // Legacy fallback: token/tokenInfo keys (setToken/setLoggedInUserInfo path).
    const token = this.getStorageValue(this.tokenName);
    if (token) {
      this.setToken(token);
      const info = this.getStorageValue(this.tokenInfo);
      if (info) {
        const userInfo = JSON.parse(atob(info));
        this.loggedInUser = userInfo[0];
        this.language = this.loggedInUser.defaultLanguage;
        this.loggedInUserComplete.next(this.loggedInUser);
        return this.loggedInUser;
      }
    }
    return null;
  }

  setLoggedInUserInfo(userInfo: any) {
    const userInfoObj = JSON.parse(userInfo);
    this.loggedInUser = userInfoObj[0];
    this.storageService.setItem(this.tokenInfo, btoa(userInfo));
    this.loginChange.next('login');
  }

  setUserInfo(userInfo: any) {
    const data = [];
    data.push(userInfo);
    this.setLoggedInUserInfo(JSON.stringify(data));
  }
  get isUserLoggedIn() {
    return this.getLoggedInUserInfo() !== null;
  }
  set globalLoadingVal(val: boolean) {
    this.globalLoading = val;
  }

  get isAdminUser() {
    const loggedInUser = this.getLoggedInUserInfo();
    return loggedInUser !== null && loggedInUser.isAdmin;
  }

  set navigationUrl(url: string) {
    this.urlNavigation = url;
  }

  get navigationUrl() {
    const url = this.urlNavigation;
    this.urlNavigation = '';
    return url || '/home';
  }

  /**
   * Redirects to /login, carrying the return URL as a query param rather than
   * in-memory state. This survives an SSR refresh: on a guarded route, the
   * canActivate redirect happens server-side (no access to the real
   * localStorage there), so any in-memory `navigationUrl` set on that
   * request-scoped instance is lost by the time the client hydrates. A query
   * param is part of the actual redirected URL, so it reaches the browser.
   *
   * No-ops if already on /login: multiple independent 401s (e.g. several
   * in-flight requests failing around the same time) can each call this: once
   * the first has landed on /login, later calls must not re-wrap the current
   * (already /login?returnUrl=...) URL as the new returnUrl, or the URL grows
   * a new nested/re-encoded layer on every call.
   */
  redirectToLogin(returnUrl?: string): void {
    // The admin's design preview never asks for a login (the API lets its browsing through; see authGuard).
    // An impersonated session is not sent to the login page (its login would send the visitor straight back here).
    if (this.router.url.split('?')[0] === '/login' || this.isPreview || this.isImpersonatedSession()) {
      return;
    }
    // Keep the admin's ?design=... preview on /login too: buried in returnUrl, the server would render the login
    // page (and the browser keep it) with the domain's own design.
    const design = returnUrl ? this.router.parseUrl(returnUrl).queryParams[PREVIEW_PARAM] : undefined;
    this.router.navigate(['/login'], returnUrl ? { queryParams: design ? { returnUrl, [PREVIEW_PARAM]: design } : { returnUrl } } : undefined);
  }

  /** Whether the site is showing an admin's design preview (?design=...), which is view only. */
  get isPreview(): boolean {
    return this.injector.get(VariantConfigService).isPreview;
  }

  /** Where to send the user after a successful login — query param first (SSR-safe), then the in-memory navigationUrl fallback. */
  get loginReturnUrl(): string {
    const fromQuery = this.router.parseUrl(this.router.url).queryParams['returnUrl'];
    return fromQuery || this.navigationUrl;
  }

  /**
   * After a successful login: back to loginReturnUrl. By URL, not routeNavigate(): the return URL can carry a query
   * string (e.g. /home?design=...), which routeNavigate() would turn into one unknown path segment, leaving the
   * user on /login.
   */
  navigateAfterLogin(): void {
    const url = this.loginReturnUrl;
    this.router.navigateByUrl(url.startsWith('/') ? url : '/' + url);
  }

  getLanguage() {
    return this.language;
  }
  setLanguage(language: any) {
    this.language = language;
    this.storageService.setItem(this.language, language);
  }
  getToken() {
    return this.token;
  }
  setToken(token: any) {
    this.token = token;
    this.storageService.setItem(this.tokenName, token);
  }

  setExpireToken(dateToken: any) {
    this.storageService.setItem(this.expireTokenName, dateToken);
  }
  getExpireToken() {
    return this.storageService.getItem(this.expireTokenName);
  }

  scrollToTop(): void {
    if (!this.isBrowser) return;
    const ionContent = document.querySelector('ion-content');
    if (ionContent) {
      (ionContent as any).scrollToTop(500);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  scrollToSection(id: string): void {
    if (!this.isBrowser) return;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  convertTitleCase(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  convertCamelCase(text: string) {
    return text.charAt(0).toLocaleLowerCase() + text.slice(1);
  }

  getCurrentRouteUrl() {
    return this.router.url;
  }

  checkValidControls(itemForm: any, controls: string[], reactiveForm = true): boolean {
    const formControls = reactiveForm ? itemForm?.controls : itemForm?.form.controls;
    for (const key in formControls) {
      formControls[key].touched = true;
    }
    const hasInvalid = controls.some(ctrl => !(formControls[ctrl] ? formControls[ctrl].valid : true));
    return !hasInvalid;
  }

  public keyPressAlphaNumeric(event: any): void {
    const keyValue = event.target.value;
    const re = /[a-zA-Z0-9]+/g;
    event.target.value = (keyValue.match(re) || []).join('');
  }

  public keyNumeric(event: any): void {
    const keyValue = event.target.value;
    const re = /[0-9]+/g;
    event.target.value = (keyValue.match(re) || []).join('');
  }

  get isMobile(): boolean {
    return false;
  }
}
