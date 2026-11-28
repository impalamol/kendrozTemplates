import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ImageDocument } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ImageDocumentsService } from '../imageDocuments.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { ImageDocumentStore } from '../imageDocuments.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class ImageDocumentsBaseViewComponent extends BaseViewComponent<ImageDocument> {
    override navigatePath = 'imageDocuments';

    override stepsData = ['imageDocuments.form_detail.fields.Step1'];
    readonly store = inject(ImageDocumentStore);
    constructor(
        public imageDocumentsService: ImageDocumentsService
    ) {
        super(imageDocumentsService);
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
    selector: 'app-imageDocuments-view',
    templateUrl: './imageDocuments-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ImageDocumentsViewComponent extends ImageDocumentsBaseViewComponent implements OnInit {
    imageDocumentForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override imageDocumentsService: ImageDocumentsService
    ) {
        super(imageDocumentsService);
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
    templateUrl: './imageDocuments-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ImageDocumentsViewDialogComponent extends ImageDocumentsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override imageDocumentsService: ImageDocumentsService
    ) {
        super(imageDocumentsService);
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
