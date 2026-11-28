export interface Faq {
	id?: number;
	name?: string;
	answer?: string;
	faqType?: number;
	faqTypeLabel?: string;
	sortOrder?: number;
	isActive?: boolean;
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
