import { ChangeDetectorRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { MessageService } from 'primeng/api';
import { DOCUMENT } from '@angular/common';
import { BaseService } from '../../../../sharedBase/baseService';
import { HelperService } from '../../../../shared/helperService';
import { ProductsListComponent } from './products-list.component';
import { ProductStore } from '../products.store';
import { CategoryStore } from '../../../user/categories/categories.store';
import { BrandStore } from '../../../user/brands/brands.store';

function fakeListStore(entities: any[]) {
  return {
    list: {
      entities: signal(entities),
      dataStatus: signal('Loaded'),
      loading: signal(false),
      tableSearch: signal(undefined),
      search: signal(undefined),
    },
    loadList: vi.fn(),
    reloadList: vi.fn(),
    clearList: vi.fn(),
    setListSearch: vi.fn(),
    clearListSearch: vi.fn(),
    setTableSearch: vi.fn(),
    setRoleCondition: vi.fn(),
  };
}

const categories = [
  { id: 1, name: 'Water Filters', slug: 'water-filters' },
  { id: 3, name: 'Pharma', slug: '' }, // a category saved without a slug
];

async function open(url: string, initialTitle?: string) {
  TestBed.configureTestingModule({
    providers: [
      MessageService,
      provideRouter([
        {
          path: 'product',
          children: [
            { path: '', component: ProductsListComponent },
            { path: 'category/:slug', component: ProductsListComponent },
          ],
        },
      ]),
      { provide: ProductStore, useValue: fakeListStore([]) },
      { provide: CategoryStore, useValue: fakeListStore(categories) },
      { provide: BrandStore, useValue: fakeListStore([]) },
    ],
  });
  // The real App does this at startup; the base list component reads it.
  BaseService.setHelperService(TestBed.inject(HelperService));
  if (initialTitle) TestBed.inject(Title).setTitle(initialTitle);
  const harness = await RouterTestingHarness.create();
  const component = await harness.navigateByUrl(url, ProductsListComponent);
  harness.detectChanges();
  return { harness, component, doc: TestBed.inject(DOCUMENT), title: TestBed.inject(Title), router: TestBed.inject(Router) };
}

// Zoneless: calling a method directly (unlike the click that calls it in the app) does not mark the view for checking.
const markChanged = (harness: RouterTestingHarness) => harness.routeDebugElement!.injector.get(ChangeDetectorRef).markForCheck();

const canonical = (doc: Document) => doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null;

describe('ProductsListComponent on /product/category/:slug', () => {
  it('resolves the category from its slug and selects it', async () => {
    const { component } = await open('/product/category/water-filters');

    expect(component.currentCategory?.id).toBe(1);
    expect(component.selectedCategoryIds).toEqual([1]);
    expect(component.categoryNotFound).toBe(false);
  });

  it('sets the title, description and canonical URL for the category', async () => {
    const { doc, title } = await open('/product/category/water-filters');

    expect(title.getTitle()).toBe('Water Filters | Kendroz');
    expect(doc.head.querySelector('meta[name="description"]')?.getAttribute('content')).toContain('Water Filters');
    expect(canonical(doc)).toMatch(/\/product\/category\/water-filters$/);
  });

  it('accepts the numeric id for a category that has no slug, and links to it that way', async () => {
    const { component } = await open('/product/category/3');

    expect(component.currentCategory?.name).toBe('Pharma');
    expect(component.categoryPath({ id: 3, name: 'Pharma', slug: '' })).toEqual(['/product/category', 3]);
    expect(component.categoryPath(categories[0])).toEqual(['/product/category', 'water-filters']);
  });

  it('shows "not found" for an unknown category and never lists every product', async () => {
    const { component, harness } = await open('/product/category/does-not-exist');

    expect(component.currentCategory).toBeUndefined();
    expect(component.categoryNotFound).toBe(true);
    expect(component.displayProducts).toEqual([]);
    expect(harness.routeNativeElement?.textContent).toContain('Category not found');
  });

  it('redirects the old /product?category=<id> link to the path URL', async () => {
    const { harness, router } = await open('/product?category=1');
    markChanged(harness);
    await harness.fixture.whenStable();

    expect(router.url).toBe('/product/category/water-filters');
  });

  it('on /product, ticking categories filters without changing the address', async () => {
    const { component, harness, router } = await open('/product?q=pipe');

    component.toggleCategory(1);
    component.toggleCategory(3);
    markChanged(harness);
    await harness.fixture.whenStable();
    expect(router.url).toBe('/product?q=pipe');
    expect(harness.routeDebugElement!.componentInstance).toBe(component);
    expect(component.selectedCategoryIds).toEqual([1, 3]);

    component.resetCategories();
    markChanged(harness);
    await harness.fixture.whenStable();
    expect(router.url).toBe('/product?q=pipe');
    expect(component.selectedCategoryIds).toEqual([]);
  });

  it('on a category page, ticking and unticking (even its own category) and Clear all keep its address', async () => {
    const { component, harness, router } = await open('/product/category/water-filters');

    component.toggleCategory(3);
    markChanged(harness);
    await harness.fixture.whenStable();
    expect(router.url).toBe('/product/category/water-filters');
    expect(component.selectedCategoryIds).toEqual([1, 3]);

    component.toggleCategory(1);
    markChanged(harness);
    await harness.fixture.whenStable();
    expect(router.url).toBe('/product/category/water-filters');
    expect(harness.routeDebugElement!.componentInstance).toBe(component);
    expect(component.selectedCategoryIds).toEqual([3]); // stays unticked

    component.toggleCategory(3);
    markChanged(harness);
    await harness.fixture.whenStable();
    expect(router.url).toBe('/product/category/water-filters');
    expect(component.selectedCategoryIds).toEqual([]);

    component.toggleCategory(3);
    component.clearFilters();
    markChanged(harness);
    await harness.fixture.whenStable();
    expect(router.url).toBe('/product/category/water-filters');
    expect(component.selectedCategoryIds).toEqual([]);
  });

  it('a link to another category page starts with only that category ticked', async () => {
    const { component, router } = await open('/product/category/water-filters');

    component.toggleCategory(3);
    await router.navigateByUrl('/product/category/3'); // e.g. the category menu
    expect(component.selectedCategoryIds).toEqual([3]);
  });

  it('turns an old /product?categories=a,b link into ticks on /product', async () => {
    const { component, harness, router } = await open('/product?categories=nope,water-filters,3');
    markChanged(harness);
    await harness.fixture.whenStable();

    expect(router.url).toBe('/product');
    expect(component.selectedCategoryIds).toEqual([1, 3]);
  });

  it('puts the previous title back and removes the canonical link when leaving the category', async () => {
    const { harness, doc, title } = await open('/product/category/water-filters', 'Original title');
    expect(title.getTitle()).toBe('Water Filters | Kendroz');

    await harness.navigateByUrl('/product', ProductsListComponent);

    expect(title.getTitle()).toBe('Original title');
    expect(canonical(doc)).toBeNull();
  });
});
