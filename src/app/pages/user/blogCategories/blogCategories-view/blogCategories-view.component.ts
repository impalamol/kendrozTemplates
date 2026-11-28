import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BlogCategory } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BlogCategoriesService } from '../blogCategories.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { BlogCategoryStore } from '../blogCategories.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class BlogCategoriesBaseViewComponent extends BaseViewComponent<BlogCategory> {
    override navigatePath = 'blogCategories';

    override stepsData = ['blogCategories.form_detail.fields.Step1'];
    readonly store = inject(BlogCategoryStore);
    constructor(
        public blogCategoriesService: BlogCategoriesService
    ) {
        super(blogCategoriesService);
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
    selector: 'app-blogCategories-view',
    templateUrl: './blogCategories-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class BlogCategoriesViewComponent extends BlogCategoriesBaseViewComponent implements OnInit {
    blogCategoryForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override blogCategoriesService: BlogCategoriesService
    ) {
        super(blogCategoriesService);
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
    templateUrl: './blogCategories-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class BlogCategoriesViewDialogComponent extends BlogCategoriesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override blogCategoriesService: BlogCategoriesService
    ) {
        super(blogCategoriesService);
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
