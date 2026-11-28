import { HttpClient, HttpHeaders } from '@angular/common/http';
import { timer, throwError, forkJoin } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { BaseModel } from './modelInterface';
import { Router } from '@angular/router';
import { HelperServiceBase } from './helperService';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment';

export abstract class BaseService<T extends BaseModel> {

  protected apiUrl = '';
  protected apiBaseUrl = '';
  protected apiRoleUrl = '';
  protected http: HttpClient;
  public router: Router;
  public helperSvc: HelperServiceBase;
  public stateName: string;
  private static helperServiceObj: HelperServiceBase;
  public static userInfo: any;
  public condition: any = null;

  constructor(public type: string) {

    this.helperSvc = BaseService.helperService;
    this.router = inject(Router);
    this.http = inject(HttpClient);

    this.stateName = type;

    this.apiBaseUrl = environment.apiBaseUrl;
    this.apiUrl = this.apiBaseUrl + type + '/';
    this.apiRoleUrl = this.apiBaseUrl + 'AppUser/';
  }

  public static get helperService() {
    return BaseService.helperServiceObj;
  }

  public static setHelperService(helperSvc: any) {
    BaseService.helperServiceObj = helperSvc;
  }

  public importExcel(needSampleData: any) {
    const httpOptions = {
      responseType: 'blob' as 'json',
      headers: new HttpHeaders({ 'Content-type': 'application/json' })
    };
    return this.http.post(this.apiUrl + 'DownloadImportExcelFile',
      { needSampleData, rowsCount: 50 }, httpOptions)
      .pipe(catchError(this.handleError));
  }

  public checkImportData() {
    return this.http.post<any[]>(this.apiUrl + 'ImportCheck', {})
      .pipe(catchError(this.handleError));
  }

  public getImportData(file: any) {
    return this.http.post<any[]>(this.apiUrl + 'ImportData', file)
      .pipe(catchError(this.handleError));
  }

  public syncImportData(file: any) {
    return this.http.post<any[]>(this.apiUrl + 'ImportDataSync', file)
      .pipe(catchError(this.handleError));
  }

  public clearData(): void { }

  getHomeCommonData(type: string, pageType: string, condition: any) {
    return forkJoin({
      homeCommon: this.getHomeCommon(false, type, pageType, condition),
      homeUser: this.getHomeUser(false, type, pageType, condition),
      htmlData: this.getHtmlData(false, 'default', 'admin', 'en', condition)
    });
  }

  getHomeCommon(_reload = false, type: string, pageType: string, condition: any) {
    return this.http.post<any[]>(this.apiUrl + 'GetHomeCommonData', { type, pageType, condition })
      .pipe(catchError(this.handleError));
  }

  getHomeUser(_reload = false, type: string, pageType: string, condition: any) {
    return this.http.post<any[]>(this.apiUrl + 'GetHomeUserData', { type, pageType, condition })
      .pipe(catchError(this.handleError));
  }

  getHtmlData(_reload = false, type: string, pageType: string, language: string, condition: any) {
    return this.http.post<any[]>(this.apiUrl + 'GetHtmlData', { type, pageType, language, condition })
      .pipe(catchError(this.handleError));
  }

  public getRolData() {
    const loggedInUser = BaseService.helperService.getLoggedInUserInfo();
    const form = { role: loggedInUser.role, id: 0 };
    return this.http.post<T>(this.apiUrl + 'GetRoleData', form)
      .pipe(catchError(this.handleError));
  }
  public searchData(search: any, order: string[], condition: any, userFilter = false) {
    let searchCondition = condition || this.condition;
    if (userFilter) {
      const loggedInUser = this.helperSvc.getLoggedInUserInfo();
      searchCondition = searchCondition || {};
      searchCondition.AppUserId = loggedInUser ? loggedInUser.id : 0;
    }
    return this.http.post<T[]>(this.apiUrl + 'Search',
      { form: search, condition: searchCondition, orderColumns: order })
      .pipe(catchError(this.handleError));
  }

  public exportExcel(search: any, order: string[]) {
    const httpOptions = {
      responseType: 'blob' as 'json',
      headers: new HttpHeaders({ 'Content-type': 'application/json' })
    };
    return this.http.post(this.apiUrl + 'DownloadExcelFile', { form: search }, httpOptions)
      .pipe(catchError(this.handleError));
  }

  public downloadPdf(Ids: string) {
    const httpOptions = {
      responseType: 'blob' as 'json',
      headers: new HttpHeaders({ 'Content-type': 'application/json' })
    };
    return this.http.post(this.apiUrl + 'DownloadPdf', { condition: { Ids } }, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getAll(condition: any) {
    return this.http.post<T[]>(this.apiUrl + 'Get', { condition })
      .pipe(catchError(this.handleError));
  }

  get(id: string, userFilter: boolean = false) {
    let slug = '';
    let idNumber = 0;
    if (!isNaN(Number(id))) {
      idNumber = parseInt(id, 10);
    } else {
      slug = id;
    }

    return this.http.post<T>(this.apiUrl + 'GetById', { id: idNumber, slug })
      .pipe(catchError(this.handleError));
  }

  add(item: T, _userFilter = false) {
    return this.http.post(this.apiUrl + 'Add', item)
      .pipe(catchError(this.handleError));
  }

  draft(item: T, _userFilter = false) {
    return this.http.post(this.apiUrl + 'Draft', item)
      .pipe(catchError(this.handleError));
  }

  update(item: T, _userFilter = false) {
    return this.http.post(this.apiUrl + 'Update', item)
      .pipe(catchError(this.handleError));
  }

  delete(id: number, _userFilter = false) {
    return this.http.post(this.apiUrl + 'Delete', { Id: id })
      .pipe(catchError(this.handleError));
  }

  remove(id: number, _userFilter = false) {
    return this.http.post(this.apiUrl + 'Remove', { Id: id })
      .pipe(catchError(this.handleError));
  }

  fileUpload(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(this.apiUrl + 'FileUpload', formData)
      .pipe(
        map((response: any) => response?.data ?? response),
        catchError(this.handleError)
      );
  }

  fileDownload(fileInfo: any) {
    const httpOptions = {
      responseType: 'blob' as 'json',
      headers: new HttpHeaders({ 'Content-type': 'application/json' })
    };
    return this.http.post(this.apiUrl + 'Download', fileInfo, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getLookup(userFilter: boolean = false) {
    return this.getAll(userFilter);
  }

  unique(name: string, item: T, condition: any) {
    return timer(1000).pipe(
      switchMap(() =>
        this.http.post(this.apiUrl + 'CheckUnique', { columnName: name, form: item, condition })
          .pipe(catchError(this.handleError))
      )
    );
  }

  protected handleError = (error: any) => {
    const helperSvc = BaseService.helperService;
    if (error.status === 401) {
      helperSvc.clearInfo();
      helperSvc.redirectToLogin(this.router.url);
    }
    if (error.error instanceof Error) {
      return throwError(error.error.message);
    }
    return throwError(error || 'Server error');
  };
}
