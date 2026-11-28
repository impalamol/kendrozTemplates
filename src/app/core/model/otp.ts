export interface Otp {
	id?: number;
	name?: string;
	mobileNo?: string;
	email?: string;
	otpNo?: string;
	expiryDate?: Date;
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
