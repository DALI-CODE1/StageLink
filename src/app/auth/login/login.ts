import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { filter, take } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ChangeDetectorRef} from '@angular/core';
import { TranslatePipe } from '../../core/translate.pipe';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule,TranslatePipe],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  loading = false;
  errorMessage = '';

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  submit(): void {
    if (this.form.invalid) {
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    const { email, password } = this.form.value;
    this.auth.signIn(email!, password!).subscribe({
      next: ({ error }) => {
        if (error) {
          this.loading = false;
          this.errorMessage = 'Invalid email or password.';
          this.cdr.detectChanges();
          return;
        }
        this.auth.profile$.pipe(
          filter(profile => profile !== null),
          take(1)
        ).subscribe(profile => {
          this.loading = false;
          if (profile!.role === 'entreprise') {
            this.router.navigate(['/company/offers']);
          } else if (profile!.role === 'admin') {
            this.router.navigate(['/admin/dashboard']);
          } else {
            this.router.navigate(['/student/offers']);
          }
        });
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Something went wrong. Please try again.';
        this.cdr.detectChanges();
      }
    });
  }
}