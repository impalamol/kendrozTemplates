import { Injectable } from '@angular/core';
import { ClientCategory } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class ClientCategoriesService extends BaseService<ClientCategory> {
    constructor() {
        super('ClientCategory');
    }
}
