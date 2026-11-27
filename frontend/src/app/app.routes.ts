import { Routes } from '@angular/router';
import { Login } from './features/auth/login/components/login/login';
import { authGuard } from './core/guards/auth-guard';
export const routes: Routes = [
    {path: 'login' , component: Login}
];
