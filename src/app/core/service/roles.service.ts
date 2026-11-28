import { Injectable } from '@angular/core';
import { Role } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class RolesService extends BaseService<Role> {
    constructor() {
        super('Role');
    }
}
