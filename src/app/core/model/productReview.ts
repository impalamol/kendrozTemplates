export interface ProductReview {
	id?: number;
	name?: string;
	productId?: number;
	appUserId?: number;
	rating?: number;
	comment?: string;
	isApproved?: boolean;
	isReject?: boolean;
	buyOrderId?: number;
	orderSubId?: number;
	image?: string;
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
