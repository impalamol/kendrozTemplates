import { ChangeDetectorRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Params, provideRouter } from '@angular/router';
import { BehaviorSubject, Subject, of, throwError } from 'rxjs';
import { SearchPageComponent } from './search-page.component';
import { HomesService } from '../homes/homes.service';

const products = () => [
  { id: 1, name: 'Water Filter', slug: 'water-filter', image: 'filter.jpg', specifications: '10 inch, 5 micron' },
  { id: 2, name: 'Cartridge', slug: 'cartridge', image: '' },
];

const blogs = () => [
  { id: 7, name: 'Cartridge Care', slug: 'cartridge-care', image: '', shortDescription: '<b>Make it last</b>' },
];

function setup(params: Params = {}, response: any = { product: products(), blog: blogs() }) {
  const queryParams = new BehaviorSubject<Params>(params);
  const homesService = { globalSearch: vi.fn(() => of(response)) };

  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: HomesService, useValue: homesService },
      { provide: ActivatedRoute, useValue: { queryParams } },
    ],
  });
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});

  const fixture = TestBed.createComponent(SearchPageComponent);
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const el = fixture.nativeElement as HTMLElement;
  // Zoneless: a direct method call does not mark the view dirty the way an event does.
  const render = () => {
    fixture.debugElement.injector.get(ChangeDetectorRef).markForCheck();
    fixture.detectChanges();
  };
  const texts = (selector: string) => Array.from(el.querySelectorAll(selector)).map(e => e.textContent?.trim());
  return { fixture, component, el, render, texts, homesService, queryParams };
}

afterEach(() => vi.restoreAllMocks());

describe('SearchPageComponent - searching', () => {
  it('searches for the ?q= in the address', () => {
    const { homesService, component } = setup({ q: 'filter' });

    expect(homesService.globalSearch).toHaveBeenCalledWith('filter');
    expect(component.globalSearchData.product.length).toBe(2);
    expect(component.globalSearchData.blog.length).toBe(1);
    expect(component.hasResults).toBe(true);
    expect(component.loading).toBe(false);
  });

  it('searches again when the ?q= changes', () => {
    const { homesService, queryParams } = setup({ q: 'filter' });

    queryParams.next({ q: 'cartridge' });

    expect(homesService.globalSearch).toHaveBeenLastCalledWith('cartridge');
  });

  it.each([
    ['no ?q=', {}],
    ['an empty ?q=', { q: '' }],
  ])('does not search with %s', (_label, params) => {
    const { homesService, component } = setup(params);

    expect(homesService.globalSearch).not.toHaveBeenCalled();
    expect(component.hasResults).toBe(false);
  });

  it('ignores a blank or missing keyword', () => {
    const { homesService, component } = setup();

    component.search('   ');
    component.search(null as any);

    expect(homesService.globalSearch).not.toHaveBeenCalled();
  });

  it('shows the spinner while the search runs', () => {
    const { homesService, component, render, el } = setup();
    const pending = new Subject<any>();
    homesService.globalSearch.mockReturnValue(pending);

    component.search('filter');
    render();
    expect(component.loading).toBe(true);
    expect(el.querySelector('.loadingState')).not.toBeNull();

    pending.next({ product: products(), blog: [] });
    render();
    expect(component.loading).toBe(false);
    expect(el.querySelector('.loadingState')).toBeNull();
  });

  it('treats a missing or malformed section of the response as empty', () => {
    const { component } = setup({ q: 'filter' }, { product: null, blog: 'oops' });

    expect(component.globalSearchData).toEqual({ product: [], blog: [] });
    expect(component.hasResults).toBe(false);
  });

  it('shows no results when the search fails', () => {
    const { homesService, component, render, el } = setup({ q: 'filter' });
    homesService.globalSearch.mockReturnValue(throwError(() => new Error('down')));

    component.search('pipe');
    render();

    expect(component.loading).toBe(false);
    expect(component.hasResults).toBe(false);
    expect(el.querySelector('.noResults')).not.toBeNull();
  });
});

describe('SearchPageComponent - results', () => {
  it('counts how many sections have results', () => {
    const { component, texts } = setup({ q: 'filter' });

    expect(component.getResultCount()).toBe(2);
    expect(texts('.pageHeaderText')).toEqual(['Found results in 2 categories']);
  });

  it('counts one section when only products match', () => {
    const { component } = setup({ q: 'filter' }, { product: products(), blog: [] });

    expect(component.getResultCount()).toBe(1);
  });

  it('lists the products and blogs, each linking to its page', () => {
    const { el, texts } = setup({ q: 'filter' });

    expect(texts('.resultCard h4')).toEqual(['Water Filter', 'Cartridge', 'Cartridge Care']);
    expect(texts('.resultSectionHead .tag')).toEqual(['2', '1']);
    const hrefs = Array.from(el.querySelectorAll('.viewLink')).map(a => a.getAttribute('href'));
    expect(hrefs).toEqual(['/product/water-filter', '/product/cartridge', '/blogs/cartridge-care']);
  });

  it('shows a placeholder for an item without an image', () => {
    const { el } = setup({ q: 'filter' });

    expect(el.querySelectorAll('.resultImg img').length).toBe(1);
    expect(el.querySelectorAll('.placeholderImg').length).toBe(2);
  });

  it('shows the product specifications and the blog excerpt as HTML', () => {
    const { el, texts } = setup({ q: 'filter' });

    expect(texts('p.description')).toEqual(['10 inch, 5 micron']);
    expect(el.querySelector('div.description b')?.textContent).toBe('Make it last');
  });

  it('says so when nothing matches', () => {
    const { el } = setup({ q: 'zzz' }, { product: [], blog: [] });

    expect(el.querySelector('.noResults h4')?.textContent).toBe('No results found');
    expect(el.querySelector('.resultSection')).toBeNull();
  });
});
