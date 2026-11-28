import { Injectable } from '@angular/core';
import { ImportData } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class ImportDatasService extends BaseService<ImportData> {
    constructor() {
        super('ImportData');
    }
}
