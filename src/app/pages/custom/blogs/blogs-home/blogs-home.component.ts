import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Blog } from '../../../../core/model';
import { BlogsService } from '../blogs.service';
import { BlogsEditDialogComponent } from '../blogs-edit/blogs-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { BlogsViewDialogComponent } from '../blogs-view/blogs-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { BlogStore } from '../blogs.store';
@Component({
    selector: 'app-blogs-home',
    templateUrl: './blogs-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class BlogsHomeComponent extends HomeComponent<Blog> {
    typeName = 'blog';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(BlogStore);
    blogsService = inject(BlogsService);
    override elementRef = inject(ElementRef);
    blogsData: Blog[] = [];

    constructor() {
        super(inject(BlogsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.blogsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'blogs';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? BlogsViewDialogComponent : BlogsEditDialogComponent;
    }

    getDialogHeaderText(item: Blog, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Blog';
                break;
            case 'pop_add':
                headerText = 'Add new Blog';
                break;
            case 'pop_view':
                headerText = 'View Blog';
                break;
        }
        return headerText;
    }

}
