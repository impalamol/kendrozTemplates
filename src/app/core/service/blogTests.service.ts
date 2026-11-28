import { Injectable } from '@angular/core';
import { BlogTest } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class BlogTestsService extends BaseService<BlogTest> {
    constructor() {
        super('BlogTest');
    }
}
