import { Component, Input } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { BlogsCardsComponent } from '../blogs-cards/blogs-cards.component';

/** Home page "latest blogs" rail: a horizontally scrolling row of blog cards. */
@Component({
  selector: 'app-blogs-section',
  imports: [SlicePipe, BlogsCardsComponent, TranslateModule, RouterLink],
  templateUrl: './blogs-section.component.html',
})
export class BlogsSectionComponent {
  @Input() blogs: any[] = [];
  /** How many blogs the rail shows. */
  @Input() limit = 9;
}
