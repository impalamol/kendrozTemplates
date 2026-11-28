import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Collection } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { CollectionsService } from '../collections.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CollectionStore } from '../collections.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class CollectionsBaseViewComponent extends BaseViewComponent<Collection> {
    override navigatePath = 'collections';

    override stepsData = ['collections.form_detail.fields.Step1'];
    readonly store = inject(CollectionStore);
    constructor(
        public collectionsService: CollectionsService
    ) {
        super(collectionsService);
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
    selector: 'app-collections-view',
    templateUrl: './collections-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class CollectionsViewComponent extends CollectionsBaseViewComponent implements OnInit {
    collectionForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override collectionsService: CollectionsService
    ) {
        super(collectionsService);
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
    templateUrl: './collections-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class CollectionsViewDialogComponent extends CollectionsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override collectionsService: CollectionsService
    ) {
        super(collectionsService);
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
