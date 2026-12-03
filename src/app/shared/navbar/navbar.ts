import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AuthService, Profile } from '../../core/auth.service';
import { AsyncPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ThemeService } from '../../core/theme.service';
import { TranslatePipe } from '../../core/translate.pipe';
import { LanguageService } from '../../core/language.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, MatButtonModule, MatToolbarModule, AsyncPipe, MatIconModule, TranslatePipe],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  theme = inject(ThemeService);
  lang = inject(LanguageService);

  profile: Profile | null = null;

  ngOnInit(): void {
    this.auth.profile$.subscribe(p => {
      this.profile = p;
      this.cdr.detectChanges();
    });
  }

  logout(): void {
    this.auth.signOut().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}