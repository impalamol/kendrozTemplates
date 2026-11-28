import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ClientCategory } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ClientCategoriesService } from '../clientCategories.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { ClientCategoryStore } from '../clientCategories.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class ClientCategoriesBaseViewComponent extends BaseViewComponent<ClientCategory> {
    override navigatePath = 'clientCategories';

    override stepsData = ['clientCategories.form_detail.fields.Step1'];
    readonly store = inject(ClientCategoryStore);
    constructor(
        public clientCategoriesService: ClientCategoriesService
    ) {
        super(clientCategoriesService);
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
    selector: 'app-clientCategories-view',
    templateUrl: './clientCategories-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ClientCategoriesViewComponent extends ClientCategoriesBaseViewComponent implements OnInit {
    clientCategoryForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override clientCategoriesService: ClientCategoriesService
    ) {
        super(clientCategoriesService);
    }

    ngOnInit() {
        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        if (idText) {
            id = idText;
        }
        this.createForm(id);
        this.bindSteps();
    }
}


@Component({
    templateUrl: './clientCategories-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ClientCategoriesViewDialogComponent extends ClientCategoriesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override clientCategoriesService: ClientCategoriesService
    ) {
        super(clientCategoriesService);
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
