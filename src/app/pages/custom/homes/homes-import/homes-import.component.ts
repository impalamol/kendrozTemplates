import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Home } from '../../../../core/model';
import { HomesService } from '../homes.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-homes-import',
  templateUrl: './homes-import.component.html',  standalone:true,
    imports:[SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class HomesImportComponent extends ImportComponent<Home> {
  typeName = 'home';
  roleData:any;
  constructor(
    public router: Router,
    public homesService: HomesService) {
    super(homesService);

    //<<columns-list>>

    this.currentRoute = 'homes';
    }

}

