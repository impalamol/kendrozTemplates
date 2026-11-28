import { Component, OnInit,inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Contact } from '../../../../core/model';
import { ActivatedRoute, Router } from '@angular/router';
import { ContactsService } from '../contacts.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { ContactStore } from '../contacts.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class ContactsBaseViewComponent extends BaseViewComponent<Contact> {
    override navigatePath = 'contacts';
    
 override stepsData = [ 'contacts.form_detail.fields.Step1'];
    readonly store = inject(ContactStore);
    constructor(
        public contactsService: ContactsService
    ) {
        super(contactsService);
        this.setStore(this.store);

    }
    createForm(id: string, isDialog: boolean = false) {
        this.viewId = id;
        this.isDialog = isDialog;

        if (id) {
            this.getData(id);
        }


    }

    override edit() {
        BaseService.helperService.routeNavigate(this.navigatePath + '/edit/' + this.item.id);
    }
}



@Component({
    selector: 'app-contacts-view',
    templateUrl: './contacts-view.component.html',    providers: [ConfirmationService],
    standalone:true,
    imports:[SharedModule]
})
export class ContactsViewComponent extends ContactsBaseViewComponent implements OnInit {
    contactForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override contactsService: ContactsService
    ) {
        super(contactsService);
    }

    ngOnInit() {
    let id = '';
    const idText = this.route.snapshot.paramMap.get('id')!;
    console.log("idText", idText);
    if (idText) {
      id = idText;
    }
    this.createForm(id);
    this.bindSteps();
  }
}


@Component({
    templateUrl: './contacts-view.component.html',
    standalone:true,
    imports:[SharedModule]
})
export class ContactsViewDialogComponent extends ContactsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override contactsService: ContactsService
    ) {
        super(contactsService);
    }

   ngOnInit() {

    const id = this.config.data.id;
    this.createForm(id, true);
    this.bindSteps();
  }

    override navigateHome() {
        this.ref.close('refresh');
    }
}



