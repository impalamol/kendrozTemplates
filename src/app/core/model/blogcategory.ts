export interface BlogCategory {
	id?: number;
	name?: string;
	slug?: string;
	icon?: string;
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
