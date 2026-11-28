import { Component, OnInit,inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Banner } from '../../../../core/model';
import { ActivatedRoute, Router } from '@angular/router';
import { BannersService } from '../banners.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { BannerStore } from '../banners.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class BannersBaseViewComponent extends BaseViewComponent<Banner> {
    override navigatePath = 'banners';
    
 override stepsData = [ 'banners.form_detail.fields.Step1'];
    readonly store = inject(BannerStore);
    constructor(
        public bannersService: BannersService
    ) {
        super(bannersService);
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
    selector: 'app-banners-view',
    templateUrl: './banners-view.component.html',    providers: [ConfirmationService],
    standalone:true,
    imports:[SharedModule]
})
export class BannersViewComponent extends BannersBaseViewComponent implements OnInit {
    bannerForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override bannersService: BannersService
    ) {
        super(bannersService);
    }

    ngOnInit() {
    let id = '';
    const idText = this.route.snapshot.paramMap.get('id')!;
    console.log("idText", idText);
    if (idText) {
      id = idText;
    }
    this.createForm(id);
    this.bindSteps();
  }
}


@Component({
    templateUrl: './banners-view.component.html',
    standalone:true,
    imports:[SharedModule]
})
export class BannersViewDialogComponent extends BannersBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override bannersService: BannersService
    ) {
        super(bannersService);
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



