export interface UserModelDTO {
  id: string;
  username: string;
  email: string;
  role?: 'admin' | 'user';
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
