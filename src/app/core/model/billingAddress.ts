export interface BillingAddress {
	id?: number;
	name?: string;
	firstName?: string;
	lastName?: string;
	emailId?: string;
	mobile?: string;
	address?: string;
	addressLine2?: string;
	city?: string;
	state?: string;
	district?: string;
	pinCode?: string;
	isDefaultAddress?: boolean;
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
