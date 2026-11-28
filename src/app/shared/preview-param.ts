/**
 * The query param the admin's VendorConfigurationDesign "Preview" button opens the storefront with:
 * ?design=<base64 "random-vendorId">. Kept in its own file so helperService, the routes and VariantConfigService can
 * all use it without importing each other.
 */
export const PREVIEW_PARAM = 'design';
