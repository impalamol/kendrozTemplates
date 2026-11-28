import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Contact } from '../../../../core/model';
import { ContactsService } from '../contacts.service';
import { ContactsEditDialogComponent } from '../contacts-edit/contacts-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { ContactsViewDialogComponent } from '../contacts-view/contacts-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ContactStore } from '../contacts.store';
@Component({
    selector: 'app-contacts-home',
    templateUrl: './contacts-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class ContactsHomeComponent extends HomeComponent<Contact> {
    typeName = 'contact';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(ContactStore);
    contactsService = inject(ContactsService);
    override elementRef = inject(ElementRef);
    contactsData: Contact[] = [];

    constructor() {
        super(inject(ContactsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.contactsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'contacts';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? ContactsViewDialogComponent : ContactsEditDialogComponent;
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
