import { Injectable } from '@angular/core';
import { CommonDataDefault } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class CommonDataDefaultsService extends BaseService<CommonDataDefault> {
    constructor() {
        super('CommonDataDefault');
    }
}
