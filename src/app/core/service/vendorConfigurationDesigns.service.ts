import { Injectable } from '@angular/core';
import { VendorConfigurationDesign } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class VendorConfigurationDesignsService extends BaseService<VendorConfigurationDesign> {
    constructor() {
        super('VendorConfigurationDesign');
    }
}
