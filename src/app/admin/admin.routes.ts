import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard) },
  { path: 'companies',
    loadComponent: () => import('./companies-management/companies-management').then(m => m.CompaniesManagement) },
  { path: 'offers',
    loadComponent: () => import('./offers-management/offers-management').then(m => m.OffersManagement) },
];