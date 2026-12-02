import { DatePipe } from "@angular/common";
import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { MatCardModule } from "@angular/material/card";
import { from } from "rxjs";
import { supabase } from "../../core/supabase.client";
import { isLateApplication } from "../../core/late-check";
import { LanguageService } from "../../core/language.service";
import { TranslatePipe } from '../../core/translate.pipe';

interface Application {
  id: string;
  statut: string;
  created_at: string;
  offers: { titre: string; companies: { nom: string } | null } | null;
}

@Component({
  selector: "app-my-applications",
  imports: [DatePipe, MatCardModule , TranslatePipe],
  templateUrl: "./my-applications.html",
  styleUrl: "./my-applications.css",
})
export class MyApplications implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private lang = inject(LanguageService);

  loading = true;
  errorMessage = "";
  applications: Application[] = [];
  private entretienDates = new Map<string, string>();

  ngOnInit(): void {
    from(supabase.auth.getSession()).subscribe({
      next: ({ data }) => {
        if (!data.session) {
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }
        from(
          supabase
            .from("applications")
            .select("*, offers(titre, companies(nom))")
            .eq("student_id", data.session.user.id)
            .order("created_at", { ascending: false }),
        ).subscribe({
          next: ({ data: apps, error }) => {
            if (error) {
              this.loading = false;
              this.errorMessage = error.message;
              this.cdr.detectChanges();
              return;
            }
            this.applications = (apps ?? []) as Application[];
            const ids = this.applications.map((a) => a.id);
            if (ids.length === 0) {
              this.loading = false;
              this.cdr.detectChanges();
              return;
            }
            from(
              supabase
                .from("status_history")
                .select("application_id, statut, created_at")
                .in("application_id", ids)
                .eq("statut", "entretien"),
            ).subscribe({
              next: ({ data: rows }) => {
                this.loading = false;
                (rows ?? []).forEach((r) =>
                  this.entretienDates.set(r.application_id, r.created_at),
                );
                this.cdr.detectChanges();
              },
            });
          },
        });
      },
    });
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

  isLate(app: Application): boolean {
    return isLateApplication(
      app.statut,
      app.created_at,
      this.entretienDates.get(app.id) ?? null,
    );
  }
}
