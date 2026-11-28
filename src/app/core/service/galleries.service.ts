import { Injectable } from '@angular/core';
import { Gallery } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class GalleriesService extends BaseService<Gallery> {
    constructor() {
        super('Gallery');
    }
}
