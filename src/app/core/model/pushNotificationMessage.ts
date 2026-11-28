export interface PushNotificationMessage {
	id?: number;
	name?: string;
	body?: string;
	imageUrl?: string;
	jsonData?: string;
	sentUserIds?: string;
	failUserIds?: string;
	isRead?: boolean;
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
