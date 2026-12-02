import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { from } from 'rxjs';
import { supabase } from '../../core/supabase.client';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  saving = false;
  savedMessage = '';
  errorMessage = '';
  statut = '';
  private userId = '';
  private companyId = '';

  secteurs = ['IT', 'Telecom', 'Finance', 'Industrie', 'Sante', 'Commerce', 'Autre'];

  form = this.fb.group({
    nom: ['', Validators.required],
    secteur: ['', Validators.required],
    description: [''],
    ville: ['', Validators.required]
  });

  statutLabel(): string {
    if (this.statut === 'approuvee') return 'Approved';
    if (this.statut === 'bloquee') return 'Blocked';
    if (this.statut === 'en_attente') return 'Pending approval';
    return '';
  }

  ngOnInit(): void {
    from(supabase.auth.getSession()).subscribe({
      next: ({ data }) => {
        if (!data.session) {
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }
        this.userId = data.session.user.id;
        from(supabase.from('companies').select('*').eq('user_id', this.userId).maybeSingle()).subscribe({
          next: ({ data: company }) => {
            this.loading = false;
            if (company) {
              this.companyId = company.id;
              this.statut = company.statut ?? '';
              this.form.patchValue({
                nom: company.nom ?? '',
                secteur: company.secteur ?? '',
                description: company.description ?? '',
                ville: company.ville ?? ''
              });
            }
            this.cdr.detectChanges();
          },
          error: () => {
            this.loading = false;
            this.errorMessage = 'Could not load your profile.';
            this.cdr.detectChanges();
          }
        });
      }
    });
  }

  save(): void {
    if (this.form.invalid || !this.userId) {
      return;
    }
    this.saving = true;
    this.savedMessage = '';
    this.errorMessage = '';
    const { nom, secteur, description, ville } = this.form.value;
    const values = {
      nom: nom!,
      secteur: secteur!,
      description: description ?? '',
      ville: ville!
    };
    const request = this.companyId
      ? supabase.from('companies').update(values).eq('id', this.companyId)
      : supabase.from('companies').insert({ ...values, user_id: this.userId });
    from(request).subscribe({
      next: ({ error }) => {
        this.saving = false;
        if (error) {
          this.errorMessage = error.message;
        } else {
          this.savedMessage = 'Profile saved.';
          if (!this.companyId) {
            this.statut = 'en_attente';
          }
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Something went wrong. Please try again.';
        this.cdr.detectChanges();
      }
    });
  }
}