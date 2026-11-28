import { IUser } from './user.model';

export interface ILoginRequest{
    email: string,
    password: string
}

export interface IAuthResponse {
    access_token: string;
    token_type: string;
    user: IUser;
}

export interface IChangePasswordRequest {
    current_password: string;
    new_password: string;
}

export interface IChangePasswordResponse {
    message: string;
}