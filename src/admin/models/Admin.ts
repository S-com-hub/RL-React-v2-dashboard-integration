export interface AdminModel {
  username: string;
  password_hash: string;
  password_hash_confirm?: string;
  name?: string;
  email: string;
  ext?: string;
  userRole?: boolean;
  role?: string;
  personal_phone?: string;
  firstName?: string;
  lastName?: string;
  is_disabled?: any;
  is_active?: number;
  profile_image?: any;
}
