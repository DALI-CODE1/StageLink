import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { from, map, of, switchMap } from 'rxjs';
import { supabase } from './supabase.client';

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  return from(supabase.auth.getSession()).pipe(
    switchMap(({ data }) => {
      if (!data.session) {
        return of(true);
      }
      return from(supabase.from('profiles').select('role').eq('id', data.session.user.id).single()).pipe(
        map(({ data: profile }) => {
          if (profile?.role === 'entreprise') {
            return router.createUrlTree(['/company/offers']);
          }
          if (profile?.role === 'admin') {
            return router.createUrlTree(['/admin/dashboard']);
          }
          return router.createUrlTree(['/student/offers']);
        })
      );
    })
  );
};