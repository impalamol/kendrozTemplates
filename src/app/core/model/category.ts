export interface Category {
	id?: number;
	name?: string;
	slug?: string;
	icon?: string;
	importDataId?: number;
	categoryId?: number;
	categoryName?: string;
	isParent?: boolean;
	isActive?: boolean;
	isShowHome?: boolean;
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
