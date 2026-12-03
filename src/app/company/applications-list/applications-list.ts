import { DatePipe } from "@angular/common";
import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { from } from "rxjs";
import { supabase } from "../../core/supabase.client";
import { LanguageService } from "../../core/language.service";
import { TranslatePipe } from '../../core/translate.pipe';

interface Application {
  id: string;
  statut: string;
  created_at: string;
  profiles: { nom: string; email: string } | null;
}

@Component({
  selector: "app-applications-list",
  imports: [DatePipe, RouterLink, MatButtonModule, MatCardModule , TranslatePipe],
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

  ngOnInit(): void {
    const offerId = this.route.snapshot.paramMap.get("id") ?? "";
    from(
      supabase.from("offers").select("titre").eq("id", offerId).maybeSingle(),
    ).subscribe({
      next: ({ data: offer }) => {
        this.offerTitle = offer?.titre ?? "";
        from(
          supabase
            .from("applications")
            .select("*, profiles(nom, email)")
            .eq("offer_id", offerId)
            .order("created_at", { ascending: false }),
        ).subscribe({
          next: ({ data, error }) => {
            this.loading = false;
            if (error) {
              this.errorMessage = error.message;
            } else {
              this.applications = (data ?? []) as Application[];
            }
            this.cdr.detectChanges();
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
}
