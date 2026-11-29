import { Routes } from '@angular/router';
import { Login } from './features/auth/login/components/login/login';
import { authGuard } from './core/guards/auth-guard';
import { MainLayout } from './core/layout/main-layout/main-layout';
import { Dashboard } from './features/dashboard/components/dashboard/dashboard';
import { employeeGuard } from './core/guards/employee-guard';
export const routes: Routes = [
    {path: 'login' , component: Login},
    {path:'' , component:MainLayout , canActivate:[authGuard] , children:[
        {path:'dashboard' , component: Dashboard},
        {path:'tickets/create' ,  loadComponent: () => import('./features/tickets/pages/create-ticket/create-ticket').then(m => m.CreateTicket) , canActivate:[employeeGuard]},
        {path: 'tickets/:id', loadComponent: () => import('./features/tickets/pages/ticket-details/ticket-details').then(m => m.TicketDetails),canActivate: [authGuard]},
        {path:'' , redirectTo: 'dashboard' , pathMatch: 'full'}
    ]},
    {path:'**' , redirectTo:'login'}
];
