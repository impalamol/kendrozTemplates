export interface WishList {
	id?: number;
	name?: string;
	productId?: number;
	appUserId?: number;
	slug?: string;
	image?: string;
	regularPrice?: number;
	salePrice?: number;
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
