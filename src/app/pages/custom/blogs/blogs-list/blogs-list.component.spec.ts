import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';
import { HelperService } from '../../../../shared/helperService';
import { BlogsListComponent } from './blogs-list.component';
import { BlogsService } from '../blogs.service';
import { BlogStore } from '../blogs.store';
import { VariantStore } from '../../../../variant.store';

const posts = () => [
  { id: 1, name: 'Choosing a Water Filter', slug: 'choosing-a-water-filter', image: '', blogDate: '2026-01-15', shortDescription: 'What to look for', blogCategoryName: 'Guides' },
  { id: 2, name: 'Cartridge Care', slug: 'cartridge-care', image: '', blogDate: '2026-02-10', shortDescription: 'Make it last', blogCategoryName: 'Maintenance' },
  { id: 3, name: 'RO vs UV', slug: 'ro-vs-uv', image: '', blogDate: '2026-03-05', shortDescription: 'Which one fits', blogCategoryName: 'Guides' },
];

function fakeListStore(entities: any[], loading = false) {
  return {
    list: {
      entities: signal(entities),
      dataStatus: signal('Loaded'),
      loading: signal(loading),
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

function setup(rows: any[] = posts(), variant = 1, loading = false) {
  const store = fakeListStore(rows, loading);
  const variantStore = { blogList: signal(variant) };

  TestBed.configureTestingModule({
    providers: [
      MessageService,
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: BlogStore, useValue: store },
      { provide: BlogsService, useValue: {} },
      { provide: VariantStore, useValue: variantStore },
    ],
  });
  BaseService.setHelperService(TestBed.inject(HelperService));

  const fixture = TestBed.createComponent(BlogsListComponent);
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const el = fixture.nativeElement as HTMLElement;
  const texts = (selector: string) => Array.from(el.querySelectorAll(selector)).map(e => e.textContent?.trim());
  return { fixture, component, el, store, texts };
}

describe('BlogsListComponent - loading', () => {
  it('loads the posts from the store', () => {
    const { component, store } = setup();

    expect(store.loadList).toHaveBeenCalled();
    expect(component.filteredRows.map((p: any) => p.id)).toEqual([1, 2, 3]);
  });

  it('shows the loader while the posts load', () => {
    const { el } = setup(posts(), 1, true);

    expect(el.querySelector('app-loader')).not.toBeNull();
    expect(el.querySelector('.blogListPage')).toBeNull();
  });
});

describe('BlogsListComponent - categories', () => {
  it('lists each category once, in first-seen order, skipping blanks', () => {
    const { component } = setup([...posts(), { id: 4, name: 'Untagged', slug: 'untagged', blogCategoryName: null }]);

    expect(component.blogCategories).toEqual(['Guides', 'Maintenance']);
  });

  it('shows the categories as chips in layout 3', () => {
    const { texts } = setup(posts(), 3);

    expect(texts('.chip:not(:first-child)')).toEqual(['Guides', 'Maintenance']);
  });
});

describe('BlogsListComponent - layouts', () => {
  it.each([
    [1, '.blogPost'],
    [3, '.blogPost'],
    [4, '.blogPost'],
  ])('layout %i shows a card for every post', (variant, card) => {
    const { el } = setup(posts(), variant);

    expect(el.querySelectorAll(card).length).toBe(3);
  });

  it('layout 2 features the first post and lists the rest as cards', () => {
    const { texts } = setup(posts(), 2);

    expect(texts('.blogList2 .blogPost:first-child .blogPostTitle')).toEqual(['Choosing a Water Filter']);
    expect(texts('.blogList2 .blogPost:not(:first-child) .blogPostTitle')).toEqual(['Cartridge Care', 'RO vs UV']);
  });

  it('layout 2 has no featured post when there are no posts', () => {
    const { el } = setup([], 2);

    expect(el.querySelector('.blogList2 .blogPost')).toBeNull();
  });

  it('links each post to its page by slug', () => {
    const { el } = setup(posts(), 1);

    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('.blogPostMore')).map(a => a.getAttribute('href'));
    expect(hrefs).toEqual(['/blogs/choosing-a-water-filter', '/blogs/cartridge-care', '/blogs/ro-vs-uv']);
  });
});

describe('BlogsListComponent - dialogs', () => {
  it('names the dialog headers', () => {
    const { component } = setup();

    expect(component.getDialogHeaderText({} as any, 'pop_edit')).toBe('Edit Blog');
    expect(component.getDialogHeaderText({} as any, 'pop_add')).toBe('Add new Blog');
    expect(component.getDialogHeaderText({} as any, 'pop_view')).toBe('View Blog');
  });
});
