import { Injectable } from '@angular/core';
import { I18n } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class I18nService extends BaseService<I18n> {
    constructor() {
        super('I18n');
    }
}
