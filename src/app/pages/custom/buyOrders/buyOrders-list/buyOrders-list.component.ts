import { PageBreadcrumbComponent } from '../../../../components/page-breadcrumb/page-breadcrumb.component';
import { Component, inject, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { BuyOrder } from '../../../../core/model';
import { BuyOrdersService } from '../buyOrders.service';
import { BuyOrderStore } from '../buyOrders.store';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { LoginStore } from '../../../../components/auth-system/login.store';
import { formatOrderStatus, orderStatusClass } from '../orderStatus';
import { VariantStore } from '../../../../variant.store';

@Component({
    selector: 'app-buyOrders-list',
    standalone: true,
    imports: [SharedModule, PageBreadcrumbComponent],
    templateUrl: './buyOrders-list.component.html',
    providers: [DialogService, ConfirmationService]
})

export class BuyOrdersListComponent extends ListComponent<BuyOrder> {
    typeName = 'buyOrder';
    readonly store = inject(BuyOrderStore);
    readonly loginStore = inject(LoginStore);
    /** account.account: the My Orders layout (1 cards, 2 timeline, 3 table rows, 4 compact tiles). */
    readonly variantStore = inject(VariantStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public buyOrdersService: BuyOrdersService) {
        super(buyOrdersService, elementRef);

        if (this.loginStore.loginInfo.isUserLoggedIn()) {
            const search = { "AppUserId": this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id };
            this.store.clearList();
            this.store.setListSearch(search);
            this.store.loadList({});
        }

        this.setStore(this.store);
        this.searchKey = this.router.url + '_buyOrders_list';

        this.cols = [
            { field: 'id', header: 'Id' },
            { field: 'orderId', header: 'Order Id' },
            { field: 'orderStatus', header: 'Order Status' },
            { field: 'orderStatusLabel', header: 'Order Status' },
            { field: 'orderTotalAmt', header: 'Order Total Amt' },
            { field: 'paymentMethod', header: 'Payment Method' },
            { field: 'paymentMethodLabel', header: 'Payment Method' },
            { field: 'paymentStatus', header: 'Payment Status' },
            { field: 'paymentStatusLabel', header: 'Payment Status' },
            { field: 'createDate', header: 'Order Date' },
        ];

        this.currentRoute = 'buyOrders';
    }

    get breadcrumbLinks() {
        return [{ label: this.translate.instant('buyOrder.breadcrumbLabel') }];
    }

    getComponentForDialog(type: string) { return null; }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: BuyOrder, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit BuyOrder';
                break;
            case 'pop_add':
                headerText = 'Add new BuyOrder';
                break;
            case 'pop_view':
                headerText = 'View BuyOrder';
                break;
        }
        return headerText;
    }

    statusClass = orderStatusClass;
    statusText = formatOrderStatus;
}
