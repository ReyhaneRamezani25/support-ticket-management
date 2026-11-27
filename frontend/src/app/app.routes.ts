import { Routes } from '@angular/router';
import { Login } from './features/auth/login/components/login/login';
import { authGuard } from './core/guards/auth-guard';
import { MainLayout } from './core/layout/main-layout/main-layout';
import { Dashboard } from './features/dashboard/components/dashboard/dashboard';
export const routes: Routes = [
    {path: 'login' , component: Login},
    {path:'' , component:MainLayout , canActivate:[authGuard] , children:[
        {path:'dashboard' , component: Dashboard},
        {path:'' , redirectTo: 'dashboard' , pathMatch: 'full'}
    ]},
    {path:'**' , redirectTo:'login'}
];
