import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BlogTest } from '../../../../core/model';
import { BlogTestsService } from '../blogTests.service';
import { BlogTestsEditDialogComponent } from '../blogTests-edit/blogTests-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { BlogTestsViewDialogComponent } from '../blogTests-view/blogTests-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { BlogTestStore } from '../blogTests.store';
@Component({
    selector: 'app-blogTests-home',
    templateUrl: './blogTests-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class BlogTestsHomeComponent extends HomeComponent<BlogTest> {
    typeName = 'blogTest';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(BlogTestStore);
    blogTestsService = inject(BlogTestsService);
    override elementRef = inject(ElementRef);
    blogTestsData: BlogTest[] = [];

    constructor() {
        super(inject(BlogTestsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.blogTestsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'blogTests';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? BlogTestsViewDialogComponent : BlogTestsEditDialogComponent;
    }

    getDialogHeaderText(item: BlogTest, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit BlogTest';
                break;
            case 'pop_add':
                headerText = 'Add new BlogTest';
                break;
            case 'pop_view':
                headerText = 'View BlogTest';
                break;
        }
        return headerText;
    }

}
