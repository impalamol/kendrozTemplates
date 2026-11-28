import { Injectable } from '@angular/core';
import { VendorConfiguration } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class VendorConfigurationsService extends BaseService<VendorConfiguration> {
    constructor() {
        super('VendorConfiguration');
    }
}
