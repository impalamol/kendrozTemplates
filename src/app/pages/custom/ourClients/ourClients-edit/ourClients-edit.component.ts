import { Component, OnInit,inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { OurClient } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { OurClientsService } from '../ourClients.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { OurClientStore } from '../ourClients.store';

export class OurClientsBaseEditComponent extends BaseEditComponent<OurClient> {
    override navigatePath = 'ourClients';
    override type = 'OurClient'

 override stepsData = [ 'ourClients.form_detail.fields.Step1'];
 override stepsValidateControls = ['name,image,isActive'];

listClientCategory:any[] = [];


selectedClientCategory: any =null;
    lookupService: LookupService;
    readonly store = inject(OurClientStore);
    constructor(
        public ourClientsService: OurClientsService
    ) {
        super(ourClientsService);
        this.setStore(this.store);
        this.lookupService = inject(LookupService);
        const injector = AppInjectorBase.getInjector();
    }
   createForm(id: string, isDialog: boolean = false) {
        this.editId = id;
        this.isDialog = isDialog;

        if (id) {
            this.getData(id);
            // this.bindDropDown() => Added in the Subscribe method.
        } else {
            this.item = {};
            const defaultItem = this.getDefaultModelBase();
            this.model = { ...defaultItem };
            this.bindDropDown();
        }

    }

    getDefaultModelBase() {
        const item: OurClient = {};
        //set default values here
        // item.publish = '';
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: OurClient) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: OurClient) {
        return item;
    }

    override bindDropDown() {

    }

    override setDateCalenderValues(item:any) {


        return item;
    }
}



@Component({
    selector: 'app-ourClients-edit',
    templateUrl: './ourClients-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class OurClientsEditComponent extends OurClientsBaseEditComponent implements OnInit {
    ourClientForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override ourClientsService: OurClientsService
    ) {
        super(ourClientsService);
    }

    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
   ionViewWillEnter() {

        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        console.log("idText", idText);
        if (idText) {
            id = idText;
        }

        this.createForm(id);
    }
}


@Component({
    templateUrl: './ourClients-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class OurClientsEditDialogComponent extends OurClientsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override ourClientsService: OurClientsService
    ) {
        super(ourClientsService);
    }
    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
     ionViewWillEnter() {

        const id = this.config.data.id;
        this.createForm(id, true);
    }

    override  navigateHome() {
        this.ref.close('refresh');
    }
}



