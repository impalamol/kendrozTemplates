import { Injectable } from '@angular/core';
import { BrandFeature } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class BrandFeaturesService extends BaseService<BrandFeature> {
    constructor() {
        super('BrandFeature');
    }
}
