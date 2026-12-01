import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login',
    loadComponent: () => import('./auth/login/login').then(m => m.Login) },
  { path: 'register',
    loadComponent: () => import('./auth/register/register').then(m => m.Register) },
  { path: 'student',
    loadChildren: () => import('./student/student.routes').then(m => m.STUDENT_ROUTES) },
  { path: 'company',
    loadChildren: () => import('./company/company.routes').then(m => m.COMPANY_ROUTES) },
  { path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES) },
  { path: '**',
    loadComponent: () => import('./shared/not-found/not-found').then(m => m.NotFound) },
];