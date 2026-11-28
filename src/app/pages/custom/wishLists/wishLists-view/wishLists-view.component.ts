import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { WishList } from '../../../../core/model';
import { ActivatedRoute, Router } from '@angular/router';
import { WishListsService } from '../wishLists.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { WishListStore } from '../wishLists.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class WishListsBaseViewComponent extends BaseViewComponent<WishList> {
    override navigatePath = 'wishLists';

    override stepsData = ['wishLists.form_detail.fields.Step1'];
    readonly store = inject(WishListStore);
    constructor(
        public wishListsService: WishListsService
    ) {
        super(wishListsService);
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
    selector: 'app-wishLists-view',
    templateUrl: './wishLists-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class WishListsViewComponent extends WishListsBaseViewComponent implements OnInit {
    wishListForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override wishListsService: WishListsService
    ) {
        super(wishListsService);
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
    templateUrl: './wishLists-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class WishListsViewDialogComponent extends WishListsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override wishListsService: WishListsService
    ) {
        super(wishListsService);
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



