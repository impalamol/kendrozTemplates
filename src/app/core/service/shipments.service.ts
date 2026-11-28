import { Injectable } from '@angular/core';
import { Shipment } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class ShipmentsService extends BaseService<Shipment> {
    constructor() {
        super('Shipment');
    }
}
