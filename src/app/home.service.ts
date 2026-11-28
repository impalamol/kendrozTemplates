import { Injectable } from '@angular/core';
import { HomesService as service } from './core/service';

@Injectable({
  providedIn: 'root'
})

export class HomesService extends service {
  getUserSidebarCount() {
    const form = { 'id': 0, 'value': 0 };
    return this.http.post(this.apiUrl + 'GetDashboardData', form);
  }

  getWatchlist() {
    const form = {};
    return this.http.post(this.apiUrl + 'GetWatchlist', form);
  }
}
