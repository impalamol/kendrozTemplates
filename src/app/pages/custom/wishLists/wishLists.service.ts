import { WishListsService as service } from '../../../core/service';
import { Injectable } from '@angular/core';
import { catchError, map, switchMap } from 'rxjs/operators';
import { WishList } from '../../../core/model';

@Injectable({
  providedIn: 'root'
})

export class WishListsService extends service {
  getWatchlist(item: WishList) {
    return this.http.post<any>(this.apiUrl + 'GetWatchlist', item)
      .pipe(
        map(response => response?.data ?? []),
        catchError(this.handleError)
      );
  }

  deleteWatchlist(watchlist: any, appUserId: number=0) {
      var search = {
      id:watchlist.wishlistId
    };
    return this.http.post(this.apiUrl + 'Remove', search)
      .pipe(
        catchError(this.handleError)
      );
  }
}
