import { Component, OnInit,inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Home } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { HomesService } from '../homes.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { HomeStore } from '../homes.store';

export class HomesBaseEditComponent extends BaseEditComponent<Home> {
    override navigatePath = 'homes';
    override type = 'Home'
    
 override stepsData = [ 'homes.form_detail.fields.Step1'];
 override stepsValidateControls = ['name,home,title,detail,description'];
    

    

    lookupService: LookupService;
    readonly store = inject(HomeStore);
    constructor(
        public homesService: HomesService
    ) {
        super(homesService);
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
        const item: Home = {};
        //set default values here
        // item.publish = '';
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Home) {
        return itemValue;
    }

    preNext(): void {
        
    }

    getDefaultModel(item: Home) {
        return item;
    }

    override bindDropDown() {
        

    }

    override setDateCalenderValues(item:any) {
        

        return item;
    }
}



@Component({
    selector: 'app-homes-edit',
    templateUrl: './homes-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class HomesEditComponent extends HomesBaseEditComponent implements OnInit {
    homeForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override homesService: HomesService
    ) {
        super(homesService);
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
    templateUrl: './homes-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class HomesEditDialogComponent extends HomesBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override homesService: HomesService
    ) {
        super(homesService);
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



