import { Injectable } from '@angular/core';
import { Banner_Hi } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class Banner_HisService extends BaseService<Banner_Hi> {
    constructor() {
        super('Banner_Hi');
    }
}
