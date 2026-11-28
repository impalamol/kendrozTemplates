import { Injectable } from '@angular/core';
import { BlogCategory } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class BlogCategoriesService extends BaseService<BlogCategory> {
    constructor() {
        super('BlogCategory');
    }
}
