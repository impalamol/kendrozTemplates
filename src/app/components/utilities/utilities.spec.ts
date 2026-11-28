import { TestBed } from '@angular/core/testing';

import { UtilitiesComponent } from './utilities.component';

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('UtilitiesComponent', () => {
  let component: UtilitiesComponent;

  function setup() {
    TestBed.configureTestingModule({});
    component = TestBed.runInInjectionContext(() => new UtilitiesComponent());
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
    it('isRupeeVisible defaults to false', () => {
      setup();
      expect(component.isRupeeVisible).toBe(false);
    });
  });

  // ─── @Input() isRupeeVisible ──────────────────────────────────────────────

  describe('@Input() isRupeeVisible', () => {
    it('can be set to true', () => {
      setup();
      component.isRupeeVisible = true;
      expect(component.isRupeeVisible).toBe(true);
    });

    it('can be set back to false after being true', () => {
      setup();
      component.isRupeeVisible = true;
      component.isRupeeVisible = false;
      expect(component.isRupeeVisible).toBe(false);
    });

    it('reflects the last assigned value', () => {
      setup();
      component.isRupeeVisible = true;
      expect(component.isRupeeVisible).toBe(true);
      component.isRupeeVisible = false;
      expect(component.isRupeeVisible).toBe(false);
    });

    it('remains false when not touched', () => {
      setup();
      expect(component.isRupeeVisible).toBe(false);
    });
  });
});
