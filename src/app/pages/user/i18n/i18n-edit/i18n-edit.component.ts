import { Component, OnInit,inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { I18n } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { I18nService } from '../i18n.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { I18nStore } from '../i18n.store';

export class I18nBaseEditComponent extends BaseEditComponent<I18n> {
    override navigatePath = 'i18n';
    override type = 'I18n'
    //<<app-step-variables>>
    //<<app-list-variables>>
    //<<app-selectlist-variables>>
    lookupService: LookupService;
    readonly store = inject(I18nStore);
    constructor(
        public i18nService: I18nService
    ) {
        super(i18nService);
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
        const item: I18n = {};
        //set default values here
        // item.publish = '';
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: I18n) {
        return itemValue;
    }

    preNext(): void {
        
    }

    getDefaultModel(item: I18n) {
        return item;
    }

    override bindDropDown() {
        //<<app-lookup-subscribe>>
    }

    override setDateCalenderValues(item:any) {
        //<<app-calendar-set-value>>
        return item;
    }
}

@Component({
    selector: 'app-i18n-edit',
    templateUrl: './i18n-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class I18nEditComponent extends I18nBaseEditComponent implements OnInit {
    i18nForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override i18nService: I18nService
    ) {
        super(i18nService);
    }

    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
   ionViewWillEnter() {

        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        if (idText) {
            id = idText;
        }

        this.createForm(id);
    }
}

@Component({
    templateUrl: './i18n-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class I18nEditDialogComponent extends I18nBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override i18nService: I18nService
    ) {
        super(i18nService);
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

