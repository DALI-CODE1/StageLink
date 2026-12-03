import { DatePipe } from "@angular/common";
import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatIconModule } from "@angular/material/icon";
import { from } from "rxjs";
import { supabase } from "../../core/supabase.client";
import { LanguageService } from "../../core/language.service";
import { TranslatePipe } from '../../core/translate.pipe';

interface Application {
  id: string;
  student_id: string;
  statut: string;
  created_at: string;
  profiles: { nom: string; email: string } | null;
}

@Component({
  selector: "app-applications-list",
  imports: [DatePipe, RouterLink, MatButtonModule, MatCardModule, MatIconModule, TranslatePipe],
  templateUrl: "./applications-list.html",
  styleUrl: "./applications-list.css",
})
export class ApplicationsList implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  private lang = inject(LanguageService);

  loading = true;
  errorMessage = "";
  offerTitle = "";
  applications: Application[] = [];
  private offerId = "";

  ngOnInit(): void {
    this.offerId = this.route.snapshot.paramMap.get("id") ?? "";
    this.loadApplications();
  }

  retryLoad(): void {
    this.loading = true;
    this.errorMessage = "";
    this.offerTitle = "";
    this.applications = [];
    this.loadApplications();
  }

  private loadApplications(): void {
    this.loading = true;
    from(
      supabase.from("offers").select("titre").eq("id", this.offerId).maybeSingle(),
    ).subscribe({
      next: ({ data: offer, error: offerError }) => {
        if (offerError) {
          this.showLoadError();
          return;
        }
        this.offerTitle = offer?.titre ?? "";
        from(
          supabase
            .from("applications")
            .select("*")
            .eq("offer_id", this.offerId)
            .order("created_at", { ascending: false }),
        ).subscribe({
          next: ({ data, error }) => {
            if (error) {
              this.loading = false;
              this.errorMessage = "compApps.loadError";
              this.cdr.detectChanges();
              return;
            }
            const apps = (data ?? []) as Application[];
            if (apps.length === 0) {
              this.loading = false;
              this.applications = [];
              this.cdr.detectChanges();
              return;
            }
            const studentIds = [...new Set(apps.map((a) => a.student_id))];
            from(
              supabase
                .from("profiles")
                .select("id, nom, email")
                .in("id", studentIds),
            ).subscribe({
              next: ({ data: profiles }) => {
                this.loading = false;
                const map = new Map(
                  (profiles ?? []).map((p: any) => [p.id, { nom: p.nom, email: p.email }]),
                );
                this.applications = apps.map((a) => ({
                  ...a,
                  profiles: map.get(a.student_id) ?? null,
                }));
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
    this.errorMessage = "compApps.loadError";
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
}