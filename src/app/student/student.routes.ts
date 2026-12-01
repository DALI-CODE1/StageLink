import { Routes } from '@angular/router';

export const STUDENT_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'offers' },
  { path: 'profile',
    loadComponent: () => import('./profile/profile').then(m => m.Profile) },
  { path: 'offers',
    loadComponent: () => import('./offers-list/offers-list').then(m => m.OffersList) },
  { path: 'offers/:id',
    loadComponent: () => import('./offer-details/offer-details').then(m => m.OfferDetails) },
  { path: 'applications',
    loadComponent: () => import('./my-applications/my-applications').then(m => m.MyApplications) },
];