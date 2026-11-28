export interface Notification {
	id?: number;
	name?: string;
	url?: string;
	validFrom?: Date;
	validTill?: Date;
	shortDescription?: string;
	description?: string;
	isActive?: boolean;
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
