import { Routes } from '@angular/router';

export const COMPANY_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'offers' },
  { path: 'profile',
    loadComponent: () => import('./profile/profile').then(m => m.Profile) },
  { path: 'offers',
    loadComponent: () => import('./my-offers/my-offers').then(m => m.MyOffers) },
  { path: 'offers/new',
    loadComponent: () => import('./add-offer/add-offer').then(m => m.AddOffer) },
  { path: 'offers/:id/edit',
    loadComponent: () => import('./add-offer/add-offer').then(m => m.AddOffer) },
  { path: 'offers/:id/applications',
    loadComponent: () => import('./applications-list/applications-list').then(m => m.ApplicationsList) },
  { path: 'applications/:id',
    loadComponent: () => import('./application-details/application-details').then(m => m.ApplicationDetails) },
];