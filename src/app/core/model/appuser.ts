export interface AppUser {
	id?: number;
	name?: string;
	email?: string;
	isActive?: boolean;
	mobile?: string;
	vendorId?: number;
	vendorName?: string;
	password?: string;
	photo?: string;
	gender?: string;
	genderLabel?: string;
	birthDate?: Date;
	lastLogin?: Date;
	importDataId?: number;
	defaultLanguage?: string;
	roleId?: number;
	roleName?: string;
	isAdmin?: boolean;
	createDate?: Date;
	updateDate?: Date;
	deleteDate?: Date;
	createById?: number;
	updateById?: number;
	deleteById?: number;
	isDelete?: boolean;
}
