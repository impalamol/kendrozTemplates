import { Injectable } from '@angular/core';
import { ForgetPassword } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class ForgetPasswordsService extends BaseService<ForgetPassword> {
    constructor() {
        super('ForgetPassword');
    }
}
