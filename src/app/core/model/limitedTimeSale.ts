export interface LimitedTimeSale {
	id?: number;
	name?: string;
	startDate?: string;
	endDate?: string;
	sku?: string;
	regularPrice?: number;
	salePrice?: number;
	upToDiscount?: number;
	minQty?: number;
	importDataId?: number;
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
