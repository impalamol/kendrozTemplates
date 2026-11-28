import { Injectable } from '@angular/core';
import { Seo } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class SeosService extends BaseService<Seo> {
    constructor() {
        super('Seo');
    }
}
