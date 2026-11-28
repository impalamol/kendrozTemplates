import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { authGuard } from './pages/auth/guard/authGuard.service';

export const routes: Routes = [
  // First visit lands on the home page. Whether it is viewable without logging in is decided by the
  // API (AuthenticationSettings:RequireLoginForWebsite): when login is required the home page's API
  // calls return 401 and the existing 401 handler sends the visitor to /login.
  // A function, not 'home': the server answers a string redirect with a fixed 302 to /home that drops the query
  // string, losing the admin's ?design=... preview param before the browser ever sees it.
  { path: '', redirectTo: ({ queryParams }) => inject(Router).createUrlTree(['/home'], { queryParams }), pathMatch: 'full' },
  // Fix #8: lazy-load LoginComponent so it stays out of the initial bundle
  { path: 'login', loadComponent: () => import('./pages/auth/login/login.component').then(m => m.LoginComponent) },
  // Login As User from the admin panel: the one-time code is in the URL fragment (see ImpersonateComponent).
  { path: 'impersonate', loadComponent: () => import('./pages/auth/impersonate/impersonate.component').then(m => m.ImpersonateComponent) },

  // Public/Custom routes
  { path: 'home', loadChildren: () => import('./pages/custom/homes/homes.routes') },
  { path: 'product', loadChildren: () => import('./pages/custom/products/products.routes') },
  { path: 'blogs', loadChildren: () => import('./pages/custom/blogs/blogs.routes') },
  { path: 'carts', canActivate: [authGuard], loadChildren: () => import('./pages/custom/carts/carts.routes') },
  { path: 'buyOrders', canActivate: [authGuard], loadChildren: () => import('./pages/custom/buyOrders/buyOrders.routes') },
  { path: 'privacy-policy', loadChildren: () => import('./pages/custom/privacyPolicies/privacyPolicies.routes') },
  { path: 'faqs', loadChildren: () => import('./pages/custom/faqs/faqs.routes') },
  { path: 'terms-conditions', loadChildren: () => import('./pages/custom/termConditions/termConditions.routes') },
  // { path: 'product', loadChildren: () => import('./pages/custom/products/products.routes') },
  { path: 'wishLists', canActivate: [authGuard], loadChildren: () => import('./pages/custom/wishLists/wishLists.routes') },
  { path: 'contacts', loadChildren: () => import('./pages/custom/contacts/contacts.routes') },
  { path: 'brands', loadChildren: () => import('./pages/custom/brands/brands.routes') },
  { path: 'collections', loadChildren: () => import('./pages/custom/collections/collections.routes') },


  // User/Admin routes
  { path: 'appUsers', canActivate: [authGuard], loadChildren: () => import('./pages/user/appUsers/appUsers.routes') },
  { path: 'importDatas', canActivate: [authGuard], loadChildren: () => import('./pages/user/importDatas/importDatas.routes') },
    { path: 'carts', canActivate: [authGuard], loadChildren: () => import('./pages/user/carts/carts.routes') },
  { path: 'billingAddresses', canActivate: [authGuard], loadChildren: () => import('./pages/user/billingAddresses/billingAddresses.routes') },
  { path: 'buyOrders', canActivate: [authGuard], loadChildren: () => import('./pages/user/buyOrders/buyOrders.routes') },
  { path: 'orderDetails', canActivate: [authGuard], loadChildren: () => import('./pages/user/orderDetails/orderDetails.routes') },
  { path: 'blogTests', canActivate: [authGuard], loadChildren: () => import('./pages/user/blogTests/blogTests.routes') },
  { path: 'leaderships', loadChildren: () => import('./pages/user/leaderships/leaderships.routes') },
  { path: 'ourVideos', loadChildren: () => import('./pages/user/ourVideos/ourVideos.routes') },
  { path: 'categories', loadChildren: () => import('./pages/custom/categories/categories.routes') },
  { path: 'collections', loadChildren: () => import('./pages/user/collections/collections.routes') },
  { path: 'banners', loadChildren: () => import('./pages/user/banners/banners.routes') },
  { path: 'testimonials', loadChildren: () => import('./pages/custom/testimonials/testimonials.routes') },
  { path: 'coupons', loadChildren: () => import('./pages/user/coupons/coupons.routes') },
  { path: 'enumDetails', loadChildren: () => import('./pages/user/enumDetails/enumDetails.routes') },
  { path: 'ourClients', loadChildren: () => import('./pages/user/ourClients/ourClients.routes') },
  { path: 'productFaqs', loadChildren: () => import('./pages/user/productFaqs/productFaqs.routes') },
  { path: 'productReviews', loadChildren: () => import('./pages/user/productReviews/productReviews.routes') },
  { path: 'configurations', loadChildren: () => import('./pages/user/configurations/configurations.routes') },
  { path: 'vendors', loadChildren: () => import('./pages/user/vendors/vendors.routes') },
  { path: 'otps', loadChildren: () => import('./pages/user/otps/otps.routes') },
  { path: 'webTemplates', loadChildren: () => import('./pages/user/webTemplates/webTemplates.routes') },
  { path: 'enquiries', loadChildren: () => import('./pages/user/enquiries/enquiries.routes') },
  { path: 'blogCategories', loadChildren: () => import('./pages/user/blogCategories/blogCategories.routes') },
  { path: 'subscribers', loadChildren: () => import('./pages/user/subscribers/subscribers.routes') },
  { path: 'seos', loadChildren: () => import('./pages/user/seos/seos.routes') },
  { path: 'schemaDetails', loadChildren: () => import('./pages/user/schemaDetails/schemaDetails.routes') },
  { path: 'roleDetails', loadChildren: () => import('./pages/user/roleDetails/roleDetails.routes') },
  { path: 'roles', loadChildren: () => import('./pages/user/roles/roles.routes') },
  { path: 'limitedTimeSales', loadChildren: () => import('./pages/user/limitedTimeSales/limitedTimeSales.routes') },
  { path: 'abouts', loadChildren: () => import('./pages/custom/abouts/abouts.routes') },
  { path: 'termConditions', loadChildren: () => import('./pages/custom/termConditions/termConditions.routes') },
  { path: 'privacyPolicies', loadChildren: () => import('./pages/custom/privacyPolicies/privacyPolicies.routes') },
  { path: 'imageDocuments', loadChildren: () => import('./pages/user/imageDocuments/imageDocuments.routes') },
  { path: 'galleries', loadChildren: () => import('./pages/user/galleries/galleries.routes') },
  { path: 'clientCategories', loadChildren: () => import('./pages/user/clientCategories/clientCategories.routes') },
  { path: 'forgetPasswords', loadChildren: () => import('./pages/user/forgetPasswords/forgetPasswords.routes') },
  { path: 'pushNotificationMappers', loadChildren: () => import('./pages/user/pushNotificationMappers/pushNotificationMappers.routes') },
  { path: 'pushNotificationMessages', loadChildren: () => import('./pages/user/pushNotificationMessages/pushNotificationMessages.routes') },
  { path: 'notifications', loadChildren: () => import('./pages/user/notifications/notifications.routes') },
  { path: 'banner_His', loadChildren: () => import('./pages/user/banner_His/banner_His.routes') },
  { path: 'banner_Mrs', loadChildren: () => import('./pages/user/banner_Mrs/banner_Mrs.routes') },
  { path: 'vendorConfigurations', loadChildren: () => import('./pages/user/vendorConfigurations/vendorConfigurations.routes') },
  { path: 'vendorConfigurationDesigns', loadChildren: () => import('./pages/user/vendorConfigurationDesigns/vendorConfigurationDesigns.routes') },
  { path: 'brandFeatures', loadChildren: () => import('./pages/custom/brandFeatures/brandFeatures.routes') },
// <<route-path-user>>
  // Must stay last: anything unmatched gets the 404 page.
  { path: '**', loadComponent: () => import('./pages/custom/not-found/not-found.component').then(m => m.NotFoundComponent) },
];

