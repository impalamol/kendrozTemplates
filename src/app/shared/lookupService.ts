import { Injectable, inject } from '@angular/core';
import * as services from '../core/service';
import { LookupServiceBase } from '../sharedBase/lookupService';
import { AppUsersService, BillingAddressesService, BlogCategoriesService, BlogsService, BuyOrdersService, CartsService, ContactsService, EnumDetailsService, HomesService, LeadershipsService, OrderDetailsService, OurVideosService, ProductFaqsService, ProductReviewsService, ConfigurationsService, VendorsService, OtpsService, WebTemplatesService, EnquiriesService, FaqsService, SubscribersService, SeosService, SchemaDetailsService, RoleDetailsService, RolesService, LimitedTimeSalesService, CategoriesService, AboutsService, TermConditionsService, PrivacyPoliciesService, ImageDocumentsService, WishListsService, GalleriesService, ClientCategoriesService, ForgetPasswordsService, PushNotificationMappersService, PushNotificationMessagesService, NotificationsService, Banner_HisService, Banner_MrsService, VendorConfigurationsService, VendorConfigurationDesignsService, BrandFeaturesService } from '../core/service';
import { ProductsService } from '../pages/custom/products/products.service';
import { BrandsService } from '../pages/user/brands/brands.service';
import { CollectionsService } from '../pages/user/collections/collections.service';
import { BannersService } from '../pages/custom/banners/banners.service';
import { TestimonialsService } from '../pages/user/testimonials/testimonials.service';
import { CouponsService } from '../pages/user/coupons/coupons.service';
import { OurClientsService } from '../pages/custom/ourClients/ourClients.service';

@Injectable({
  providedIn: 'root'
})
export class LookupService extends LookupServiceBase {
  private enumService = inject(EnumDetailsService);
  private appUsersService = inject(AppUsersService);
  private blogsService = inject(BlogsService);
  private blogCategoriesService = inject(BlogCategoriesService);
  private contactsService = inject(ContactsService);
  private homesService = inject(HomesService);
    private cartService = inject(CartsService);
    private billingAddressService = inject(BillingAddressesService);
    private buyOrderService = inject(BuyOrdersService);
    private orderDetailService = inject(OrderDetailsService);
    private leadershipService = inject(LeadershipsService);
    private ourVideoService = inject(OurVideosService);
    private productService = inject(ProductsService);
    private brandService = inject(BrandsService);
    private collectionService = inject(CollectionsService);
    private bannerService = inject(BannersService);
    private testimonialService = inject(TestimonialsService);
    private couponService = inject(CouponsService);
    private ourClientService = inject(OurClientsService);
    private productFaqService = inject(ProductFaqsService);
    private productReviewService = inject(ProductReviewsService);
    private configurationService = inject(ConfigurationsService);
    private vendorService = inject(VendorsService);
    private otpService = inject(OtpsService);
    private webTemplateService = inject(WebTemplatesService);
    private enquiryService = inject(EnquiriesService);
    private faqService = inject(FaqsService);
    private subscriberService = inject(SubscribersService);
    private seoService = inject(SeosService);
    private schemaDetailService = inject(SchemaDetailsService);
    private roleDetailService = inject(RoleDetailsService);
    private roleService = inject(RolesService);
    private limitedTimeSaleService = inject(LimitedTimeSalesService);
    private categoryService = inject(CategoriesService);
    private aboutService = inject(AboutsService);
    private termConditionService = inject(TermConditionsService);
    private privacyPolicyService = inject(PrivacyPoliciesService);
    private imageDocumentService = inject(ImageDocumentsService);
    private wishListService = inject(WishListsService);
    private galleryService = inject(GalleriesService);
    private clientCategoryService = inject(ClientCategoriesService);
    private forgetPasswordService = inject(ForgetPasswordsService);
    private pushNotificationMapperService = inject(PushNotificationMappersService);
    private pushNotificationMessageService = inject(PushNotificationMessagesService);
    private notificationService = inject(NotificationsService);
    private banner_HiService = inject(Banner_HisService);
    private banner_MrService = inject(Banner_MrsService);
    private vendorConfigurationService = inject(VendorConfigurationsService);
    private vendorConfigurationDesignService = inject(VendorConfigurationDesignsService);
    private brandFeatureService = inject(BrandFeaturesService);
  // <<add-service-constructor>>

