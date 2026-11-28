import { TestBed } from '@angular/core/testing';

import { SkeletonComponent } from './skeleton.component';

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('SkeletonComponent', () => {
  let component: SkeletonComponent;

  function setup() {
    TestBed.configureTestingModule({});
    component = TestBed.runInInjectionContext(() => new SkeletonComponent());
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ─── component creation ───────────────────────────────────────────────────

  describe('component creation', () => {
    it('should create', () => {
      setup();
      expect(component).toBeTruthy();
    });
  });

  // ─── default properties ───────────────────────────────────────────────────

  describe('default properties', () => {
    it('cols defaults to undefined', () => {
      setup();
      expect(component.cols).toBeUndefined();
    });
  });

  // ─── @Input() cols ────────────────────────────────────────────────────────

  describe('@Input() cols', () => {
    it('accepts an array of column definitions', () => {
      setup();
      const cols = [{ field: 'name', header: 'Name' }];
      component.cols = cols;
      expect(component.cols).toBe(cols);
    });

    it('accepts an empty array', () => {
      setup();
      component.cols = [];
      expect(component.cols).toEqual([]);
    });

    it('accepts multiple columns', () => {
      setup();
      const cols = [
        { field: 'id', header: 'ID' },
        { field: 'name', header: 'Name' },
        { field: 'status', header: 'Status' },
      ];
      component.cols = cols;
      expect(component.cols).toHaveLength(3);
    });

    it('accepts undefined explicitly', () => {
      setup();
      component.cols = [{ field: 'x' }];
      component.cols = undefined;
      expect(component.cols).toBeUndefined();
    });

    it('reflects updates to the cols value', () => {
      setup();
      component.cols = [{ field: 'a' }];
      component.cols = [{ field: 'a' }, { field: 'b' }];
      expect(component.cols).toHaveLength(2);
    });

    it('stores the exact reference passed in', () => {
      setup();
      const cols = [{ field: 'ref-check' }];
      component.cols = cols;
      expect(component.cols).toBe(cols);
    });
  });
});
