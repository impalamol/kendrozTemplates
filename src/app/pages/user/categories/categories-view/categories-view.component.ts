import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Category } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { CategoriesService } from '../categories.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CategoryStore } from '../categories.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class CategoriesBaseViewComponent extends BaseViewComponent<Category> {
    override navigatePath = 'categories';

    override stepsData = ['categories.form_detail.fields.Step1'];
    readonly store = inject(CategoryStore);
    constructor(
        public categoriesService: CategoriesService
    ) {
        super(categoriesService);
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
    selector: 'app-categories-view',
    templateUrl: './categories-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class CategoriesViewComponent extends CategoriesBaseViewComponent implements OnInit {
    categoryForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override categoriesService: CategoriesService
    ) {
        super(categoriesService);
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
    templateUrl: './categories-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class CategoriesViewDialogComponent extends CategoriesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override categoriesService: CategoriesService
    ) {
        super(categoriesService);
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
