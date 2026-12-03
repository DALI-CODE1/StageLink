import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatChipsModule } from "@angular/material/chips";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { from } from "rxjs";
import { supabase } from "../../core/supabase.client";
import { TranslatePipe } from '../../core/translate.pipe';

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
  companies: {
    nom: string;
    secteur: string | null;
    description: string | null;
    ville: string | null;
  } | null;
}

@Component({
  selector: "app-offer-details",
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    TranslatePipe
  ],
  templateUrl: "./offer-details.html",
  styleUrl: "./offer-details.css",
})
export class OfferDetails implements OnInit {
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  loading = true;
  applying = false;
  errorMessage = "";
  savedMessage = "";
  offer: Offer | null = null;
  alreadyApplied = false;
  private userId = "";
  private cvUrl = "";
  studentSkills: string[] = [];

  form = this.fb.group({
    message: ["", Validators.required],
  });

  get isExpired(): boolean {
    if (!this.offer?.date_limite) {
      return false;
    }
    return (
      new Date(this.offer.date_limite) < new Date(new Date().toDateString())
    );
  }

  get canApply(): boolean {
    return (
      !!this.offer &&
      this.offer.statut === "ouverte" &&
      !this.isExpired &&
      !this.alreadyApplied &&
      this.cvUrl.length > 0
    );
  }

  matchedSkills(): string[] {
    if (!this.offer) {
      return [];
    }
    const mine = this.studentSkills.map((s) => s.toLowerCase().trim());
    return this.offer.competences.filter((s) =>
      mine.includes(s.toLowerCase().trim()),
    );
  }

  matchPercent(): number {
    if (!this.offer || this.offer.competences.length === 0) {
      return 100;
    }
    return Math.round(
      (this.matchedSkills().length / this.offer.competences.length) * 100,
    );
  }

  isMatched(skill: string): boolean {
    return this.studentSkills
      .map((s) => s.toLowerCase().trim())
      .includes(skill.toLowerCase().trim());
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get("id") ?? "";
    from(
      supabase
        .from("offers")
        .select("*, companies(nom, secteur, description, ville)")
        .eq("id", id)
        .maybeSingle(),
    ).subscribe({
      next: ({ data, error }) => {
        if (error) {
          this.loading = false;
          this.errorMessage = error.message;
          this.cdr.detectChanges();
          return;
        }
        if (!data) {
          this.loading = false;
          this.errorMessage = "Offer not found.";
          this.cdr.detectChanges();
          return;
        }
        this.offer = data as Offer;
        from(supabase.auth.getSession()).subscribe({
          next: ({ data: sessionData }) => {
            if (!sessionData.session) {
              this.loading = false;
              this.cdr.detectChanges();
              return;
            }
            this.userId = sessionData.session.user.id;
            from(
              supabase
                .from("student_profiles")
                .select("cv_url, competences")
                .eq("id", this.userId)
                .maybeSingle(),
            ).subscribe({
              next: ({ data: profile }) => {
                this.cvUrl = profile?.cv_url ?? '';
                this.studentSkills = profile?.competences ?? [];
                from(
                  supabase
                    .from("applications")
                    .select("id")
                    .eq("offer_id", id)
                    .eq("student_id", this.userId)
                    .maybeSingle(),
                ).subscribe({
                  next: ({ data: existing }) => {
                    this.loading = false;
                    this.alreadyApplied = !!existing;
                    this.cdr.detectChanges();
                  },
                });
              },
            });
          },
        });
      },
    });
  }

  apply(): void {
    if (this.form.invalid || !this.offer || !this.canApply) {
      return;
    }
    this.applying = true;
    this.errorMessage = "";
    from(
      supabase
        .from("applications")
        .insert({
          offer_id: this.offer.id,
          student_id: this.userId,
          message: this.form.value.message!,
          cv_url: this.cvUrl,
          statut: "envoyee",
        })
        .select()
        .single(),
    ).subscribe({
      next: ({ data, error }) => {
        if (error || !data) {
          this.applying = false;
          this.errorMessage =
            error?.message ?? "Something went wrong. Please try again.";
          this.cdr.detectChanges();
          return;
        }
        from(
          supabase
            .from("status_history")
            .insert({ application_id: data.id, statut: "envoyee" }),
        ).subscribe({
          next: () => {
            this.applying = false;
            this.alreadyApplied = true;
            this.savedMessage = "Application sent.";
            this.cdr.detectChanges();
          },
        });
      },
      error: () => {
        this.applying = false;
        this.errorMessage = "Something went wrong. Please try again.";
        this.cdr.detectChanges();
      },
    });
  }
}