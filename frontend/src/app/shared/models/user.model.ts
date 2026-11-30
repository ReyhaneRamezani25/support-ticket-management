export interface IUser{
    id: number,
    fullName: string,
    email: string,
    role: 'admin' | 'support_agent' | 'employee',
    is_active: boolean,
}

export interface ICreateUserRequest {
    full_name: string;
    email: string;
    password: string;
    role: IUser['role'];
}

export interface IDeleteUserResponse {
    message: string;
}