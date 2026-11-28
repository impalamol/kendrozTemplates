import { Component, inject, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Blog } from '../../../../core/model';
import { BlogsService } from '../blogs.service';
import { BlogStore } from '../blogs.store';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { BlogsViewDialogComponent } from '../blogs-view/blogs-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { VariantStore } from '../../../../variant.store';

@Component({
  selector: 'app-blogs-list',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './blogs-list.component.html',
  providers: [DialogService, ConfirmationService]
})
export class BlogsListComponent extends ListComponent<Blog> {
  typeName = 'blog';
  readonly store = inject(BlogStore);
  readonly variantStore = inject(VariantStore);

  readonly blogPageData = {
    breadcrumbs: [
      { label: 'blog.breadcrumbHome', link: '/home' },
      { label: 'blog.breadcrumbBlog' },
    ],
    title: 'blog.pageTitle',
  };

  /** Every category name in the loaded posts, in first-seen order, blanks dropped. */
  get blogCategories(): string[] {
    return [...new Set((this.filteredRows || [])
      .map((post: any) => post.blogCategoryName)
      .filter((name: string | null | undefined) => !!name))];
  }

  /** Category chip clicked (variant 3): null shows every post, same chip again clears it. */
  selectedCategory: string | null = null;

  toggleCategory(cat: string): void {
    this.selectedCategory = this.selectedCategory === cat ? null : cat;
  }

  /** filteredRows, narrowed to the selected category chip (all of them when none is selected). */
  get displayedRows(): any[] {
    const rows = this.filteredRows || [];
    return this.selectedCategory ? rows.filter((post: any) => post.blogCategoryName === this.selectedCategory) : rows;
  }

  constructor(
    public router: Router,
    public override elementRef: ElementRef,
    public blogsService: BlogsService) {
    super(blogsService, elementRef);
    this.setStore(this.store);

    this.searchKey = this.router.url + '_blogs_list';

    this.cols = [
      { field: 'id', header: 'Id' },
      { field: 'name', header: 'Title' },
      { field: 'slug', header: 'Slug' },
      { field: 'image', header: 'Image' },
      { field: 'blogDate', header: 'BlogDate' },
      { field: 'isActive', header: 'Is Active' },
      { field: 'shortDescription', header: 'Short Description' },
      { field: 'longDescription', header: 'Long Description' },
      { field: 'blogCategoryId', header: 'Blog Category' },
      { field: 'blogCategoryName', header: 'Blog Category' },
      { field: 'tags', header: 'Tags' },
      { field: 'createDate', header: 'Create Date' },
      { field: 'updateDate', header: 'Update Date' },
      { field: 'deleteDate', header: 'Delete Date' },
      { field: 'createById', header: 'Create By Id' },
      { field: 'updateById', header: 'Update By Id' },
      { field: 'deleteById', header: 'Delete By Id' },
      { field: 'isDelete', header: 'Is Delete' },
    ];

    this.currentRoute = 'blogs';
  }

  getComponentForDialog(type: string) {
    return BlogsViewDialogComponent;
  }

  goto(url: any) {
    this.helperService.routeNavigate(url);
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
