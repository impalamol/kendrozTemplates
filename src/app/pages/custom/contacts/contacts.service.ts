import { Injectable } from '@angular/core';
import { ContactsService as service } from '../../../core/service';
import { environment } from '../../../../environments/environment';

@Injectable({
    providedIn: 'root'
})

export class ContactsService extends service {

  /** The contact form: the API's anonymous Contact/Submit (a visitor needs no login). */
  addData(data: any) {
    return this.http.post(environment.apiBaseUrl + 'Contact/Submit', data);
  }


}
