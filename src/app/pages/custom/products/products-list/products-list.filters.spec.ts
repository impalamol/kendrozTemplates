import { ChangeDetectorRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { MessageService } from 'primeng/api';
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

const categories = [{ id: 1, name: 'Mobiles', slug: 'mobiles' }, { id: 2, name: 'Tools', slug: 'tools' }];
const brands = [{ id: 10, name: 'Samsung' }, { id: 11, name: 'OPPO' }, { id: 12, name: 'DIW' }];
const products = [
  { id: 1, name: 'Galaxy', categoryId: 1, brandId: 10, salePrice: 74999, rating: 4, isActive: true, isParent: true },
  { id: 2, name: 'Reno', categoryId: 1, brandId: 11, salePrice: 25999, rating: 3, isActive: true, isParent: true },
  { id: 3, name: 'Pipe', categoryId: 2, brandId: 12, salePrice: 49, isActive: true, isParent: true },
  { id: 4, name: 'Joiner', categoryId: 2, brandId: 12, regularPrice: 120, isActive: true, isParent: true },
  { id: 5, name: 'Hidden', categoryId: 2, brandId: 12, salePrice: 10, isActive: false, isParent: true },
];

async function open(url = '/product', productList: any[] = products, brandList: any[] = brands) {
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
      { provide: ProductStore, useValue: fakeListStore(productList) },
      { provide: CategoryStore, useValue: fakeListStore(categories) },
      { provide: BrandStore, useValue: fakeListStore(brandList) },
    ],
  });
  BaseService.setHelperService(TestBed.inject(HelperService));
  const harness = await RouterTestingHarness.create();
  const component = await harness.navigateByUrl(url, ProductsListComponent);
  harness.detectChanges();
  const el = harness.routeNativeElement as HTMLElement;
  // Zoneless: a direct method call does not mark the view dirty the way a click does.
  const render = () => {
    harness.routeDebugElement!.injector.get(ChangeDetectorRef).markForCheck();
    harness.detectChanges();
  };
  return { harness, component, el, render };
}

const names = (c: ProductsListComponent) => c.displayProducts.map((p) => p.name);

beforeEach(() => {
  try { localStorage.removeItem('productListCols'); } catch { /* ignore */ }
});

