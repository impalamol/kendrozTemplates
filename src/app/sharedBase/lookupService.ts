import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AsyncValidatorFn, AbstractControl } from '@angular/forms';
import { BaseService } from './baseService';

@Injectable({
  providedIn: 'root'
})
export abstract class LookupServiceBase {

  constructor() { }

  getData(type: string, _userFilter = false): Observable<any[]> {
    const service = this.getService(type);
    // The API returns a wrapped envelope { data: [...] } — unwrap it the same
    // way withPageList and withPageItem do: `response?.data ?? response`.
    return service
      ? (service.getAll() as Observable<any>).pipe(
          map((response: any) => (response?.data ?? response) as any[])
        )
      : of([]);
  }

  getDataEnum(type: string): Observable<any[]> {
    if (BaseService.helperService.enumDataList.length) {
      return of(BaseService.helperService.enumDataList.filter(item => item.section === type));
    }
    const service = this.getService('EnumDetail');
    if (service) {
      return (service.getAll() as Observable<any[]>).pipe(
        map(a => a.filter((b: any) => b['section'] === type))
      );
    }
    return of([]);
  }

  getRolData(_type: string): Observable<any[]> {
    const service = this.getService('AppUser');
    return service ? (service.getRolData() as Observable<any[]>) : of([]);
  }

  getLabelEnum(type: string, value: string): Observable<any[]> {
    if (BaseService.helperService.enumDataList.length) {
      return of(BaseService.helperService.enumDataList.filter(
        item => item.section === type && item.value === value
      ));
    }
    const service = this.getService('EnumDetail');
    if (service) {
      return (service.getAll() as Observable<any[]>).pipe(
        map(a => a.filter((b: any) => b['section'] === type && b['value'] === value))
      );
    }
    return of([]);
  }

  searchData(type: string, search: any): Observable<any[]> {
    const service = this.getService(type);
    return service ? (service.searchData(search) as Observable<any[]>) : of([]);
  }

  getService(_type: string): any {
    return null;
  }

  uniqueNameValidator(type: string, column: string, id: any): AsyncValidatorFn {
    const service = this.getService(type);
    return (control: AbstractControl): Observable<{ [key: string]: any } | null> => {
      const parent: any = control['parent'];

      if (!control.touched && !control.dirty) {
        return of(null);
      }

      if (control.value) {
        const condition: any = { Id: id };
        const columnName = column.charAt(0).toUpperCase() + column.slice(1);
        condition[columnName] = control.value;
        const newItem = { ...parent.value, id };
        return service.unique(columnName, newItem, condition).pipe(
          map((isUnique: any) => isUnique ? { uniqueNameExists: true } : null)
        );
      }
      return of(null);
    };
  }
}
