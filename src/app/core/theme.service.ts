import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private darkSubject = new BehaviorSubject<boolean>(this.loadInitial());
  isDark$ = this.darkSubject.asObservable();

  constructor() {
    this.apply(this.darkSubject.value);
  }

  toggle(): void {
    this.setDark(!this.darkSubject.value);
  }

  private setDark(dark: boolean): void {
    this.darkSubject.next(dark);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('stagelink-theme', dark ? 'dark' : 'light');
    }
    this.apply(dark);
  }

  private apply(dark: boolean): void {
    if (typeof document === 'undefined') {
      return;
    }
    document.documentElement.classList.toggle('dark-theme', dark);
  }

  private loadInitial(): boolean {
    if (typeof localStorage === 'undefined' || typeof window === 'undefined') {
      return false;
    }
    const saved = localStorage.getItem('stagelink-theme');
    if (saved) {
      return saved === 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}