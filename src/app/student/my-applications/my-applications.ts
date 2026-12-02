import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { from } from 'rxjs';
import { supabase } from '../../core/supabase.client';
import { isLateApplication } from '../../core/late-check';

interface Application {
  id: string;
  statut: string;
  created_at: string;
  offers: { titre: string; companies: { nom: string } | null } | null;
}

@Component({
  selector: 'app-my-applications',
  imports: [DatePipe, MatCardModule],
  templateUrl: './my-applications.html',
  styleUrl: './my-applications.css'
})
export class MyApplications implements OnInit {
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  errorMessage = '';
  applications: Application[] = [];
  private entretienDates = new Map<string, string>();

  ngOnInit(): void {
    from(supabase.auth.getSession()).subscribe({
      next: ({ data }) => {
        if (!data.session) {
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }
        from(supabase.from('applications').select('*, offers(titre, companies(nom))').eq('student_id', data.session.user.id).order('created_at', { ascending: false })).subscribe({
          next: ({ data: apps, error }) => {
            if (error) {
              this.loading = false;
              this.errorMessage = error.message;
              this.cdr.detectChanges();
              return;
            }
            this.applications = (apps ?? []) as Application[];
            const ids = this.applications.map(a => a.id);
            if (ids.length === 0) {
              this.loading = false;
              this.cdr.detectChanges();
              return;
            }
            from(supabase.from('status_history').select('application_id, statut, created_at').in('application_id', ids).eq('statut', 'entretien')).subscribe({
              next: ({ data: rows }) => {
                this.loading = false;
                (rows ?? []).forEach(r => this.entretienDates.set(r.application_id, r.created_at));
                this.cdr.detectChanges();
              }
            });
          }
        });
      }
    });
  }

  statusLabel(statut: string): string {
    switch (statut) {
      case 'envoyee': return 'Sent';
      case 'vue': return 'Viewed';
      case 'entretien': return 'Interview';
      case 'acceptee': return 'Accepted';
      case 'refusee': return 'Rejected';
      default: return statut;
    }
  }

  isLate(app: Application): boolean {
    return isLateApplication(app.statut, app.created_at, this.entretienDates.get(app.id) ?? null);
  }
}