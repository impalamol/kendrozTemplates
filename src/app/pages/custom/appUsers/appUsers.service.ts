import { Injectable } from '@angular/core';
import { AppUsersService as service } from '../../../core/service';
import { AppUser } from '../../../core/model';
import { map, catchError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class AppUsersService extends service {
  /** Registers a customer. Resolves to the API's status text: "success" or "User Already Exists". */
  registerUser(form: AppUser) {
    return this.http.post<any>(this.apiUrl + 'Register', form)
      .pipe(
        map(res => res?.data ?? res),
        catchError(this.handleError)
      );
  }
}
