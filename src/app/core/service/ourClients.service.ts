import { Injectable } from '@angular/core';
import { OurClient } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class OurClientsService extends BaseService<OurClient> {
    constructor() {
        super('OurClient');
    }
}
