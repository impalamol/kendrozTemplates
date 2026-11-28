import { Injectable } from '@angular/core';
import { PushNotificationMessage } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class PushNotificationMessagesService extends BaseService<PushNotificationMessage> {
    constructor() {
        super('PushNotificationMessage');
    }
}
