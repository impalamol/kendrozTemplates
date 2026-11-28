import { Injectable } from '@angular/core';
import { FeatureBenefit } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class FeatureBenefitsService extends BaseService<FeatureBenefit> {
    constructor() {
        super('FeatureBenefit');
    }
}
