export interface RoleDetail {
	id?: number;
	name?: string;
	roleId?: number;
	action?: string;
	actionName?: string;
	hideColumn?: string;
	hideColumnName?: string;
	status?: string;
	statusName?: string;
	dbStatus?: string;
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
