import { Injectable } from '@angular/core';
import { Category } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class CategoriesService extends BaseService<Category> {
    constructor() {
        super('Category');
    }
}
