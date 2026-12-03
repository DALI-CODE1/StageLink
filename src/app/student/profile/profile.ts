import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { MatIconModule } from "@angular/material/icon";
import { from } from "rxjs";
import { supabase } from "../../core/supabase.client";
import { TranslatePipe } from '../../core/translate.pipe';

@Component({
  selector: "app-profile",
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    TranslatePipe
  ],
  templateUrl: "./profile.html",
  styleUrl: "./profile.css",
})
export class Profile implements OnInit {
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  loadError = false;
  saving = false;
  savedMessage = "";
  errorMessage = "";
  private userId = "";
  cvUrl = "";
  uploadingCv = false;

  specialites = [
    { value: "Developpement Web", label: "profile.specialty.web" },
    { value: "Developpement Mobile", label: "profile.specialty.mobile" },
    { value: "Data / IA", label: "profile.specialty.data" },
    { value: "Reseaux", label: "profile.specialty.networks" },
    { value: "Cybersecurite", label: "profile.specialty.cybersecurity" },
    { value: "Design UI/UX", label: "profile.specialty.design" },
    { value: "Autre", label: "profile.specialty.other" },
  ];
  niveaux = [
    { value: "1ere annee", label: "profile.level.firstYear" },
    { value: "2eme annee", label: "profile.level.secondYear" },
    { value: "3eme annee", label: "profile.level.thirdYear" },
    { value: "Licence", label: "profile.level.bachelor" },
    { value: "Master", label: "profile.level.master" },
    { value: "Ingenieur", label: "profile.level.engineering" },
  ];

  form = this.fb.group({
    specialite: ["", Validators.required],
    niveau: ["", Validators.required],
    competences: [""],
    ville: ["", Validators.required],
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  retryLoad(): void {
    this.loading = true;
    this.loadError = false;
    this.errorMessage = "";
    this.loadProfile();
  }

  private loadProfile(): void {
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
        this.userId = data.session.user.id;
        from(
          supabase
            .from("student_profiles")
            .select("*")
            .eq("id", this.userId)
            .maybeSingle(),
        ).subscribe({
          next: ({ data: profile, error: profileError }) => {
            this.loading = false;
            if (profileError) {
              this.loadError = true;
              this.errorMessage = "profile.loadError";
              this.cdr.detectChanges();
              return;
            }
            if (profile) {
              this.form.patchValue({
                specialite: profile.specialite ?? "",
                niveau: profile.niveau ?? "",
                competences: (profile.competences ?? []).join(", "),
                ville: profile.ville ?? "",
              });
            }
            this.cvUrl = profile?.cv_url ?? "";
            this.cdr.detectChanges();
          },
          error: () => this.showLoadError(),
        });
      },
      error: () => this.showLoadError(),
    });
  }

  private showLoadError(): void {
    this.loading = false;
    this.loadError = true;
    this.errorMessage = "profile.loadError";
    this.cdr.detectChanges();
  }

  save(): void {
    if (this.form.invalid || !this.userId) {
      return;
    }
    this.saving = true;
    this.savedMessage = "";
    this.errorMessage = "";
    const { specialite, niveau, competences, ville } = this.form.value;
    const skills = (competences ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    from(
      supabase.from("student_profiles").upsert({
        id: this.userId,
        specialite: specialite!,
        niveau: niveau!,
        competences: skills,
        ville: ville!,
        cv_url: this.cvUrl || undefined,
        updated_at: new Date().toISOString(),
      }),
    ).subscribe({
      next: ({ error }) => {
        this.saving = false;
        if (error) {
          this.errorMessage = "profile.requestError";
        } else {
          this.savedMessage = "profile.saved";
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.saving = false;
        this.errorMessage = "profile.requestError";
        this.cdr.detectChanges();
      },
    });
  }

  //cv upload

  onCvSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !this.userId) {
      return;
    }
    if (file.type !== "application/pdf") {
      this.errorMessage = "profile.pdfOnly";
      this.cdr.detectChanges();
      return;
    }
    this.uploadingCv = true;
    this.errorMessage = "";
    const path = `${this.userId}/cv-${Date.now()}.pdf`;
    from(
      supabase.storage
        .from("cvs")
        .upload(path, file, { upsert: true, contentType: "application/pdf" }),
    ).subscribe({
      next: ({ error }) => {
        if (error) {
          this.uploadingCv = false;
          this.errorMessage = "profile.requestError";
          this.cdr.detectChanges();
          return;
        }
        const { data } = supabase.storage.from("cvs").getPublicUrl(path);
        this.cvUrl = data.publicUrl;
        from(
          supabase
            .from("student_profiles")
            .upsert({
              id: this.userId,
              cv_url: this.cvUrl,
              updated_at: new Date().toISOString(),
            }),
        ).subscribe({
          next: ({ error: updateError }) => {
            this.uploadingCv = false;
            if (updateError) {
              this.errorMessage = "profile.requestError";
            } else {
              this.savedMessage = "profile.cvUploaded";
            }
            this.cdr.detectChanges();
          },
          error: () => {
            this.uploadingCv = false;
            this.errorMessage = "profile.requestError";
            this.cdr.detectChanges();
          },
        });
      },
      error: () => {
        this.uploadingCv = false;
        this.errorMessage = "profile.requestError";
        this.cdr.detectChanges();
      },
    });
  }
}