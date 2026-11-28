import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Contact } from '../../../../core/model';
import { ContactsService } from '../contacts.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-contacts-import',
  templateUrl: './contacts-import.component.html',  standalone:true,
    imports:[SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class ContactsImportComponent extends ImportComponent<Contact> {
  typeName = 'contact';
  roleData:any;
  constructor(
    public router: Router,
    public contactsService: ContactsService) {
    super(contactsService);

    //<<columns-list>>

    this.currentRoute = 'contacts';
    }

}

