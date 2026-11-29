import { Component, ElementRef, inject, computed, Inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { Contact, Vendor, About } from '../../../../core/model';
import { ContactsService } from '../contacts.service';
import { ContactsViewDialogComponent } from '../contacts-view/contacts-view.component';
import { HelperService } from '../../../../shared/helperService';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ContactStore } from '../contacts.store';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { VariantStore } from '../../../../variant.store';
import { TranslateService } from '@ngx-translate/core';
import { VariantConfigService } from '../../../../variant-config.service';
import { StoreSocialLinks } from '../../../../shared/store-social-links';
import { AboutStore } from '../../abouts/abouts.store';

export interface ContactInfoItem {
  icon: string;
  label: string;
  value: string;
  href?: string;
  /** `value` is an i18n key ("View on map") rather than real contact data. */
  translateValue?: boolean;
  /** Opens in a new tab (WhatsApp, maps). */
  external?: boolean;
}

export interface ContactPageData {
  breadcrumbs: { label: string; link?: string }[];
  title: string;
  subtitle: string;
  formTitle: string;
  buttonText: string;
  infoTitle: string;
}

@Component({
  selector: 'app-contacts-list',
  templateUrl: './contacts-list.component.html',
  providers: [DialogService, ConfirmationService],
  standalone: true,
  imports: [SharedModule, FormsModule, ReactiveFormsModule]
})
export class ContactsListComponent extends HomeComponent<Contact> {
  contactForm!: FormGroup;
  isSubmitting = false;
  showDialog = false;
  dialogMessage = '';
  isBrowser: boolean = false;

  typeName = 'contact';
  htmlHeaderData: any = {};
  readonly store = inject(ContactStore);
  readonly variantStore = inject(VariantStore);
  private readonly variantConfig = inject(VariantConfigService);
  private readonly aboutStore = inject(AboutStore);
  private readonly sanitizer = inject(DomSanitizer);
  // The store's own name from its web template; without one the title falls back to Kendroz.
  readonly brandName = computed(() => this.variantConfig.vendorName() || 'Kendroz Filters Pvt Ltd'); // same fallback as header/footer

  // `time` is a fixed hour range (not translated, like a price); `day` and "Closed" are words - see template.
  hours = [
    { day: 'contact.dayMonFri', time: '9:00 AM - 6:00 PM' },
    { day: 'contact.daySaturday', time: '10:00 AM - 4:00 PM' },
    { day: 'contact.daySunday', time: 'contact.closed' },
  ];

  /** The store's social links (its About record); the icons are hidden when it has none. */
  readonly socialLinks = inject(StoreSocialLinks).links;

  // Labels below are i18n keys (rendered with `| translate`).
  contactData: ContactPageData = {
    breadcrumbs: [{ label: 'contact.breadcrumbHome', link: '/home' }, { label: 'contact.breadcrumbContact' }],
    title: 'contact.title',
    subtitle: 'contact.subtitle',
    formTitle: 'contact.formTitle',
    buttonText: 'contact.buttonText',
    infoTitle: 'contact.infoTitle',
  };

  /** This store's active About record (address, mobile, map link) - preferred over the Vendor record. */
  private readonly about = computed(() =>
    (this.aboutStore.list.entities() as About[] | undefined)?.find((a) => a.isActive !== false) ?? null);

  /** The public VendorConfiguration/GetByDomain record (unlike Vendor/GetById, never 401s an anonymous visitor). */
  private readonly vendor = computed<Vendor | null>(() => this.variantConfig.vendor());

  private readonly address = computed(() => {
    const v = this.vendor();
    return clean(this.about()?.address)
      || [v?.addressLine, v?.city, v?.state, v?.pincode].map(clean).filter(Boolean).join(', ');
  });

  /** The store's real contact details; a detail it has not filled in is left out, never shown as demo data. */
  readonly infoItems = computed<ContactInfoItem[]>(() => {
    const items: ContactInfoItem[] = [];
    const address = this.address();
    const mobile = clean(this.about()?.mobile) || clean(this.vendor()?.mobile);
    const email = clean(this.vendor()?.email);

    if (address) items.push({ icon: 'ri-map-pin-2-fill', label: 'contact.addressLabel', value: address });
    if (mobile) {
      const digits = mobile.replace(/\D/g, '');
      // A bare 10-digit number is Indian; wa.me needs the country code.
      const waDigits = digits.length === 10 ? '91' + digits : digits;
      items.push({ icon: 'ri-phone-fill', label: 'contact.contactNoLabel', value: mobile, href: 'tel:' + digits });
      items.push({ icon: 'ri-whatsapp-fill', label: 'contact.whatsappLabel', value: mobile, href: 'https://wa.me/' + waDigits, external: true });
    }
    if (email) items.push({ icon: 'ri-mail-fill', label: 'contact.emailLabel', value: email, href: 'mailto:' + email });
    return items;
  });

