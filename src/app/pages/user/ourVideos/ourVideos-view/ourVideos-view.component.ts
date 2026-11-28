import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { OurVideo } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { OurVideosService } from '../ourVideos.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { OurVideoStore } from '../ourVideos.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class OurVideosBaseViewComponent extends BaseViewComponent<OurVideo> {
    override navigatePath = 'ourVideos';

    override stepsData = ['ourVideos.form_detail.fields.Step1'];
    readonly store = inject(OurVideoStore);
    constructor(
        public ourVideosService: OurVideosService
    ) {
        super(ourVideosService);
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
    selector: 'app-ourVideos-view',
    templateUrl: './ourVideos-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class OurVideosViewComponent extends OurVideosBaseViewComponent implements OnInit {
    ourVideoForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override ourVideosService: OurVideosService
    ) {
        super(ourVideosService);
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
    templateUrl: './ourVideos-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class OurVideosViewDialogComponent extends OurVideosBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override ourVideosService: OurVideosService
    ) {
        super(ourVideosService);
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
