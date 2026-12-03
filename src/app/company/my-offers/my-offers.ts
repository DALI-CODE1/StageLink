import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { from } from 'rxjs';
import { supabase } from '../../core/supabase.client';
import { TranslatePipe } from '../../core/translate.pipe';

interface Offer {
  id: string;
  titre: string;
  domaine: string;
  type: string;
  ville: string;
  duree: string;
  nb_places: number;
  statut: string;
  date_limite: string | null;
}

@Component({
  selector: 'app-my-offers',
  imports: [RouterLink, MatButtonModule, MatCardModule , TranslatePipe],
  templateUrl: './my-offers.html',
  styleUrl: './my-offers.css'
})
export class MyOffers implements OnInit {
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  errorMessage = '';
  offers: Offer[] = [];

  ngOnInit(): void {
    this.loadOffers();
  }

  loadOffers(): void {
    from(supabase.auth.getSession()).subscribe({
      next: ({ data }) => {
        if (!data.session) {
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }
        from(supabase.from('companies').select('id').eq('user_id', data.session.user.id).maybeSingle()).subscribe({
          next: ({ data: company }) => {
            if (!company) {
              this.loading = false;
              this.errorMessage = 'Create your company profile first.';
              this.cdr.detectChanges();
              return;
            }
            from(supabase.from('offers').select('*').eq('company_id', company.id).order('created_at', { ascending: false })).subscribe({
              next: ({ data, error }) => {
                this.loading = false;
                if (error) {
                  this.errorMessage = error.message;
                } else {
                  this.offers = (data ?? []) as Offer[];
                }
                this.cdr.detectChanges();
              }
            });
          }
        });
      }
    });
  }

  deleteOffer(id: string): void {
    if (!confirm('Delete this offer?')) {
      return;
    }
    from(supabase.from('offers').delete().eq('id', id)).subscribe({
      next: ({ error }) => {
        if (error) {
          this.errorMessage = error.message;
          this.cdr.detectChanges();
          return;
        }
        this.offers = this.offers.filter(o => o.id !== id);
        this.cdr.detectChanges();
      }
    });
  }
}