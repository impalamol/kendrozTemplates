import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventEmitter } from '@angular/core';

import { EnquiryFormComponent } from './enquiry-form.component';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeForm(valid: boolean) {
  return { invalid: !valid, resetForm: vi.fn() } as any;
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('EnquiryFormComponent', () => {
  let fixture: ComponentFixture<EnquiryFormComponent>;
  let component: EnquiryFormComponent;

  async function setup() {
    TestBed.configureTestingModule({
      imports: [EnquiryFormComponent],
    });
    // Stub template & imports to avoid TranslatePipe / PrimeNG DI issues
    TestBed.overrideComponent(EnquiryFormComponent, { set: { template: '', imports: [] } });
    await TestBed.compileComponents();

    fixture = TestBed.createComponent(EnquiryFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ─── component creation ───────────────────────────────────────────────────

  describe('component creation', () => {
    it('should create', async () => {
      await setup();
      expect(component).toBeTruthy();
    });
  });

  // ─── default properties ───────────────────────────────────────────────────

  describe('default properties', () => {
    it('products defaults to empty array', async () => {
      await setup();
      expect(component.products).toEqual([]);
    });

    it('showDialog defaults to false', async () => {
      await setup();
      expect(component.showDialog).toBe(false);
    });

    it('formData defaults to empty object', async () => {
      await setup();
      expect(component.formData).toEqual({});
    });

    it('close is an EventEmitter', async () => {
      await setup();
      expect(component.close).toBeInstanceOf(EventEmitter);
    });

    it('submit is an EventEmitter', async () => {
      await setup();
      expect(component.submit).toBeInstanceOf(EventEmitter);
    });
  });

  // ─── @Input products ─────────────────────────────────────────────────────

  describe('@Input products', () => {
    it('accepts products via input binding', async () => {
      await setup();
      const products = [{ id: 1, name: 'Product A' }, { id: 2, name: 'Product B' }];
      fixture.componentRef.setInput('products', products);
      expect(component.products).toEqual(products);
    });
  });

  // ─── open() ──────────────────────────────────────────────────────────────

  describe('open()', () => {
    it('sets showDialog to true', async () => {
      await setup();
      component.open();
      expect(component.showDialog).toBe(true);
    });

    it('resets formData to an empty object', async () => {
      await setup();
      component.formData = { name: 'John', email: 'john@example.com' } as any;
      component.open();
      expect(component.formData).toEqual({});
    });

    it('clears formData even when called repeatedly', async () => {
      await setup();
      component.open();
      component.formData = { name: 'Previous' } as any;
      component.open();
      expect(component.formData).toEqual({});
      expect(component.showDialog).toBe(true);
    });
  });

  // ─── cancel() ────────────────────────────────────────────────────────────

  describe('cancel()', () => {
    it('sets showDialog to false', async () => {
      await setup();
      component.showDialog = true;
      component.cancel();
      expect(component.showDialog).toBe(false);
    });

    it('emits the close event', async () => {
      await setup();
      const closeSpy = vi.fn();
      component.close.subscribe(closeSpy);
      component.cancel();
      expect(closeSpy).toHaveBeenCalledOnce();
    });

    it('can be called while showDialog is already false', async () => {
      await setup();
      component.showDialog = false;
      expect(() => component.cancel()).not.toThrow();
      expect(component.showDialog).toBe(false);
    });
  });

  // ─── submitForm() ─────────────────────────────────────────────────────────

  describe('submitForm()', () => {
    it('does nothing when form is invalid', async () => {
      await setup();
      const emitted: any[] = [];
      component.submit.subscribe(v => emitted.push(v));
      component.showDialog = true;
      component.submitForm(makeForm(false));
      expect(emitted).toHaveLength(0);
    });

    it('does not close dialog when form is invalid', async () => {
      await setup();
      component.showDialog = true;
      component.submitForm(makeForm(false));
      expect(component.showDialog).toBe(true);
    });

    it('does not call form.resetForm when invalid', async () => {
      await setup();
      const form = makeForm(false);
      component.submitForm(form);
      expect(form.resetForm).not.toHaveBeenCalled();
    });

    it('emits submit with current formData when valid', async () => {
      await setup();
      const emitted: any[] = [];
      component.submit.subscribe(v => emitted.push(v));
      component.formData = { name: 'Alice', email: 'alice@example.com' } as any;
      component.submitForm(makeForm(true));
      expect(emitted).toHaveLength(1);
      expect(emitted[0]).toEqual({ name: 'Alice', email: 'alice@example.com' });
    });

    it('sets showDialog to false on valid submission', async () => {
      await setup();
      component.showDialog = true;
      component.submitForm(makeForm(true));
      expect(component.showDialog).toBe(false);
    });

    it('calls form.resetForm on valid submission', async () => {
      await setup();
      const form = makeForm(true);
      component.submitForm(form);
      expect(form.resetForm).toHaveBeenCalledOnce();
    });

    it('emits different payload on successive valid submissions', async () => {
      await setup();
      const emitted: any[] = [];
      component.submit.subscribe(v => emitted.push(v));

      component.formData = { name: 'First' } as any;
      component.submitForm(makeForm(true));

      component.open(); // resets formData
      component.formData = { name: 'Second' } as any;
      component.submitForm(makeForm(true));

      expect(emitted[0]).toEqual({ name: 'First' });
      expect(emitted[1]).toEqual({ name: 'Second' });
    });
  });

  // ─── open → cancel full cycle ─────────────────────────────────────────────

  describe('open → cancel cycle', () => {
    it('opens then closes correctly', async () => {
      await setup();
      component.open();
      expect(component.showDialog).toBe(true);
      component.cancel();
      expect(component.showDialog).toBe(false);
    });
  });

  // ─── open → submitForm full cycle ────────────────────────────────────────

  describe('open → submitForm cycle', () => {
    it('opens, fills form, submits — emits payload and closes', async () => {
      await setup();
      const emitted: any[] = [];
      component.submit.subscribe(v => emitted.push(v));

      component.open();
      expect(component.showDialog).toBe(true);
      expect(component.formData).toEqual({});

      component.formData = { name: 'Bob', email: 'bob@test.com' } as any;
      component.submitForm(makeForm(true));

      expect(emitted[0]).toEqual({ name: 'Bob', email: 'bob@test.com' });
      expect(component.showDialog).toBe(false);
    });
  });
});
