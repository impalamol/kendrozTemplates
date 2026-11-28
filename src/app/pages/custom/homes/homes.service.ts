import { Injectable } from '@angular/core';
import { HomesService as service } from '../../../core/service';
import { map, catchError } from 'rxjs';

@Injectable({
    providedIn: 'root'
})

export class HomesService extends service {

  // Global search method for products, industries, and blogs
  globalSearch(searchText: string) {
    const payload = { id: 0, searchText: searchText };
    return this.http.post<any>(this.apiUrl + 'GlobalSearch', payload)
      .pipe(
        map(data => data),
        catchError(this.handleError)
      );
  }

}
