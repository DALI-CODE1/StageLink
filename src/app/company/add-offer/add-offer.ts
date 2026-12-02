import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { from } from 'rxjs';
import { supabase } from '../../core/supabase.client';

@Component({
  selector: 'app-add-offer',
  imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatRadioModule, MatSelectModule],
  templateUrl: './add-offer.html',
  styleUrl: './add-offer.css'
})
export class AddOffer implements OnInit {
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = true;
  saving = false;
  errorMessage = '';
  isEdit = false;
  private companyId = '';
  private offerId = '';

  domaines = ['Developpement Web', 'Developpement Mobile', 'Data / IA', 'Reseaux', 'Cybersecurite', 'Design UI/UX'];

  form = this.fb.group({
    titre: ['', Validators.required],
    description: ['', Validators.required],
    domaine: ['', Validators.required],
    type: ['stage', Validators.required],
    competences: [''],
    duree: ['', Validators.required],
    ville: ['', Validators.required],
    nb_places: [1, [Validators.required, Validators.min(1)]],
    date_limite: ['']
  });

  ngOnInit(): void {
    this.offerId = this.route.snapshot.paramMap.get('id') ?? '';
    this.isEdit = this.offerId.length > 0;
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
            this.companyId = company.id;
            if (!this.isEdit) {
              this.loading = false;
              this.cdr.detectChanges();
              return;
            }
            from(supabase.from('offers').select('*').eq('id', this.offerId).maybeSingle()).subscribe({
              next: ({ data: offer }) => {
                this.loading = false;
                if (offer) {
                  this.form.patchValue({
                    titre: offer.titre ?? '',
                    description: offer.description ?? '',
                    domaine: offer.domaine ?? '',
                    type: offer.type ?? 'stage',
                    competences: (offer.competences ?? []).join(', '),
                    duree: offer.duree ?? '',
                    ville: offer.ville ?? '',
                    nb_places: offer.nb_places ?? 1,
                    date_limite: offer.date_limite ?? ''
                  });
                }
                this.cdr.detectChanges();
              }
            });
          }
        });
      }
    });
  }

  save(): void {
    if (this.form.invalid || !this.companyId) {
      return;
    }
    this.saving = true;
    this.errorMessage = '';
    const { titre, description, domaine, type, competences, duree, ville, nb_places, date_limite } = this.form.value;
    const skills = (competences ?? '').split(',').map(s => s.trim()).filter(s => s.length > 0);
    const values = {
      titre: titre!,
      description: description!,
      domaine: domaine!,
      type: type!,
      competences: skills,
      duree: duree!,
      ville: ville!,
      nb_places: nb_places!,
      date_limite: date_limite || null
    };
    const request = this.isEdit
      ? supabase.from('offers').update(values).eq('id', this.offerId)
      : supabase.from('offers').insert({ ...values, company_id: this.companyId });
    from(request).subscribe({
      next: ({ error }) => {
        this.saving = false;
        if (error) {
          this.errorMessage = error.message;
          this.cdr.detectChanges();
          return;
        }
        this.router.navigate(['/company/offers']);
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Something went wrong. Please try again.';
        this.cdr.detectChanges();
      }
    });
  }
}