import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { from, map } from 'rxjs';
import { supabase } from './supabase.client';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return from(supabase.auth.getSession()).pipe(
    map(({ data }) => data.session ? true : router.createUrlTree(['/login']))
  );
};