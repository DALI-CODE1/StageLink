import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { from } from 'rxjs';
import { supabase } from '../../core/supabase.client';

interface Offer {
  id: string;
  titre: string;
  description: string;
  domaine: string;
  type: string;
  competences: string[];
  duree: string;
  ville: string;
  nb_places: number;
  statut: string;
  date_limite: string | null;
  companies: { nom: string; secteur: string | null; description: string | null; ville: string | null } | null;
}

@Component({
  selector: 'app-offer-details',
  imports: [RouterLink, MatButtonModule, MatCardModule, MatChipsModule],
  templateUrl: './offer-details.html',
  styleUrl: './offer-details.css'
})
export class OfferDetails implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  loading = true;
  errorMessage = '';
  offer: Offer | null = null;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    from(supabase.from('offers').select('*, companies(nom, secteur, description, ville)').eq('id', id).maybeSingle()).subscribe({
      next: ({ data, error }) => {
        this.loading = false;
        if (error) {
          this.errorMessage = error.message;
        } else if (!data) {
          this.errorMessage = 'Offer not found.';
        } else {
          this.offer = data as Offer;
        }
        this.cdr.detectChanges();
      }
    });
  }
}