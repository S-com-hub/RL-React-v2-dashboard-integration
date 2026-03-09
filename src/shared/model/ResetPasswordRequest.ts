export interface ResetPasswordRequestModel {
  email: string;
  userId: number;
  newPassword: string;
  userType?: string;
}
