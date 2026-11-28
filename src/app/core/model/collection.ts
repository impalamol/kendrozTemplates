export interface Collection {
	id?: number;
	name?: string;
	slug?: string;
	icon?: string;
	importDataId?: number;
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
