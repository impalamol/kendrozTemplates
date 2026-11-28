import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Gallery } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { GalleriesService } from '../galleries.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { GalleryStore } from '../galleries.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class GalleriesBaseViewComponent extends BaseViewComponent<Gallery> {
    override navigatePath = 'galleries';

    override stepsData = ['galleries.form_detail.fields.Step1'];
    readonly store = inject(GalleryStore);
    constructor(
        public galleriesService: GalleriesService
    ) {
        super(galleriesService);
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
    selector: 'app-galleries-view',
    templateUrl: './galleries-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class GalleriesViewComponent extends GalleriesBaseViewComponent implements OnInit {
    galleryForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override galleriesService: GalleriesService
    ) {
        super(galleriesService);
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
    templateUrl: './galleries-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class GalleriesViewDialogComponent extends GalleriesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override galleriesService: GalleriesService
    ) {
        super(galleriesService);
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
