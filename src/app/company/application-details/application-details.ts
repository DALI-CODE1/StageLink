import { DatePipe } from "@angular/common";
import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatIconModule } from "@angular/material/icon";
import { from } from "rxjs";
import { supabase } from "../../core/supabase.client";
import { isLateApplication } from "../../core/late-check";
import { LanguageService } from "../../core/language.service";
import { TranslatePipe } from '../../core/translate.pipe';

interface Application {
  id: string;
  offer_id: string;
  student_id: string;
  message: string;
  cv_url: string | null;
  statut: string;
  created_at: string;
  offers: { titre: string } | null;
  profiles: { nom: string; email: string } | null;
}

interface StudentProfile {
  specialite: string | null;
  niveau: string | null;
  ville: string | null;
  competences: string[];
}

interface HistoryRow {
  id: string;
  statut: string;
  created_at: string;
}

@Component({
  selector: "app-application-details",
  imports: [DatePipe, RouterLink, MatButtonModule, MatCardModule, MatIconModule, TranslatePipe],
  templateUrl: "./application-details.html",
  styleUrl: "./application-details.css",
})
export class ApplicationDetails implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  private lang = inject(LanguageService);

  loading = true;
  loadError = false;
  updating = false;
  errorMessage = "";
  statusMessage = "";
  application: Application | null = null;
  studentProfile: StudentProfile | null = null;
  history: HistoryRow[] = [];
  private applicationId = "";

  ngOnInit(): void {
    this.applicationId = this.route.snapshot.paramMap.get("id") ?? "";
    this.loadData();
  }

  retryLoad(): void {
    this.loading = true;
    this.loadError = false;
    this.errorMessage = "";
    this.application = null;
    this.studentProfile = null;
    this.history = [];
    this.loadData();
  }

  private loadData(): void {
    from(
      supabase
        .from("applications")
        .select("*, offers(titre), profiles(nom, email)")
        .eq("id", this.applicationId)
        .maybeSingle(),
    ).subscribe({
      next: ({ data, error }) => {
        if (error || !data) {
          this.showLoadError(error ? "appDetails.loadError" : "appDetails.notFound");
          return;
        }
        this.application = data as Application;
        from(
          supabase
            .from("student_profiles")
            .select("*")
            .eq("id", this.application.student_id)
            .maybeSingle(),
        ).subscribe({
          next: ({ data: profile, error: profileError }) => {
            if (profileError) {
              this.showLoadError("appDetails.loadError");
              return;
            }
            this.studentProfile = profile as StudentProfile | null;
            from(
              supabase
                .from("status_history")
                .select("*")
                .eq("application_id", this.applicationId)
                .order("created_at", { ascending: true }),
            ).subscribe({
              next: ({ data: rows, error: historyError }) => {
                if (historyError) {
                  this.showLoadError("appDetails.loadError");
                  return;
                }
                this.loading = false;
                this.history = (rows ?? []) as HistoryRow[];
                this.cdr.detectChanges();
              },
              error: () => this.showLoadError("appDetails.loadError"),
            });
          },
          error: () => this.showLoadError("appDetails.loadError"),
        });
      },
      error: () => this.showLoadError("appDetails.loadError"),
    });
  }

  private showLoadError(message: string): void {
    this.loading = false;
    this.loadError = true;
    this.errorMessage = message;
    this.cdr.detectChanges();
  }

  statusLabel(statut: string): string {
    const map: Record<string, string> = {
      envoyee: "apps.status.sent",
      vue: "apps.status.viewed",
      entretien: "apps.status.interview",
      acceptee: "apps.status.accepted",
      refusee: "apps.status.rejected",
    };
    return this.lang.t(map[statut] ?? statut);
  }

  specialtyLabel(value: string): string {
    const map: Record<string, string> = {
      "Developpement Web": "profile.specialty.web",
      "Developpement Mobile": "profile.specialty.mobile",
      "Data / IA": "profile.specialty.data",
      Reseaux: "profile.specialty.networks",
      Cybersecurite: "profile.specialty.cybersecurity",
      "Design UI/UX": "profile.specialty.design",
      Autre: "profile.specialty.other",
    };
    return this.lang.t(map[value] ?? value);
  }

  levelLabel(value: string): string {
    const map: Record<string, string> = {
      "1ere annee": "profile.level.firstYear",
      "2eme annee": "profile.level.secondYear",
      "3eme annee": "profile.level.thirdYear",
      Licence: "profile.level.bachelor",
      Master: "profile.level.master",
      Ingenieur: "profile.level.engineering",
    };
    return this.lang.t(map[value] ?? value);
  }

  isLate(): boolean {
    if (!this.application) {
      return false;
    }
    const entretienRow = this.history.find((h) => h.statut === "entretien");
    return isLateApplication(
      this.application.statut,
      this.application.created_at,
      entretienRow?.created_at ?? null,
    );
  }

  get isFinal(): boolean {
    return (
      this.application?.statut === "acceptee" ||
      this.application?.statut === "refusee"
    );
  }

  onCvClick(): void {
    if (this.application?.statut === "envoyee") {
      this.changeStatus("vue");
    }
  }

  changeStatus(newStatus: string): void {
    if (
      !this.application ||
      this.updating ||
      this.application.statut === newStatus
    ) {
      return;
    }
    if (
      newStatus === "refusee" &&
      !confirm(this.lang.t("appDetails.rejectConfirm"))
    ) {
      return;
    }
    this.updating = true;
    this.errorMessage = "";
    this.statusMessage = "";
    const appId = this.application.id;
    from(
      supabase
        .from("applications")
        .update({ statut: newStatus })
        .eq("id", appId),
    ).subscribe({
      next: ({ error }) => {
        if (error) {
          this.updating = false;
          this.errorMessage = "appDetails.updateError";
          this.cdr.detectChanges();
          return;
        }
        from(
          supabase
            .from("status_history")
            .insert({ application_id: appId, statut: newStatus }),
        ).subscribe({
          next: () => {
            this.updating = false;
            if (this.application) {
              this.application.statut = newStatus;
              this.history = [
                ...this.history,
                {
                  id: `temp-${Date.now()}`,
                  statut: newStatus,
                  created_at: new Date().toISOString(),
                },
              ];
            }
            this.statusMessage = "appDetails.statusUpdated";
            this.cdr.detectChanges();
          },
        });
      },
      error: () => {
        this.updating = false;
        this.errorMessage = "appDetails.updateError";
        this.cdr.detectChanges();
      },
    });
  }
}
