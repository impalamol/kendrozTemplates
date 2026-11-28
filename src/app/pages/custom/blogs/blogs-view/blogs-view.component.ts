import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Blog } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BlogsService } from '../blogs.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { BlogStore } from '../blogs.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
import { VariantStore } from '../../../../variant.store';

export class BlogsBaseViewComponent extends BaseViewComponent<Blog> {
  override navigatePath = 'blogs';

  override stepsData = ['blogs.form_detail.fields.Step1'];
  readonly store = inject(BlogStore);
  readonly variantStore = inject(VariantStore);
  private readonly translate = inject(TranslateService);

  get breadcrumbs(): { label: string; link?: string }[] {
    const crumbs: { label: string; link?: string }[] = [
      { label: this.translate.instant('blog.breadcrumbHome'), link: '/home' },
      { label: this.translate.instant('blog.breadcrumbBlog'), link: '/blogs' },
    ];
    if (this.item?.name) crumbs.push({ label: this.item.name });
    return crumbs;
  }

  /** The post's body, one paragraph per line (longDescription is plain text, not HTML). */
  get contentParagraphs(): string[] {
    return (this.item?.longDescription || '')
      .split(/\r?\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  /** Other published posts, for "Recent Posts" / "Related Posts". */
  get recentPosts(): Blog[] {
    return (this.store.list.entities() || [])
      .filter((post: Blog) => post.id !== this.item?.id)
      .slice(0, 3);
  }

  /**
   * The post after this one in the list, wrapping to the first when this is the last - so
   * "Next Article" actually cycles through every post instead of ping-ponging between two
   * (recentPosts[0] would always be "the first other post", which flips back to this one
   * as soon as you land on it).
   */
  get nextPost(): Blog | null {
    const posts = this.store.list.entities() || [];
    const currentIndex = posts.findIndex((post: Blog) => post.id === this.item?.id);
    if (currentIndex === -1 || posts.length < 2) return null;
    return posts[(currentIndex + 1) % posts.length];
  }

  get tagList(): string[] {
    return (this.item?.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
  }

  constructor(
    public blogsService: BlogsService
  ) {
    super(blogsService);
    this.setStore(this.store);
    this.store.loadList({});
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
  selector: 'app-blogs-view',
  templateUrl: './blogs-view.component.html',
  providers: [ConfirmationService],
  standalone: true,
  imports: [SharedModule]
})
export class BlogsViewComponent extends BlogsBaseViewComponent implements OnInit {
  blogForm: FormGroup | undefined;
  private readonly viewDestroyRef = inject(DestroyRef);

  constructor(private route: ActivatedRoute,
    public override blogsService: BlogsService
  ) {
    super(blogsService);
  }

  ngOnInit() {
    // Clicking a "Recent Posts" link navigates to the same route (just a different :id), so Angular
    // reuses this component instance instead of recreating it - a one-time snapshot read here would
    // miss that change. Watching paramMap picks up every navigation, including those reuses.
    this.route.paramMap.pipe(takeUntilDestroyed(this.viewDestroyRef)).subscribe((params) => {
      this.createForm(params.get('id') || '');
      this.bindSteps();
      BaseService.helperService.scrollToTop();
    });
  }
}


@Component({
  templateUrl: './blogs-view.component.html',
  standalone: true,
  imports: [SharedModule]
})
export class BlogsViewDialogComponent extends BlogsBaseViewComponent implements OnInit {

  constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
    public override blogsService: BlogsService
  ) {
    super(blogsService);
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
