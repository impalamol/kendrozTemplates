import { Injectable } from '@angular/core';
import { PrivacyPolicy } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class PrivacyPoliciesService extends BaseService<PrivacyPolicy> {
    constructor() {
        super('PrivacyPolicy');
    }
}
