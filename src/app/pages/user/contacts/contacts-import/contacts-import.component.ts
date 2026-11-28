import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Contact } from '../../../../core/model';
import { ContactsService } from '../contacts.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-contacts-import',
  templateUrl: './contacts-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class ContactsImportComponent extends ImportComponent<Contact> {
  typeName = 'contact';
  constructor(
    public router: Router,
    public contactsService: ContactsService) {
    super(contactsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'email', header: 'Email' }, 
			 {field: 'message', header: 'Message' }, 
			 {field: 'mobile', header: 'Mobile' }, 
			 {field: 'state', header: 'State' }, 
			 {field: 'city', header: 'City' }, 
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

    this.currentRoute = 'contacts';
  }
}
