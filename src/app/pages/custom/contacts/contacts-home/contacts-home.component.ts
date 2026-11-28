import { Component, ElementRef, inject, computed, Inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { Contact, Vendor } from '../../../../core/model';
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
import { VendorsService } from '../../../../core/service/vendors.service';

export interface ContactInfoItem {
  icon: string;
  label: string;
  value: string;
  href?: string;
}

export interface ContactPageData {
  breadcrumbs: { label: string; link?: string }[];
  title: string;
  subtitle: string;
  formTitle: string;
  buttonText: string;
  infoTitle: string;
  infoItems: ContactInfoItem[];
}

@Component({
  selector: 'app-contacts-home',
  templateUrl: './contacts-home.component.html',  providers: [DialogService, ConfirmationService],
  standalone: true,
  imports: [SharedModule, FormsModule, ReactiveFormsModule]
})
export class ContactsHomeComponent extends HomeComponent<Contact> {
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
  private readonly vendorsService = inject(VendorsService);
  private readonly sanitizer = inject(DomSanitizer);
  // The store's own name from its web template; without one the title falls back to Kendroz.
  readonly brandName = computed(() => this.variantConfig.vendorName() || 'Kendroz Filters Pvt Ltd');
  mapUrl: SafeResourceUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
    'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d6635.755592246974!2d-117.887101!3d33.737976!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80dcdb956c823085%3A0xc74f843a1f1efdbc!2sSanta%20Ana%2C%20CA%2C%20USA!5e0!3m2!1sen!2sin!4v1765302381750!5m2!1sen!2sin'
  );

  // `time` is a fixed hour range (not translated, like a price); `day` and "Closed" are words - see template.
  hours = [
    { day: 'contact.dayMonFri', time: '9:00 AM - 6:00 PM' },
    { day: 'contact.daySaturday', time: '10:00 AM - 4:00 PM' },
    { day: 'contact.daySunday', time: 'contact.closed' },
  ];

  /** The store's social links (its About record); the icons are hidden when it has none. */
  readonly socialLinks = inject(StoreSocialLinks).links;

  // Labels below are i18n keys (rendered with `| translate`); `infoItems[].value` is real contact data and
  // stays literal regardless of UI language.
  contactData: ContactPageData = {
    breadcrumbs: [{ label: 'contact.breadcrumbHome', link: '/home' }, { label: 'contact.breadcrumbContact' }],
    title: 'contact.title',
    subtitle: 'contact.subtitle',
    formTitle: 'contact.formTitle',
    buttonText: 'contact.buttonText',
    infoTitle: 'contact.infoTitle',
    infoItems: [
      { icon: 'ri-map-pin-2-fill', label: 'contact.addressLabel', value: '2972 Westheimer Rd. Santa Ana, Illinois 85486' },
      { icon: 'ri-phone-fill', label: 'contact.contactNoLabel', value: '(217) 555-0113', href: 'tel:2175550113' },
      { icon: 'ri-whatsapp-fill', label: 'contact.whatsappLabel', value: '+91 98765 43210', href: 'https://wa.me/919876543210' },
      { icon: 'ri-mail-fill', label: 'contact.emailLabel', value: 'support@niranfilters.com', href: 'mailto:support@niranfilters.com' },
    ],
  };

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

    // Real contact details for the store open on this domain, else the demo content above stands.
    const vendorId = this.variantConfig.vendorId();
    if (vendorId) {
      this.vendorsService.get(String(vendorId)).subscribe((res: any) => this.applyVendor(res?.data ?? res));
    }
  }

  private applyVendor(vendor: Vendor): void {
    const address = [vendor.addressLine, vendor.city, vendor.state, vendor.pincode].filter(Boolean).join(', ');
    const [addressItem, phoneItem, whatsappItem, emailItem] = this.contactData.infoItems;

    if (address) addressItem.value = address;
    if (vendor.mobile) {
      const digits = vendor.mobile.replace(/\D/g, '');
      phoneItem.value = vendor.mobile;
      phoneItem.href = 'tel:' + digits;
      whatsappItem.value = vendor.mobile;
      whatsappItem.href = 'https://wa.me/' + digits;
    }
    if (vendor.email) {
      emailItem.value = vendor.email;
      emailItem.href = 'mailto:' + vendor.email;
    }
    if (address) {
      this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
        'https://maps.google.com/maps?q=' + encodeURIComponent(address) + '&output=embed'
      );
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

    const payload = this.contactForm.value;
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
