import { Injectable } from '@angular/core';
import { Brand } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class BrandsService extends BaseService<Brand> {
    constructor() {
        super('Brand');
    }
}
