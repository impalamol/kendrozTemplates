import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ImportData } from '../../../../core/model';
import { ImportDatasService } from '../importDatas.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-importDatas-import',
  templateUrl: './importDatas-import.component.html',  standalone:true,
    imports:[SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class ImportDatasImportComponent extends ImportComponent<ImportData> {
  typeName = 'importData';
  roleData:any;
  constructor(
    public router: Router,
    public importDatasService: ImportDatasService) {
    super(importDatasService);

    //<<columns-list>>

    this.currentRoute = 'importDatas';
    }

}

