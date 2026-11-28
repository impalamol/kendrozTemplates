export interface ForgetPassword {
	id?: number;
	name?: string;
	expiryDate?: Date;
	secretCode ?: string;
	emailId?: string;
	isActive?: boolean;
	appUserId?: number;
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
