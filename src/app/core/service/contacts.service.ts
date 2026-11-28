import { Injectable } from '@angular/core';
import { Contact } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class ContactsService extends BaseService<Contact> {
    constructor() {
        super('Contact');
    }
}
