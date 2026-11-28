import { Injectable } from '@angular/core';
import { Notification } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class NotificationsService extends BaseService<Notification> {
    constructor() {
        super('Notification');
    }
}
