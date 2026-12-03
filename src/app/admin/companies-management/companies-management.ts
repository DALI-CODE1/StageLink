import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { from } from "rxjs";
import { supabase } from "../../core/supabase.client";
import { LanguageService } from "../../core/language.service";
import { TranslatePipe } from '../../core/translate.pipe';

interface Company {
  id: string;
  nom: string;
  secteur: string | null;
  ville: string | null;
  statut: string;
  created_at: string;
}

@Component({
  selector: "app-companies-management",
  imports: [MatButtonModule, MatCardModule , TranslatePipe],
  templateUrl: "./companies-management.html",
  styleUrl: "./companies-management.css",
})
export class CompaniesManagement implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private lang = inject(LanguageService);

  loading = true;
  updating = false;
  errorMessage = "";
  companies: Company[] = [];

  ngOnInit(): void {
    from(
      supabase
        .from("companies")
        .select("*")
        .order("created_at", { ascending: false }),
    ).subscribe({
      next: ({ data, error }) => {
        this.loading = false;
        if (error) {
          this.errorMessage = error.message;
        } else {
          this.companies = (data ?? []) as Company[];
        }
        this.cdr.detectChanges();
      },
    });
  }

  statusLabel(statut: string): string {
    const map: Record<string, string> = {
      en_attente: "company.status.pending",
      approuvee: "company.status.approved",
      bloquee: "company.status.blocked",
    };
    return this.lang.t(map[statut] ?? statut);
  }

  changeStatus(company: Company, newStatus: string): void {
    if (this.updating || company.statut === newStatus) {
      return;
    }
    this.updating = true;
    from(
      supabase
        .from("companies")
        .update({ statut: newStatus })
        .eq("id", company.id),
    ).subscribe({
      next: ({ error }) => {
        this.updating = false;
        if (error) {
          this.errorMessage = error.message;
          this.cdr.detectChanges();
          return;
        }
        company.statut = newStatus;
        this.cdr.detectChanges();
      },
    });
  }
}
