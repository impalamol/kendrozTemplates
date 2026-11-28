import { Component, RESPONSE_INIT, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

/** Any URL no route matches: a friendly page with search and the main destinations (HTTP 404 on the server). */
@Component({
  selector: 'app-not-found',
  imports: [FormsModule, RouterLink, TranslateModule],
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {
  private readonly router = inject(Router);

  query = '';

  readonly links = [
    { link: '/home', icon: 'ri-home-5-line', label: 'navbar.home' },
    { link: '/product', icon: 'ri-store-2-line', label: 'navbar.products' },
    { link: '/blogs', icon: 'ri-article-line', label: 'navbar.blogs' },
    { link: '/contacts', icon: 'ri-customer-service-2-line', label: 'navbar.contact' },
  ];

  constructor() {
    // Server render: answer with a real 404 so search engines drop the URL.
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) response.status = 404;
  }

  search(): void {
    const q = this.query.trim();
    this.router.navigate(['/product'], q ? { queryParams: { q } } : {});
  }
}
