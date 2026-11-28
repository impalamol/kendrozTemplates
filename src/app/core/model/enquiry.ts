export interface Enquiry {
	id?: number;
	name?: string;
	email?: string;
	mobile?: string;
	location?: string;
	company?: string;
	role?: string;
	industrieId?: number;
	industrieName?: string;
	otherIndusrtri?: string;
	productId?: string;
	productName?: string;
	description?: string;
	enquiryType?: string;
	enquiryTypeLabel?: string;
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
