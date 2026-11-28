import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { I18n } from '../../../../core/model';
import { I18nService } from '../i18n.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-i18n-import',
  templateUrl: './i18n-import.component.html',  standalone:true,
    imports:[SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class I18nImportComponent extends ImportComponent<I18n> {
  typeName = 'i18n';
  roleData:any;
  constructor(
    public router: Router,
    public i18nService: I18nService) {
    super(i18nService);

    //<<columns-list>>

    this.currentRoute = 'i18n';
    }

}

