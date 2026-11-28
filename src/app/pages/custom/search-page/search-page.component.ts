
import { Component, } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Blog, Product } from '../../../core/model';
import { ShowImgPipe } from "../../../shared/pipes/show-img.pipe";
import { HomesService } from '../homes/homes.service';
import { ScrollIntoViewDirective } from '../../../shared/Directive/scroll-into-view.directive';

@Component({
  selector: 'app-search-page',
  imports: [RouterModule, ShowImgPipe, ScrollIntoViewDirective],
  templateUrl: './search-page.component.html',
})

export class SearchPageComponent {

  globalSearchData: { product: Product[]; blog: Blog[] } = {
    product: [],
    blog: []
  };
  hasResults = false;
  loading = false;

  constructor(
    private homesService: HomesService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe(params => {
      const keyword = params['q'];
      if (keyword) {
        this.search(keyword);
      }
    });
  }

  search(keyword: string) {
    if (!keyword?.trim()) return;

    this.loading = true;

    // Call global search API endpoint
    this.homesService.globalSearch(keyword).subscribe({
      next: (response: any) => {
        console.log('Global Search API Response:', response);

        // Extract data from response
        this.globalSearchData = {
          product: Array.isArray(response.product) ? response.product : [],
          blog: Array.isArray(response.blog) ? response.blog : []
        };

        console.log('Search Results:', this.globalSearchData);

        // Check if we have any results
        this.hasResults =
          this.globalSearchData.product.length > 0 ||
          this.globalSearchData.blog.length > 0;

        this.loading = false;
      },
      error: (err) => {
        console.error('Global Search Error:', err);
        this.loading = false;
        this.hasResults = false;
      }
    });
  }

  // Get count of categories that have results
  getResultCount(): number {
    let count = 0;
    if (this.globalSearchData.product.length > 0) count++;
    if (this.globalSearchData.blog.length > 0) count++;
    return count;
  }
}
