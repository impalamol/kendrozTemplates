import { Component, HostListener,inject,effect,ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Home } from '../../../../core/model';
import { HomesService } from '../homes.service';
import { HomeStore } from '../homes.store';
import { HomesEditDialogComponent } from '../homes-edit/homes-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { HomesViewDialogComponent } from '../homes-view/homes-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';


@Component({
    selector: 'app-homes-list',
    standalone:true,
    imports: [SharedModule],
    templateUrl: './homes-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class HomesListComponent extends ListComponent<Home> {
    typeName = 'home';
    readonly store = inject(HomeStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public homesService: HomesService) {
        super(homesService,elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_homes_list';

        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'home', header: 'Home' }, 
			 {field: 'title', header: 'Title' }, 
			 {field: 'detail', header: 'Detail' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'homes';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? HomesViewDialogComponent : HomesEditDialogComponent;
        return HomesViewDialogComponent;
    }
    goto(url: any) {
        this.helperService.routeNavigate(url);
      }
    getDialogHeaderText(item: Home, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Home';
                break;
            case 'pop_add':
                headerText = 'Add new Home';
                break;
            case 'pop_view':
                headerText = 'View Home';
                break;
        }
        return headerText;
    }
}