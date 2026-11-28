import { Injectable } from '@angular/core';
import { ContentHtmlDefault } from '../model';
import { BaseService } from '../../sharedBase/baseService';

@Injectable({
    providedIn: 'root'
})

export class ContentHtmlDefaultsService extends BaseService<ContentHtmlDefault> {
    constructor() {
        super('ContentHtmlDefault');
    }
}
