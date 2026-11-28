import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AppUser } from '../../../../core/model';
import { AppUsersService } from '../appUsers.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-appUsers-import',
  templateUrl: './appUsers-import.component.html',  standalone:true,
    imports:[SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class AppUsersImportComponent extends ImportComponent<AppUser> {
  typeName = 'appUser';
  roleData:any;
  constructor(
    public router: Router,
    public appUsersService: AppUsersService) {
    super(appUsersService);

    //<<columns-list>>

    this.currentRoute = 'appUsers';
    }

}

