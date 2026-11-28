import { Injectable } from '@angular/core';
import { Collection } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class CollectionsService extends BaseService<Collection> {
    constructor() {
        super('Collection');
    }
}
