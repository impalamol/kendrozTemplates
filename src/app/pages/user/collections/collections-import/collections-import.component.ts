import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Collection } from '../../../../core/model';
import { CollectionsService } from '../collections.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-collections-import',
  templateUrl: './collections-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class CollectionsImportComponent extends ImportComponent<Collection> {
  typeName = 'collection';
  constructor(
    public router: Router,
    public collectionsService: CollectionsService) {
    super(collectionsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'icon', header: 'Icon Attachment' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
			 {field: 'isShowHome', header: 'Is Display In Home Page' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

    this.currentRoute = 'collections';
  }
}