describe('ProductsListComponent - filter sidebar', () => {
  it('shows the filters beside the grid: categories and brands', async () => {
    const { el } = await open();

    expect(el.querySelector('.shopLayout > .filterPanel')).not.toBeNull();
    expect(el.querySelector('.shopLayout > .shopMain .shopGrid')).not.toBeNull();
    const rows = (id: string) => Array.from(el.querySelectorAll(`#${id} .filterOption`)).map((r) => r.textContent!.replace(/\s+/g, ' ').trim());
    expect(rows('filterCategory')).toEqual(['Mobiles', 'Tools']);
    expect(rows('filterBrand')).toEqual(['Samsung', 'OPPO', 'DIW']);
    expect(el.querySelector('.toolbarCount')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('4 products found');
  });

  it('lets several brands be ticked, and resets them', async () => {
    const { component } = await open();

    component.toggleBrand(10);
    expect(names(component)).toEqual(['Galaxy']);
    component.toggleBrand(12);
    expect(names(component).sort()).toEqual(['Galaxy', 'Joiner', 'Pipe']);
    component.toggleBrand(10);
    expect(names(component).sort()).toEqual(['Joiner', 'Pipe']);

    component.resetBrands();
    expect(component.displayProducts.length).toBe(4);
  });

  it('filters by the price slider; a thumb at its end means no limit on that side', async () => {
    const { component } = await open();

    expect(component.priceCeiling).toBe(75000); // dearest product, rounded up
    component.onPriceTo(30000);
    expect(names(component).sort()).toEqual(['Joiner', 'Pipe', 'Reno']);
    component.onPriceFrom(100);
    expect(names(component).sort()).toEqual(['Joiner', 'Reno']);

    component.onPriceFrom(99999); // cannot pass the other thumb
    expect(component.minPrice).toBe(30000);
    component.onPriceTo(component.priceCeiling);
    expect(component.maxPrice).toBeNull();

    component.resetPrice();
    expect(component.minPrice).toBeNull();
    expect(component.displayProducts.length).toBe(4);
  });

  it('switches 2 / 3 / 4 products per row and remembers the choice', async () => {
    const { component, render, el } = await open();
    expect(component.gridCols).toBe(3);

    component.setGridCols(4);
    render();
    expect(el.querySelector('.shopGrid')?.getAttribute('data-cols')).toBe('4');
    expect(localStorage.getItem('productListCols')).toBe('4');

    TestBed.resetTestingModule();
    const again = await open();
    expect(again.component.gridCols).toBe(4);
  });

  it('Clear All clears every filter', async () => {
    const { component, render, el } = await open();
    expect(el.querySelector('.filterPanelClear')).toBeNull();

    component.toggleBrand(11);
    component.onPriceTo(1000);
    component.toggleRating(4);
    component.sortOption = 'nameAsc';
    render();
    expect(component.hasActiveFilters).toBe(true);
    (el.querySelector('.filterPanelClear') as HTMLButtonElement).click();
    expect(component.hasActiveFilters).toBe(false);
    expect(component.displayProducts.length).toBe(4);
  });

  it('filters by rating: "3★ & above"; several ticks mean the lowest', async () => {
    const { component, el } = await open();
    expect(Array.from(el.querySelectorAll('#filterRating .filterOptionName')).map((e) => e.textContent?.trim()))
      .toEqual(['4★ & above', '3★ & above', '2★ & above']);

    component.toggleRating(4);
    expect(names(component).sort()).toEqual(['Galaxy']);
    component.toggleRating(3);
    expect(names(component).sort()).toEqual(['Galaxy', 'Reno']);
    component.toggleRating(4);
    component.toggleRating(3);
    expect(component.displayProducts.length).toBe(4);
  });

  it('shows "N products found" in the header bar with its search box, and no pager for one page', async () => {
    const { component, render, el } = await open();

    expect(el.querySelector('.toolbarCount')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('4 products found');
    expect(el.querySelector('.pager')).toBeNull();

    component.onQueryChange('re');
    render();
    expect(component.results.map((p) => p.name)).toEqual(['Reno']);
    expect(el.querySelector('.toolbarCount')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('1 product found');
  });

  it('opens the filters as a drawer on phones and closes it with Escape', async () => {
    const { component } = await open();

    component.toggleFilterPanel();
    expect(component.isFilterOpen).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(component.isFilterOpen).toBe(false);
  });
});

describe('ProductsListComponent - several categories', () => {
  it('lists the products of every ticked category, keeping the address', async () => {
    const { component, el, render } = await open('/product');

    component.toggleCategory(1);
    component.toggleCategory(2);
    render();
    expect(TestBed.inject(Router).url).toBe('/product');
    expect(component.selectedCategoryIds).toEqual([1, 2]);
    expect(names(component).sort()).toEqual(['Galaxy', 'Joiner', 'Pipe', 'Reno']);
    const ticked = Array.from(el.querySelectorAll<HTMLInputElement>('#filterCategory input[type="checkbox"]')).map((i) => i.checked);
    expect(ticked).toEqual([true, true]);
  });

  it('combines ticked categories with brands', async () => {
    const { component } = await open('/product/category/tools');

    component.toggleBrand(12);
    expect(names(component).sort()).toEqual(['Joiner', 'Pipe']);
    component.resetBrands();
    component.toggleBrand(10);
    expect(names(component)).toEqual([]);
  });
});


describe('ProductsListComponent - pages and long lists', () => {
  const many = Array.from({ length: 30 }, (_, i) => ({
    id: i + 1, name: `Item ${i + 1}`, categoryId: 1, brandId: 100 + (i % 9), salePrice: 10 + i, isActive: true, isParent: true,
  }));
  const nineBrands = Array.from({ length: 9 }, (_, i) => ({ id: 100 + i, name: `Brand ${i + 1}` }));

  it('shows 24 per page with Previous / Next, and a filter change goes back to page 1', async () => {
    const { component, render, el } = await open('/product', many, nineBrands);

    expect(component.pageCount).toBe(2);
    expect(component.pageItems.length).toBe(24);
    expect(el.querySelector('.pagerSummary')?.textContent?.trim()).toBe('Showing 1–24 of 30');
    const prev = () => el.querySelector('.pager .pagerBtn') as HTMLButtonElement;
    expect(prev().disabled).toBe(true);

    component.goToPage(2);
    render();
    expect(component.pageItems.length).toBe(6);
    expect(el.querySelector('.pagerSummary')?.textContent?.trim()).toBe('Showing 25–30 of 30');
    expect(el.querySelector('.pagerBtn.isCurrent')?.textContent?.trim()).toBe('2');

    component.toggleBrand(100);
    expect(component.page).toBe(1);
  });

  it('shows the first 7 brands with "+2 more", and all of them after', async () => {
    const { component, render, el } = await open('/product', many, nineBrands);
    const brandRows = () => el.querySelectorAll('#filterBrand .filterOption').length;

    expect(brandRows()).toBe(7);
    const more = el.querySelector('#filterBrand .filterGroupMore') as HTMLButtonElement;
    expect(more.textContent?.trim()).toBe('+2 more');
    more.click();
    render();
    expect(brandRows()).toBe(9);
    expect(component.showAll.brand).toBe(true);
    expect((el.querySelector('#filterBrand .filterGroupMore') as HTMLButtonElement).textContent?.trim()).toBe('Show less');
  });
});

describe('ProductsListComponent - active filter chips', () => {
  it('shows a chip per active filter, "N products found", and × removes just that filter', async () => {
    const { component, render, el } = await open();
    expect(el.querySelector('.filterChips')).toBeNull();

    component.toggleBrand(10);
    component.toggleBrand(12);
    component.toggleRating(2);
    component.onPriceTo(30000);
    render();

    const chips = () => Array.from(el.querySelectorAll('.filterChip')).map((c) => c.textContent?.trim());
    expect(chips()).toEqual(['Samsung', 'DIW', '2★ & above', '₹0 – ₹30,000']);
    expect(el.querySelector('.toolbarCount')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('0 products found');

    (el.querySelectorAll('.filterChip button')[3] as HTMLButtonElement).click(); // the price
    render();
    expect(component.maxPrice).toBeNull();
    (el.querySelectorAll('.filterChip button')[2] as HTMLButtonElement).click(); // the rating
    render();
    expect(chips()).toEqual(['Samsung', 'DIW']);
    expect(el.querySelector('.toolbarCount')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('3 products found');
  });

  it('ends the chips with a "Clear all" pill that removes every filter', async () => {
    const { component, render, el } = await open();

    component.toggleBrand(10);
    component.toggleRating(4);
    render();
    (el.querySelector('.filterChips .filterChipsClear') as HTMLButtonElement).click();
    render();
    expect(component.hasActiveFilters).toBe(false);
    expect(el.querySelector('.filterChips')).toBeNull();
  });

  it('shows "Reset" on a section only while it has a selection, and it clears just that section', async () => {
    const { component, render, el } = await open();
    const reset = (id: string) => el.querySelector(`#${id} .filterGroupReset`) as HTMLButtonElement | null;
    expect(reset('filterBrand')).toBeNull();
    expect(reset('filterRating')).toBeNull();

    component.toggleBrand(10);
    component.toggleRating(3);
    render();
    reset('filterRating')!.click();
    render();
    expect(component.selectedRatings).toEqual([]);
    expect(component.selectedBrandIds).toEqual([10]);
    expect(reset('filterRating')).toBeNull();
    reset('filterBrand')!.click();
    expect(component.selectedBrandIds).toEqual([]);
  });
});
