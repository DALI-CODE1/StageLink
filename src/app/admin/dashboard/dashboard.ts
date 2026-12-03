import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { from, Observable } from 'rxjs';
import { supabase } from '../../core/supabase.client';
import { TranslatePipe } from '../../core/translate.pipe';

@Component({
  selector: 'app-dashboard',
  imports: [MatButtonModule, MatCardModule, MatIconModule, TranslatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  errorMessage = '';

  students = 0;
  companies = 0;
  companiesPending = 0;
  companiesApproved = 0;
  companiesBlocked = 0;
  offers = 0;
  offersOpen = 0;
  offersClosed = 0;
  applications = 0;
  appSent = 0;
  appViewed = 0;
  appInterview = 0;
  appAccepted = 0;
  appRejected = 0;

  private loaded = 0;
  private total = 14;

  ngOnInit(): void {
    this.loadStats();
  }

  retryLoad(): void {
    this.loading = true;
    this.errorMessage = '';
    this.loaded = 0;
    this.loadStats();
  }

  private loadStats(): void {
    this.loadCount('profiles', 'role', 'etudiant', (n) => this.students = n);
    this.loadCount('companies', null, null, (n) => this.companies = n);
    this.loadCount('companies', 'statut', 'en_attente', (n) => this.companiesPending = n);
    this.loadCount('companies', 'statut', 'approuvee', (n) => this.companiesApproved = n);
    this.loadCount('companies', 'statut', 'bloquee', (n) => this.companiesBlocked = n);
    this.loadCount('offers', null, null, (n) => this.offers = n);
    this.loadCount('offers', 'statut', 'ouverte', (n) => this.offersOpen = n);
    this.loadCount('offers', 'statut', 'fermee', (n) => this.offersClosed = n);
    this.loadCount('applications', null, null, (n) => this.applications = n);
    this.loadCount('applications', 'statut', 'envoyee', (n) => this.appSent = n);
    this.loadCount('applications', 'statut', 'vue', (n) => this.appViewed = n);
    this.loadCount('applications', 'statut', 'entretien', (n) => this.appInterview = n);
    this.loadCount('applications', 'statut', 'acceptee', (n) => this.appAccepted = n);
    this.loadCount('applications', 'statut', 'refusee', (n) => this.appRejected = n);
  }

  private loadCount(table: string, column: string | null, value: string | null, set: (n: number) => void): void {
    let query = supabase.from(table).select('*', { count: 'exact', head: true });
    if (column && value) {
      query = query.eq(column, value);
    }
    (from(query) as Observable<{ count: number | null; error: { message: string } | null }>).subscribe({
      next: ({ count, error }) => {
        if (error) {
          this.errorMessage = 'admin.statsLoadError';
        } else {
          set(count ?? 0);
        }
        this.finishCount();
      },
      error: () => {
        this.errorMessage = 'admin.statsLoadError';
        this.finishCount();
      },
    });
  }

  private finishCount(): void {
    this.loaded++;
    if (this.loaded === this.total) {
      this.loading = false;
    }
    this.cdr.detectChanges();
  }
}