import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { from } from 'rxjs';
import { supabase } from '../../core/supabase.client';
import { LanguageService } from '../../core/language.service';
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
  imports: [RouterLink, MatButtonModule, MatCardModule, MatIconModule, TranslatePipe],
  templateUrl: './my-offers.html',
  styleUrl: './my-offers.css'
})
export class MyOffers implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private lang = inject(LanguageService);

  loading = true;
  errorMessage = '';
  deletedMessage = '';
  offers: Offer[] = [];

  ngOnInit(): void {
    this.loadOffers();
  }

  loadOffers(): void {
    this.loading = true;
    this.errorMessage = '';
    from(supabase.auth.getSession()).subscribe({
      next: ({ data, error }) => {
        if (error) {
          this.showLoadError();
          return;
        }
        if (!data.session) {
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }
        from(supabase.from('companies').select('id').eq('user_id', data.session.user.id).maybeSingle()).subscribe({
          next: ({ data: company, error: companyError }) => {
            if (companyError) {
              this.showLoadError();
              return;
            }
            if (!company) {
              this.loading = false;
              this.errorMessage = 'myOffers.createProfileFirst';
              this.cdr.detectChanges();
              return;
            }
            from(supabase.from('offers').select('*').eq('company_id', company.id).order('created_at', { ascending: false })).subscribe({
              next: ({ data, error }) => {
                this.loading = false;
                if (error) {
                  this.errorMessage = 'myOffers.loadError';
                } else {
                  this.offers = (data ?? []) as Offer[];
                }
                this.cdr.detectChanges();
              },
              error: () => this.showLoadError()
            });
          },
          error: () => this.showLoadError()
        });
      },
      error: () => this.showLoadError()
    });
  }

  private showLoadError(): void {
    this.loading = false;
    this.errorMessage = 'myOffers.loadError';
    this.cdr.detectChanges();
  }

  statusLabel(statut: string): string {
    const map: Record<string, string> = {
      ouverte: 'offers.status.open',
      fermee: 'offers.status.closed'
    };
    return this.lang.t(map[statut] ?? statut);
  }

  deleteOffer(id: string): void {
    if (!confirm(this.lang.t('myOffers.deleteConfirm'))) {
      return;
    }
    this.deletedMessage = '';
    this.errorMessage = '';
    from(supabase.from('offers').delete().eq('id', id)).subscribe({
      next: ({ error }) => {
        if (error) {
          this.errorMessage = 'myOffers.deleteError';
          this.cdr.detectChanges();
          return;
        }
        this.offers = this.offers.filter(o => o.id !== id);
        this.deletedMessage = 'myOffers.deleteSuccess';
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'myOffers.deleteError';
        this.cdr.detectChanges();
      }
    });
  }
}