import { Component, Input } from '@angular/core';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';
import { BaseService } from '../../sharedBase/baseService';

@Component({
  selector: 'app-blogs-cards',
  imports: [ShowImgPipe],
  templateUrl: './blogs-cards.component.html',
})
export class BlogsCardsComponent {

  private _blog: any;

  @Input()
  set blog(value: any) {
    if (value) {
      this._blog = { ...value };
      if (typeof value.tags === 'string') {
        this._blog.tags = value.tags.split(',').map((tag: string) => tag.trim());
      }
    }
  }

  get blog(): any {
    return this._blog;
  }

  openBlog(blog: any): void {
    BaseService.helperService.routeNavigate(`/blogs/${blog.slug}`);
  }
}
