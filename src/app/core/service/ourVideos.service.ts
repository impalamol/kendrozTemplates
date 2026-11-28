import { Injectable } from '@angular/core';
import { OurVideo } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class OurVideosService extends BaseService<OurVideo> {
    constructor() {
        super('OurVideo');
    }
}
