import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OurClient } from '../../../../core/model';
import { OurClientsService } from '../ourClients.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-ourClients-import',
  templateUrl: './ourClients-import.component.html',  standalone:true,
    imports:[SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class OurClientsImportComponent extends ImportComponent<OurClient> {
  typeName = 'ourClient';
  roleData:any;
  constructor(
    public router: Router,
    public ourClientsService: OurClientsService) {
    super(ourClientsService);

    //<<columns-list>>

    this.currentRoute = 'ourClients';
    }

}