  override getService(type: string) {
    let service: any = null;
    type = type[0].toLowerCase() + type.substring(1);
    switch (type) {
      case 'enumDetail':       service = this.enumService;           break;
      case 'appUser':          service = this.appUsersService;       break;
      case 'contact':          service = this.contactsService;       break;
      case 'home':             service = this.homesService;          break;
      case 'blog':             service = this.blogsService;          break;
      case 'blogCategory':     service = this.blogCategoriesService; break;

            case 'cart':
        service = this.cartService;
        break;
            case 'billingAddress':
        service = this.billingAddressService;
        break;
            case 'buyOrder':
        service = this.buyOrderService;
        break;
            case 'orderDetail':
        service = this.orderDetailService;
        break;
            case 'leadership':
        service = this.leadershipService;
        break;
            case 'ourVideo':
        service = this.ourVideoService;
        break;
            case 'product':
        service = this.productService;
        break;
            case 'brand':
        service = this.brandService;
        break;
            case 'collection':
        service = this.collectionService;
        break;
            case 'banner':
        service = this.bannerService;
        break;
            case 'testimonial':
        service = this.testimonialService;
        break;
            case 'coupon':
        service = this.couponService;
        break;
            case 'ourClient':
        service = this.ourClientService;
        break;
            case 'productFaq':
        service = this.productFaqService;
        break;
            case 'productReview':
        service = this.productReviewService;
        break;
            case 'configuration':
        service = this.configurationService;
        break;
            case 'vendor':
        service = this.vendorService;
        break;
            case 'otp':
        service = this.otpService;
        break;
            case 'webTemplate':
        service = this.webTemplateService;
        break;
            case 'enquiry':
        service = this.enquiryService;
        break;
            case 'faq':
        service = this.faqService;
        break;
            case 'subscriber':
        service = this.subscriberService;
        break;
            case 'seo':
        service = this.seoService;
        break;
            case 'schemaDetail':
        service = this.schemaDetailService;
        break;
            case 'roleDetail':
        service = this.roleDetailService;
        break;
            case 'role':
        service = this.roleService;
        break;
            case 'limitedTimeSale':
        service = this.limitedTimeSaleService;
        break;
            case 'category':
        service = this.categoryService;
        break;
            case 'about':
        service = this.aboutService;
        break;
            case 'termCondition':
        service = this.termConditionService;
        break;
            case 'privacyPolicy':
        service = this.privacyPolicyService;
        break;
            case 'imageDocument':
        service = this.imageDocumentService;
        break;
            case 'wishList':
        service = this.wishListService;
        break;
            case 'gallery':
        service = this.galleryService;
        break;
            case 'clientCategory':
        service = this.clientCategoryService;
        break;
            case 'forgetPassword':
        service = this.forgetPasswordService;
        break;
            case 'pushNotificationMapper':
        service = this.pushNotificationMapperService;
        break;
            case 'pushNotificationMessage':
        service = this.pushNotificationMessageService;
        break;
            case 'notification':
        service = this.notificationService;
        break;
            case 'banner_Hi':
        service = this.banner_HiService;
        break;
            case 'banner_Mr':
        service = this.banner_MrService;
        break;
            case 'vendorConfiguration':
        service = this.vendorConfigurationService;
        break;
            case 'vendorConfigurationDesign':
        service = this.vendorConfigurationDesignService;
        break;
            case 'brandFeature':
        service = this.brandFeatureService;
        break;
      // <<add-service>>
    }
    return service;
  }
}
