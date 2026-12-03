import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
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
  date_limite: string | null;
  companies: { nom: string } | null;
}

@Component({
  selector: 'app-offers-list',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    TranslatePipe
  ],
  templateUrl: './offers-list.html',
  styleUrl: './offers-list.css'
})
export class OffersList implements OnInit {
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  errorMessage = '';
  offers: Offer[] = [];
  filteredOffers: Offer[] = [];

  domaines = [
    { value: 'Developpement Web', label: 'offers.domain.web' },
    { value: 'Developpement Mobile', label: 'offers.domain.mobile' },
    { value: 'Data / IA', label: 'offers.domain.data' },
    { value: 'Reseaux', label: 'offers.domain.networks' },
    { value: 'Cybersecurite', label: 'offers.domain.cybersecurity' },
    { value: 'Design UI/UX', label: 'offers.domain.design' }
  ];

  filters = this.fb.group({
    domaine: [''],
    ville: [''],
    duree: [''],
    type: ['']
  });

  ngOnInit(): void {
    this.loadOffers();
    this.filters.valueChanges.subscribe(() => this.applyFilters());
  }

  retryOffers(): void {
    this.loadOffers();
  }

  private loadOffers(): void {
    this.loading = true;
    this.errorMessage = '';
    from(supabase.from('offers').select('*, companies(nom)').eq('statut', 'ouverte').order('created_at', { ascending: false })).subscribe({
      next: ({ data, error }) => {
        this.loading = false;
        if (error) {
          this.errorMessage = 'offers.loadError';
        } else {
          this.offers = (data ?? []) as Offer[];
          this.filteredOffers = this.offers;
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'offers.loadError';
        this.cdr.detectChanges();
      }
    });
  }

  applyFilters(): void {
    const { domaine, ville, duree, type } = this.filters.value;
    this.filteredOffers = this.offers.filter(o =>
      (!domaine || o.domaine === domaine) &&
      (!type || o.type === type) &&
      (!ville || o.ville.toLowerCase().includes(ville.toLowerCase())) &&
      (!duree || o.duree.toLowerCase().includes(duree.toLowerCase()))
    );
    this.cdr.detectChanges();
  }

  clearFilters(): void {
    this.filters.reset({ domaine: '', ville: '', duree: '', type: '' });
  }
}