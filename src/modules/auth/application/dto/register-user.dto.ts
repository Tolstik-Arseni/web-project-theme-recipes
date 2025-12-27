export interface RegisterUserDto {
  email: string;
  password: string;
  confirmPassword: string;
  username?: string;
}
