import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { from } from 'rxjs';
import { supabase } from '../../core/supabase.client';
import { DatePipe } from '@angular/common';

interface Application {
  id: string;
  statut: string;
  created_at: string;
  offers: { titre: string; companies: { nom: string } | null } | null;
}

@Component({
  selector: 'app-my-applications',
  imports: [DatePipe,MatCardModule],
  templateUrl: './my-applications.html',
  styleUrl: './my-applications.css'
})
export class MyApplications implements OnInit {
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  errorMessage = '';
  applications: Application[] = [];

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
            this.loading = false;
            if (error) {
              this.errorMessage = error.message;
            } else {
              this.applications = (apps ?? []) as Application[];
            }
            this.cdr.detectChanges();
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
}