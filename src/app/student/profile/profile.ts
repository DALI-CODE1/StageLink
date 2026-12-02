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
  private userId = '';

  specialites = ['Developpement Web', 'Developpement Mobile', 'Data / IA', 'Reseaux', 'Cybersecurite', 'Design UI/UX', 'Autre'];
  niveaux = ['1ere annee', '2eme annee', '3eme annee', 'Licence', 'Master', 'Ingenieur'];

  form = this.fb.group({
    specialite: ['', Validators.required],
    niveau: ['', Validators.required],
    competences: [''],
    ville: ['', Validators.required]
  });

  ngOnInit(): void {
    from(supabase.auth.getSession()).subscribe({
      next: ({ data }) => {
        if (!data.session) {
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }
        this.userId = data.session.user.id;
        from(supabase.from('student_profiles').select('*').eq('id', this.userId).maybeSingle()).subscribe({
          next: ({ data: profile }) => {
            this.loading = false;
            if (profile) {
              this.form.patchValue({
                specialite: profile.specialite ?? '',
                niveau: profile.niveau ?? '',
                competences: (profile.competences ?? []).join(', '),
                ville: profile.ville ?? ''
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
    const { specialite, niveau, competences, ville } = this.form.value;
    const skills = (competences ?? '').split(',').map(s => s.trim()).filter(s => s.length > 0);
    from(supabase.from('student_profiles').upsert({
      id: this.userId,
      specialite: specialite!,
      niveau: niveau!,
      competences: skills,
      ville: ville!,
      updated_at: new Date().toISOString()
    })).subscribe({
      next: ({ error }) => {
        this.saving = false;
        if (error) {
          this.errorMessage = error.message;
        } else {
          this.savedMessage = 'Profile saved.';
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