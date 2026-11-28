import { Injectable } from '@angular/core';
import { ContentHtml } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class ContentHtmlsService extends BaseService<ContentHtml> {
    constructor() {
        super('ContentHtml');
    }
}
