import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { BehaviorSubject } from 'rxjs';
import { BaseService } from '../../../../sharedBase/baseService';
import { HelperService } from '../../../../shared/helperService';
import { BlogsViewComponent, BlogsViewDialogComponent } from './blogs-view.component';
import { BlogsService } from '../blogs.service';
import { BlogStore } from '../blogs.store';
import { VariantStore } from '../../../../variant.store';

const post = (id: number, extra: object = {}) => ({
  id, name: 'Post ' + id, slug: 'post-' + id, image: '', blogDate: '2026-01-15',
  shortDescription: 'About post ' + id, blogCategoryName: 'Guides', longDescription: '', tags: '', ...extra,
});

const article = () => post(1, {
  name: 'Choosing a Water Filter',
  longDescription: 'First paragraph.\n\n  Second paragraph.  \r\nThird paragraph.',
  tags: 'filters, ro ,, water',
});

function fakeStore(item: any, others: any[]) {
  return {
    item: { value: signal(item), dataStatus: signal('loaded') },
    list: { entities: signal([item, ...others]), dataStatus: signal('Loaded') },
    getItem: vi.fn(),
    loadList: vi.fn(),
  };
}

function setup(variant = 1, item: any = article(), others: any[] = [post(2), post(3), post(4), post(5)]) {
  const store = fakeStore(item, others);
  const params = new BehaviorSubject(convertToParamMap({ id: 'choosing-a-water-filter' }));

  TestBed.configureTestingModule({
    providers: [
      MessageService,
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: BlogStore, useValue: store },
      { provide: BlogsService, useValue: {} },
      { provide: VariantStore, useValue: { blogView: signal(variant) } },
      { provide: ActivatedRoute, useValue: { paramMap: params } },
    ],
  });
  BaseService.setHelperService(TestBed.inject(HelperService));

  const fixture = TestBed.createComponent(BlogsViewComponent);
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const el = fixture.nativeElement as HTMLElement;
  const texts = (selector: string) => Array.from(el.querySelectorAll(selector)).map(e => e.textContent?.trim());
  return { fixture, component, el, store, params, texts };
}

describe('BlogsViewComponent - loading', () => {
  it('loads the post named in the route, and the other posts', () => {
    const { component, store } = setup();

    expect(store.getItem).toHaveBeenCalledWith('choosing-a-water-filter');
    expect(store.loadList).toHaveBeenCalled();
    expect(component.item.name).toBe('Choosing a Water Filter');
  });

  it('loads the new post when the route changes to another one', () => {
    const { store, params } = setup();

    params.next(convertToParamMap({ id: 'post-2' }));

    expect(store.getItem).toHaveBeenLastCalledWith('post-2');
  });
});

describe('BlogsViewComponent - content', () => {
  it('splits the body into trimmed paragraphs, one per line', () => {
    const { component } = setup();

    expect(component.contentParagraphs).toEqual(['First paragraph.', 'Second paragraph.', 'Third paragraph.']);
  });

  it('has no paragraphs when the post has no body', () => {
    const { component } = setup(1, post(1));

    expect(component.contentParagraphs).toEqual([]);
  });

  it('splits the tags on commas, trimming them and dropping blanks', () => {
    const { component } = setup();

    expect(component.tagList).toEqual(['filters', 'ro', 'water']);
  });

  it('builds the breadcrumbs from the translations and the post name', () => {
    const { component } = setup();

    expect(component.breadcrumbs).toEqual([
      { label: 'Home', link: '/home' },
      { label: 'Blog', link: '/blogs' },
      { label: 'Choosing a Water Filter' },
    ]);
  });

  it('suggests up to three other posts, never the one being read', () => {
    const { component } = setup();

    expect(component.recentPosts.map(p => p.id)).toEqual([2, 3, 4]);
  });
});

describe('BlogsViewComponent - layouts', () => {
  it('layout 1 shows the paragraphs, recent posts and keywords', () => {
    const { texts } = setup(1);

    expect(texts('.articleTitle')).toEqual(['Choosing a Water Filter']);
    expect(texts('.articleText')).toEqual(['First paragraph.', 'Second paragraph.', 'Third paragraph.']);
    expect(texts('.articleRelatedItem strong')).toEqual(['Post 2', 'Post 3', 'Post 4']);
    expect(texts('.articleTags .chip')).toEqual(['filters', 'ro', 'water']);
  });

  it('layout 1 hides the keywords heading when the post has no tags', () => {
    const { el } = setup(1, post(1));

    expect(el.querySelector('.articleTags')).toBeNull();
  });

  it('layout 2 lists the related posts', () => {
    const { texts } = setup(2);

    expect(texts('.articleRelatedItem strong')).toEqual(['Post 2', 'Post 3', 'Post 4']);
  });

  it('layout 2 hides the related section when there are no other posts', () => {
    const { el } = setup(2, article(), []);

    expect(el.querySelector('.articleSide')).toBeNull();
  });

  it('layout 3 opens with the first paragraph as a quote', () => {
    const { texts } = setup(3);

    expect(texts('.articleLead')).toEqual(['First paragraph.']);
    expect(texts('.articleText:not(.articleLead)')).toEqual(['Second paragraph.', 'Third paragraph.']);
  });

  it('layout 4 links to the next article', () => {
    const { el } = setup(4);

    const next = el.querySelector<HTMLAnchorElement>('.articleNavNext');

    expect(next?.getAttribute('href')).toBe('/blogs/post-2');
  });
});

describe('BlogsViewDialogComponent', () => {
  it('loads the post by the id it was opened with and closes on navigate home', () => {
    const store = fakeStore(article(), []);
    const ref = { close: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        MessageService,
        ConfirmationService,
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: BlogStore, useValue: store },
        { provide: BlogsService, useValue: {} },
        { provide: VariantStore, useValue: { blogView: signal(1) } },
        { provide: DynamicDialogRef, useValue: ref },
        { provide: DynamicDialogConfig, useValue: { data: { id: 7 } } },
      ],
    });
    BaseService.setHelperService(TestBed.inject(HelperService));

    const fixture = TestBed.createComponent(BlogsViewDialogComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(store.getItem).toHaveBeenCalledWith(7);
    expect(component.isDialog).toBe(true);

    component.navigateHome();
    expect(ref.close).toHaveBeenCalledWith('refresh');
  });
});
