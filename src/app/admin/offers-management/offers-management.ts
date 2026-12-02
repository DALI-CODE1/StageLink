import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { from } from 'rxjs';
import { supabase } from '../../core/supabase.client';

interface Offer {
  id: string;
  titre: string;
  domaine: string | null;
  ville: string | null;
  statut: string;
  created_at: string;
  companies: { nom: string } | null;
}

@Component({
  selector: 'app-offers-management',
  imports: [MatButtonModule, MatCardModule],
  templateUrl: './offers-management.html',
  styleUrl: './offers-management.css'
})
export class OffersManagement implements OnInit {
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  updating = false;
  errorMessage = '';
  offers: Offer[] = [];

  ngOnInit(): void {
    from(supabase.from('offers').select('*, companies(nom)').order('created_at', { ascending: false })).subscribe({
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

  statusLabel(statut: string): string {
    return statut === 'fermee' ? 'Closed' : 'Open';
  }

  closeOffer(offer: Offer): void {
    if (this.updating || offer.statut === 'fermee') {
      return;
    }
    this.updating = true;
    from(supabase.from('offers').update({ statut: 'fermee' }).eq('id', offer.id)).subscribe({
      next: ({ error }) => {
        this.updating = false;
        if (error) {
          this.errorMessage = error.message;
          this.cdr.detectChanges();
          return;
        }
        offer.statut = 'fermee';
        this.cdr.detectChanges();
      }
    });
  }

  deleteOffer(offer: Offer): void {
    if (this.updating || !confirm('Delete this offer? This cannot be undone.')) {
      return;
    }
    this.updating = true;
    from(supabase.from('offers').delete().eq('id', offer.id)).subscribe({
      next: ({ error }) => {
        this.updating = false;
        if (error) {
          this.errorMessage = error.message;
          this.cdr.detectChanges();
          return;
        }
        this.offers = this.offers.filter(o => o.id !== offer.id);
        this.cdr.detectChanges();
      }
    });
  }
}