import { Injectable } from '@angular/core';
import { About } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class AboutsService extends BaseService<About> {
    constructor() {
        super('About');
    }
}
