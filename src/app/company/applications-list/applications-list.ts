import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { from } from 'rxjs';
import { supabase } from '../../core/supabase.client';

interface Application {
  id: string;
  statut: string;
  created_at: string;
  profiles: { nom: string; email: string } | null;
}

@Component({
  selector: 'app-applications-list',
  imports: [DatePipe, RouterLink, MatButtonModule, MatCardModule],
  templateUrl: './applications-list.html',
  styleUrl: './applications-list.css'
})
export class ApplicationsList implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  loading = true;
  errorMessage = '';
  offerTitle = '';
  applications: Application[] = [];

  ngOnInit(): void {
    const offerId = this.route.snapshot.paramMap.get('id') ?? '';
    from(supabase.from('offers').select('titre').eq('id', offerId).maybeSingle()).subscribe({
      next: ({ data: offer }) => {
        this.offerTitle = offer?.titre ?? '';
        from(supabase.from('applications').select('*, profiles(nom, email)').eq('offer_id', offerId).order('created_at', { ascending: false })).subscribe({
          next: ({ data, error }) => {
            this.loading = false;
            if (error) {
              this.errorMessage = error.message;
            } else {
              this.applications = (data ?? []) as Application[];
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