  /** Embedded map of the store's address; null (map hidden) when the store has no address. */
  readonly mapUrl = computed<SafeResourceUrl | null>(() => {
    const address = this.address();
    return address
      ? this.sanitizer.bypassSecurityTrustResourceUrl('https://maps.google.com/maps?q=' + encodeURIComponent(address) + '&output=embed')
      : null;
  });

  private readonly fieldLabels: Record<string, string> = {
    name: 'contact.fields.name',
    email: 'contact.fields.email',
    mobile: 'contact.fields.mobile',
    city: 'contact.fields.city',
    state: 'contact.fields.state',
    message: 'contact.fields.message',
  };

  private readonly translate = inject(TranslateService);

  constructor(
    public override dialogService: DialogService,
    public router: Router,
    public override confirmationService: ConfirmationService,
    public contactsService: ContactsService,
    public override helperService: HelperService,
    public override elementRef: ElementRef,
    private formBuilder: FormBuilder,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) {
    super(contactsService, elementRef);
    this.setStore(this.store);
    this.currentRoute = 'contacts';
    this.isBrowser = isPlatformBrowser(this.platformId);

    // Contact details of the store open on this domain. vendor() already reflects the current domain's
    // record via VariantConfigService (loaded at app start); only About needs its own fetch here.
    const vendorId = this.variantConfig.vendorId();
    if (vendorId) {
      this.aboutStore.loadList({ vendorId });
    }
  }

  getComponentForDialog(type: string) {
    return ContactsViewDialogComponent;
  }

  getDialogHeaderText(item: Contact, type: string) {
    let headerText = '';
    switch (type) {
      case 'pop_edit':
        headerText = 'Edit AppContact';
        break;
      case 'pop_add':
        headerText = 'Add new AppContact';
        break;
      case 'pop_view':
        headerText = 'View AppContact';
        break;
    }
    return headerText;
  }

  override prepareDynamicHtmlData() {
    this.htmlHeaderData = {
      total: this.listHomeCommonData.summaryData[0].total,
      avgNo: this.listHomeCommonData.summaryData[0].avgNo,
      maxNo: this.listHomeCommonData.summaryData[0].maxNo,
      minNo: this.listHomeCommonData.summaryData[0].minNo,
    }
  }

  override ngOnInit() {
    this.contactForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      city: ['', Validators.required],
      state: ['', Validators.required],
      message: ['', [Validators.required, Validators.minLength(5)]],
    });
  }

  get f() {
    return this.contactForm.controls;
  }

  showError(field: string): boolean {
    const control = this.contactForm.get(field);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  errorText(field: string): string {
    const errors = this.contactForm.get(field)?.errors;
    const label = this.translate.instant(this.fieldLabels[field] ?? field);
    if (!errors) return '';
    if (errors['required']) return this.translate.instant('contact.errors.required', { label });
    if (errors['email']) return this.translate.instant('contact.errors.invalidEmail');
    if (field === 'mobile') return this.translate.instant('contact.errors.invalidPhone');
    if (errors['minlength']) return this.translate.instant('contact.errors.minLength', { label, length: errors['minlength'].requiredLength });
    return this.translate.instant('contact.errors.invalid', { label });
  }

  submitForm() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    if (this.isSubmitting) return;

    const payload: Contact = { ...this.contactForm.value, vendorId: this.variantConfig.vendorId() ?? undefined };
    this.isSubmitting = true;

    this.contactsService.addData(payload).subscribe({
      next: () => {
        this.dialogMessage = '';
        this.showDialog = true;
        this.contactForm.reset();
      },
      error: () => {
        this.isSubmitting = false;
        this.dialogMessage = this.translate.instant('contact.failedToSend');
        this.showDialog = true;
      },
      complete: () => (this.isSubmitting = false),
    });
  }

  closeDialog() {
    this.showDialog = false;
    if (!this.dialogMessage) {
      this.router.navigate(['/home']);
    }
  }
}

/** Trimmed text, '' for empty or the literal "null" some records store. */
function clean(value: string | null | undefined): string {
  const text = (value ?? '').trim();
  return text.toLowerCase() === 'null' ? '' : text;
}
