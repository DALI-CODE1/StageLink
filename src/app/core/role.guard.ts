import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { from, map, of, switchMap } from 'rxjs';
import { supabase } from './supabase.client';
import { Role } from './auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const expectedRole = route.data['role'] as Role;
  return from(supabase.auth.getSession()).pipe(
    switchMap(({ data }) => {
      if (!data.session) {
        return of(router.createUrlTree(['/login']));
      }
      return from(supabase.from('profiles').select('role').eq('id', data.session.user.id).single()).pipe(
        map(({ data: profile }) => profile?.role === expectedRole ? true : router.createUrlTree(['/login']))
      );
    })
  );
};