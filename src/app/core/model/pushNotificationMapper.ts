export interface PushNotificationMapper {
	id?: number;
	name?: string;
	token?: string;
	appUserId?: number;
	lastUsedDate?: Date;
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
