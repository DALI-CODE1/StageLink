import { Injectable } from '@angular/core';
import { BehaviorSubject, from, Observable, tap } from 'rxjs';
import { AuthResponse } from '@supabase/supabase-js';
import { supabase } from './supabase.client';

export type Role = 'etudiant' | 'entreprise' | 'admin';

export interface Profile {
  id: string;
  nom: string;
  email: string;
  role: Role;
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private profileSubject = new BehaviorSubject<Profile | null>(null);
  profile$ = this.profileSubject.asObservable();

  constructor() {
    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        this.loadProfile(session.user.id);
      } else {
        this.profileSubject.next(null);
      }
    });
  }

  signUp(nom: string, email: string, password: string, role: 'etudiant' | 'entreprise'): Observable<AuthResponse> {
    return from(supabase.auth.signUp({
      email,
      password,
      options: { data: { nom, role } }
    })).pipe(
      tap(({ data }) => {
        if (data.user) {
          this.loadProfile(data.user.id);
        }
      })
    );
  }

  signIn(email: string, password: string): Observable<AuthResponse> {
    return from(supabase.auth.signInWithPassword({ email, password })).pipe(
      tap(({ data }) => {
        if (data.user) {
          this.loadProfile(data.user.id);
        }
      })
    );
  }

  signOut(): Observable<void> {
    return from(supabase.auth.signOut().then(() => {
      this.profileSubject.next(null);
    }));
  }

  getCurrentProfile(): Profile | null {
    return this.profileSubject.value;
  }

  isLoggedIn(): boolean {
    return this.profileSubject.value !== null;
  }

  private loadProfile(userId: string): void {
    from(supabase.from('profiles').select('*').eq('id', userId).single()).subscribe({
      next: ({ data }) => this.profileSubject.next(data as Profile),
      error: () => this.profileSubject.next(null)
    });
  }
}