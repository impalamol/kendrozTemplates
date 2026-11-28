import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { BlogsCardsComponent } from './blogs-cards.component';
import { BaseService } from '../../sharedBase/baseService';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeBlog(overrides: Record<string, any> = {}) {
  return {
    name: 'Test Blog',
    slug: 'test-blog',
    image: null,
    shortDescription: '<p>A short description</p>',
    tags: 'Angular,Testing,Web',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('BlogsCardsComponent', () => {
  let fixture: ComponentFixture<BlogsCardsComponent>;
  let component: BlogsCardsComponent;
  let el: HTMLElement;
  let mockHelper: any;

  async function setup() {
    mockHelper = { routeNavigate: vi.fn() };
    BaseService.setHelperService(mockHelper);

    TestBed.configureTestingModule({
      imports: [BlogsCardsComponent],
      schemas: [NO_ERRORS_SCHEMA],
    });
    await TestBed.compileComponents();

    fixture = TestBed.createComponent(BlogsCardsComponent);
    component = fixture.componentInstance;
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ─── component creation ───────────────────────────────────────────────────

  describe('component creation', () => {
    it('should create', async () => {
      await setup();
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });

    it('blog is undefined when no input is set', async () => {
      await setup();
      expect(component.blog).toBeUndefined();
    });
  });

  // ─── @Input blog setter ───────────────────────────────────────────────────

  describe('@Input blog setter', () => {
    it('stores the blog value', async () => {
      await setup();
      const blog = makeBlog();
      component.blog = blog;
      expect(component.blog).toBeTruthy();
      expect(component.blog.name).toBe('Test Blog');
    });

    it('spreads the value so the original object is not mutated', async () => {
      await setup();
      const original = makeBlog();
      component.blog = original;
      expect(component.blog).not.toBe(original);
    });

    it('splits a comma-separated string tags into an array', async () => {
      await setup();
      component.blog = makeBlog({ tags: 'Angular,Testing,Web' });
      expect(component.blog.tags).toEqual(['Angular', 'Testing', 'Web']);
    });

    it('trims whitespace from each tag', async () => {
      await setup();
      component.blog = makeBlog({ tags: ' Angular , Testing , Web ' });
      expect(component.blog.tags).toEqual(['Angular', 'Testing', 'Web']);
    });

    it('keeps tags as-is when already an array', async () => {
      await setup();
      const arrayTags = ['Angular', 'Testing'];
      component.blog = makeBlog({ tags: arrayTags });
      expect(component.blog.tags).toBe(arrayTags);
    });

    it('stores blog without tags field when tags is absent', async () => {
      await setup();
      const { tags: _omitted, ...blogWithoutTags } = makeBlog();
      component.blog = blogWithoutTags;
      expect(component.blog.name).toBe('Test Blog');
      expect(component.blog.tags).toBeUndefined();
    });

    it('does NOT update internal blog when null is passed', async () => {
      await setup();
      component.blog = makeBlog();
      const beforeNull = component.blog;
      component.blog = null;
      expect(component.blog).toBe(beforeNull);
    });

    it('does NOT update internal blog when undefined is passed', async () => {
      await setup();
      component.blog = makeBlog();
      const beforeUndefined = component.blog;
      component.blog = undefined;
      expect(component.blog).toBe(beforeUndefined);
    });

    it('handles a single tag string without commas', async () => {
      await setup();
      component.blog = makeBlog({ tags: 'Angular' });
      expect(component.blog.tags).toEqual(['Angular']);
    });

    it('overwrites previous blog value on successive sets', async () => {
      await setup();
      component.blog = makeBlog({ name: 'First' });
      component.blog = makeBlog({ name: 'Second' });
      expect(component.blog.name).toBe('Second');
    });
  });

  // ─── openBlog() ──────────────────────────────────────────────────────────

  describe('openBlog()', () => {
    it('calls helperService.routeNavigate with /blogs/<slug>', async () => {
      await setup();
      component.openBlog({ slug: 'my-blog-post' });
      expect(mockHelper.routeNavigate).toHaveBeenCalledWith('/blogs/my-blog-post');
    });

    it('navigates using the correct slug for different values', async () => {
      await setup();
      component.openBlog({ slug: 'another-slug' });
      expect(mockHelper.routeNavigate).toHaveBeenCalledWith('/blogs/another-slug');
    });
  });

  // ─── template rendering ───────────────────────────────────────────────────

  describe('template rendering', () => {
    beforeEach(async () => {
      await setup();
      el = fixture.nativeElement as HTMLElement;
    });

    it('renders the article element', () => {
      component.blog = makeBlog();
      fixture.detectChanges();
      expect(el.querySelector('article.blogCard')).not.toBeNull();
    });

    it('sets aria-label on article from blog.name', () => {
      component.blog = makeBlog({ name: 'My Blog' });
      fixture.detectChanges();
      expect(el.querySelector('article')!.getAttribute('aria-label')).toBe('My Blog');
    });

    it('renders all tags when tags is a comma-separated string', () => {
      component.blog = makeBlog({ tags: 'A,B,C' });
      fixture.detectChanges();
      const tags = el.querySelectorAll('.blogCardTag');
      expect(tags.length).toBe(3);
      expect(tags[0].textContent?.trim()).toBe('A');
      expect(tags[1].textContent?.trim()).toBe('B');
      expect(tags[2].textContent?.trim()).toBe('C');
    });

    it('renders blog name in h3', () => {
      component.blog = makeBlog({ name: 'Angular Testing Best Practices' });
      fixture.detectChanges();
      const h3 = el.querySelector('h3');
      expect(h3?.textContent?.trim()).toBe('Angular Testing Best Practices');
    });

    it('renders shortDescription via innerHTML', () => {
      component.blog = makeBlog({ shortDescription: '<p>Hello World</p>' });
      fixture.detectChanges();
      // The last div in .blogContent is the [innerHTML] binding
      const divs = el.querySelectorAll('.blogCardBody > div');
      const descDiv = divs[divs.length - 1];
      expect(descDiv?.innerHTML).toBe('<p>Hello World</p>');
    });

    it('hides tags section when tags is an empty array', () => {
      component.blog = makeBlog({ tags: [] });
      fixture.detectChanges();
      expect(el.querySelector('.blogCardTags')).toBeNull();
    });

    it('hides tags section when blog has no tags property', () => {
      const { tags: _omit, ...noTags } = makeBlog();
      component.blog = noTags;
      fixture.detectChanges();
      expect(el.querySelector('.blogCardTags')).toBeNull();
    });

    it('dispatches openBlog on click', () => {
      component.blog = makeBlog();
      fixture.detectChanges();
      const openSpy = vi.spyOn(component, 'openBlog');
      (el.querySelector('article') as HTMLElement).click();
      expect(openSpy).toHaveBeenCalledWith(component.blog);
    });
  });
});
