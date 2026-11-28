export interface Coupon {
	id?: number;
	name?: string;
	couponCode?: string;
	discountType?: string;
	discountTypeLabel?: string;
	discount?: number;
	minBill?: number;
	maxDiscount?: number;
	validFrom?: Date;
	validTill?: Date;
	usageLimit?: string;
	isActive?: boolean;
	productName?: string;
	/** Where the coupon applies (comma-separated ids); empty in all = the whole cart. */
	productIds?: string;
	brandIds?: string;
	categoryIds?: string;
	collectionIds?: string;
	vendorId?: number;
	vendorName?: string;
	createDate?: Date;
	updateDate?: Date;
	deleteDate?: Date;
	createById?: number;
	updateById?: number;
	deleteById?: number;
	isDelete?: boolean;
}
