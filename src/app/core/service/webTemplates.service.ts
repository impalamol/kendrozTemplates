import { Injectable } from '@angular/core';
import { WebTemplate } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class WebTemplatesService extends BaseService<WebTemplate> {
    constructor() {
        super('WebTemplate');
    }
}
