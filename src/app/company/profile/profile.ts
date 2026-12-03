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
import { LanguageService } from "../../core/language.service";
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
  private lang = inject(LanguageService);

  loading = true;
  loadError = false;
  saving = false;
  savedMessage = "";
  errorMessage = "";
  statut = "";
  private userId = "";
  private companyId = "";

  secteurs = [
    { value: "IT", label: "company.sector.it" },
    { value: "Telecom", label: "company.sector.telecom" },
    { value: "Finance", label: "company.sector.finance" },
    { value: "Industrie", label: "company.sector.industry" },
    { value: "Sante", label: "company.sector.health" },
    { value: "Commerce", label: "company.sector.commerce" },
    { value: "Autre", label: "company.sector.other" },
  ];

  form = this.fb.group({
    nom: ["", Validators.required],
    secteur: ["", Validators.required],
    description: [""],
    ville: ["", Validators.required],
  });

  statutLabel(): string {
    const map: Record<string, string> = {
      en_attente: "company.status.pending",
      approuvee: "company.status.approved",
      bloquee: "company.status.blocked",
    };
    return this.lang.t(map[this.statut] ?? this.statut);
  }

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
            .from("companies")
            .select("*")
            .eq("user_id", this.userId)
            .maybeSingle(),
        ).subscribe({
          next: ({ data: company, error: companyError }) => {
            this.loading = false;
            if (companyError) {
              this.loadError = true;
              this.errorMessage = "company.loadError";
              this.cdr.detectChanges();
              return;
            }
            if (company) {
              this.companyId = company.id;
              this.statut = company.statut ?? "";
              this.form.patchValue({
                nom: company.nom ?? "",
                secteur: company.secteur ?? "",
                description: company.description ?? "",
                ville: company.ville ?? "",
              });
            }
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
    this.errorMessage = "company.loadError";
    this.cdr.detectChanges();
  }

  save(): void {
    if (this.form.invalid || !this.userId) {
      return;
    }
    this.saving = true;
    this.savedMessage = "";
    this.errorMessage = "";
    const { nom, secteur, description, ville } = this.form.value;
    const values = {
      nom: nom!,
      secteur: secteur!,
      description: description ?? "",
      ville: ville!,
    };
    const request = this.companyId
      ? supabase.from("companies").update(values).eq("id", this.companyId)
      : supabase.from("companies").insert({ ...values, user_id: this.userId });
    from(request).subscribe({
      next: ({ error }) => {
        this.saving = false;
        if (error) {
          this.errorMessage = "company.requestError";
        } else {
          this.savedMessage = "company.saved";
          if (!this.companyId) {
            this.statut = "en_attente";
          }
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.saving = false;
        this.errorMessage = "company.requestError";
        this.cdr.detectChanges();
      },
    });
  }
}
