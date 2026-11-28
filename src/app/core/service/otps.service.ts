import { Injectable } from '@angular/core';
import { Otp } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class OtpsService extends BaseService<Otp> {
    constructor() {
        super('Otp');
    }
}
