export interface IUser{
    id: number,
    fullName: string,
    email: string,
    role: 'admin' | 'support_agent' | 'employee',
    is_active: boolean,
}