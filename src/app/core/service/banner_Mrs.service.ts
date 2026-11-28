import { Injectable } from '@angular/core';
import { Banner_Mr } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class Banner_MrsService extends BaseService<Banner_Mr> {
    constructor() {
        super('Banner_Mr');
    }
}
