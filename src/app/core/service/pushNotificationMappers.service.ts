import { Injectable } from '@angular/core';
import { PushNotificationMapper } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class PushNotificationMappersService extends BaseService<PushNotificationMapper> {
    constructor() {
        super('PushNotificationMapper');
    }
}
