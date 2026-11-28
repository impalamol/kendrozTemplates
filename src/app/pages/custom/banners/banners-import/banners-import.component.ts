import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Banner } from '../../../../core/model';
import { BannersService } from '../banners.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-banners-import',
  templateUrl: './banners-import.component.html',  standalone:true,
    imports:[SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class BannersImportComponent extends ImportComponent<Banner> {
  typeName = 'banner';
  roleData:any;
  constructor(
    public router: Router,
    public bannersService: BannersService) {
    super(bannersService);

    //<<columns-list>>

    this.currentRoute = 'banners';
    }

}

