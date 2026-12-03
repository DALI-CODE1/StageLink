import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatRadioModule } from "@angular/material/radio";
import { MatSelectModule } from "@angular/material/select";
import { MatIconModule } from "@angular/material/icon";
import { from } from "rxjs";
import { supabase } from "../../core/supabase.client";
import { isLateApplication } from "../../core/late-check";
import { TranslatePipe } from '../../core/translate.pipe';

@Component({
  selector: "app-add-offer",
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    MatSelectModule,
    MatIconModule,
    TranslatePipe
  ],
  templateUrl: "./add-offer.html",
  styleUrl: "./add-offer.css",
})
export class AddOffer implements OnInit {
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = true;
  loadError = false;
  companyProfileMissing = false;
  saving = false;
  errorMessage = "";
  isEdit = false;
  private companyId = "";
  private offerId = "";
  private companyStatut = "";

  domaines = [
    { value: "Developpement Web", label: "offers.domain.web" },
    { value: "Developpement Mobile", label: "offers.domain.mobile" },
    { value: "Data / IA", label: "offers.domain.data" },
    { value: "Reseaux", label: "offers.domain.networks" },
    { value: "Cybersecurite", label: "offers.domain.cybersecurity" },
    { value: "Design UI/UX", label: "offers.domain.design" },
  ];

  form = this.fb.group({
    titre: ["", Validators.required],
    description: ["", Validators.required],
    domaine: ["", Validators.required],
    type: ["stage", Validators.required],
    competences: [""],
    duree: ["", Validators.required],
    ville: ["", Validators.required],
    nb_places: [1, [Validators.required, Validators.min(1)]],
    date_limite: [""],
  });

  ngOnInit(): void {
    this.offerId = this.route.snapshot.paramMap.get("id") ?? "";
    this.isEdit = this.offerId.length > 0;
    this.loadData();
  }

  retryLoad(): void {
    this.loading = true;
    this.loadError = false;
    this.companyProfileMissing = false;
    this.errorMessage = "";
    this.loadData();
  }

  private loadData(): void {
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
        from(
          supabase
            .from("companies")
            .select("id, statut")
            .eq("user_id", data.session.user.id)
            .maybeSingle(),
        ).subscribe({
          next: ({ data: company, error: companyError }) => {
            if (companyError) {
              this.showLoadError();
              return;
            }
            if (!company) {
              this.loading = false;
              this.companyProfileMissing = true;
              this.errorMessage = "addOffer.createCompanyProfile";
              this.cdr.detectChanges();
              return;
            }
            this.companyId = company.id;
            this.companyStatut = company.statut;
            if (!this.isEdit) {
              this.loading = false;
              this.cdr.detectChanges();
              return;
            }
            from(
              supabase
                .from("offers")
                .select("*")
                .eq("id", this.offerId)
                .maybeSingle(),
            ).subscribe({
              next: ({ data: offer, error: offerError }) => {
                this.loading = false;
                if (offerError) {
                  this.showLoadError();
                  return;
                }
                if (!offer) {
                  this.loadError = true;
                  this.errorMessage = "addOffer.offerNotFound";
                  this.cdr.detectChanges();
                  return;
                }
                this.form.patchValue({
                  titre: offer.titre ?? "",
                  description: offer.description ?? "",
                  domaine: offer.domaine ?? "",
                  type: offer.type ?? "stage",
                  competences: (offer.competences ?? []).join(", "),
                  duree: offer.duree ?? "",
                  ville: offer.ville ?? "",
                  nb_places: offer.nb_places ?? 1,
                  date_limite: offer.date_limite ?? "",
                });
                this.cdr.detectChanges();
              },
              error: () => this.showLoadError(),
            });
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
    this.errorMessage = "addOffer.loadError";
    this.cdr.detectChanges();
  }

  save(): void {
    if (this.form.invalid || !this.companyId) {
      return;
    }
    if (this.companyStatut !== "approuvee") {
      this.errorMessage = "addOffer.companyPending";
      this.cdr.detectChanges();
      return;
    }
    if (!this.isEdit) {
      this.checkLateThenSave();
      return;
    }
    this.doSave();
  }

  private checkLateThenSave(): void {
    this.saving = true;
    this.errorMessage = "";
    from(
      supabase.from("offers").select("id").eq("company_id", this.companyId),
    ).subscribe({
      next: ({ data: offers }) => {
        const offerIds = (offers ?? []).map((o) => o.id);
        if (offerIds.length === 0) {
          this.doSave();
          return;
        }
        from(
          supabase
            .from("applications")
            .select("id, statut, created_at")
            .in("offer_id", offerIds),
        ).subscribe({
          next: ({ data: apps }) => {
            const applications = apps ?? [];
            if (applications.length === 0) {
              this.doSave();
              return;
            }
            const appIds = applications.map((a) => a.id);
            from(
              supabase
                .from("status_history")
                .select("application_id, statut, created_at")
                .in("application_id", appIds)
                .eq("statut", "entretien"),
            ).subscribe({
              next: ({ data: rows }) => {
                const entretienDates = new Map<string, string>();
                (rows ?? []).forEach((r) =>
                  entretienDates.set(r.application_id, r.created_at),
                );
                const hasLate = applications.some((a) =>
                  isLateApplication(
                    a.statut,
                    a.created_at,
                    entretienDates.get(a.id) ?? null,
                  ),
                );
                if (hasLate) {
                  this.saving = false;
                  this.errorMessage = "addOffer.lateReply";
                  this.cdr.detectChanges();
                  return;
                }
                this.doSave();
              },
            });
          },
        });
      },
    });
  }

  private doSave(): void {
    this.saving = true;
    this.errorMessage = "";
    const {
      titre,
      description,
      domaine,
      type,
      competences,
      duree,
      ville,
      nb_places,
      date_limite,
    } = this.form.value;
    const skills = (competences ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    const values = {
      titre: titre!,
      description: description!,
      domaine: domaine!,
      type: type!,
      competences: skills,
      duree: duree!,
      ville: ville!,
      nb_places: nb_places!,
      date_limite: date_limite || null,
    };
    const request = this.isEdit
      ? supabase.from("offers").update(values).eq("id", this.offerId)
      : supabase
          .from("offers")
          .insert({ ...values, company_id: this.companyId });
    from(request).subscribe({
      next: ({ error }) => {
        this.saving = false;
        if (error) {
          this.errorMessage = "addOffer.saveError";
          this.cdr.detectChanges();
          return;
        }
        this.router.navigate(["/company/offers"]);
      },
      error: () => {
        this.saving = false;
        this.errorMessage = "addOffer.saveError";
        this.cdr.detectChanges();
      },
    });
  }
}
