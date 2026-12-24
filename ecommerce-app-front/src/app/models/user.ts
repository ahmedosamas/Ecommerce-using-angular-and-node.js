export interface IUser {
  _id?: string;
  name: string;
  email: string;
  password: string;
  role: string;
  image?: string;
  isConfirmed?: boolean;
  isDeleted: boolean;
  confirmOTP: string;
  resetToken: string;
  createdAt: Date;
  updatedAt: Date;
}
