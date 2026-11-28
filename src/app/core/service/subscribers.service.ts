import { Injectable } from '@angular/core';
import { Subscriber } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class SubscribersService extends BaseService<Subscriber> {
    constructor() {
        super('Subscriber');
    }
}
