import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Contact } from '../../../../core/model';
import { ContactsService } from '../contacts.service';
import { ContactStore } from '../contacts.store';
import { ContactsEditDialogComponent } from '../contacts-edit/contacts-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ContactsViewDialogComponent } from '../contacts-view/contacts-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-contacts-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './contacts-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class ContactsListComponent extends ListComponent<Contact> {
    typeName = 'contact';
    readonly store = inject(ContactStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public contactsService: ContactsService) {
        super(contactsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_contacts_list';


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

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? ContactsViewDialogComponent : ContactsEditDialogComponent;
        return ContactsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Contact, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Contact';
                break;
            case 'pop_add':
                headerText = 'Add new Contact';
                break;
            case 'pop_view':
                headerText = 'View Contact';
                break;
        }
        return headerText;
    }
}
