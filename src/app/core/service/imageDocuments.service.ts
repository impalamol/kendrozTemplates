import { Injectable } from '@angular/core';
import { ImageDocument } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class ImageDocumentsService extends BaseService<ImageDocument> {
    constructor() {
        super('ImageDocument');
    }
}
