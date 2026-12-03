import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatIconModule } from "@angular/material/icon";
import { from } from "rxjs";
import { supabase } from "../../core/supabase.client";
import { LanguageService } from "../../core/language.service";
import { TranslatePipe } from "../../core/translate.pipe";

interface Offer {
  id: string;
  titre: string;
  domaine: string | null;
  ville: string | null;
  statut: string;
  created_at: string;
  companies: { nom: string } | null;
}

@Component({
  selector: "app-offers-management",
  imports: [MatButtonModule, MatCardModule, MatIconModule, TranslatePipe],
  templateUrl: "./offers-management.html",
  styleUrl: "./offers-management.css",
})
export class OffersManagement implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private lang = inject(LanguageService);

  loading = true;
  updating = false;
  loadError = false;
  errorMessage = "";
  offers: Offer[] = [];

  ngOnInit(): void {
    this.loadOffers();
  }

  retryLoad(): void {
    this.loading = true;
    this.loadError = false;
    this.errorMessage = "";
    this.offers = [];
    this.loadOffers();
  }

  private loadOffers(): void {
    from(
      supabase
        .from("offers")
        .select("*, companies(nom)")
        .order("created_at", { ascending: false }),
    ).subscribe({
      next: ({ data, error }) => {
        this.loading = false;
        if (error) {
          this.loadError = true;
          this.errorMessage = "admin.offerLoadError";
        } else {
          this.offers = (data ?? []) as Offer[];
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.loadError = true;
        this.errorMessage = "admin.offerLoadError";
        this.cdr.detectChanges();
      },
    });
  }

  statusLabel(statut: string): string {
    const map: Record<string, string> = {
      ouverte: "admin.open",
      fermee: "admin.closed",
    };
    return this.lang.t(map[statut] ?? statut);
  }

  closeOffer(offer: Offer): void {
    if (
      this.updating ||
      offer.statut === "fermee" ||
      !confirm(this.lang.t("admin.closeOfferConfirm"))
    ) {
      return;
    }
    this.updating = true;
    this.errorMessage = "";
    from(
      supabase.from("offers").update({ statut: "fermee" }).eq("id", offer.id),
    ).subscribe({
      next: ({ error }) => {
        this.updating = false;
        if (error) {
          this.errorMessage = "admin.offerUpdateError";
          this.cdr.detectChanges();
          return;
        }
        offer.statut = "fermee";
        this.cdr.detectChanges();
      },
      error: () => {
        this.updating = false;
        this.errorMessage = "admin.offerUpdateError";
        this.cdr.detectChanges();
      },
    });
  }

  deleteOffer(offer: Offer): void {
    if (
      this.updating ||
      !confirm(this.lang.t("admin.deleteOfferConfirm"))
    ) {
      return;
    }
    this.updating = true;
    this.errorMessage = "";
    from(supabase.from("offers").delete().eq("id", offer.id)).subscribe({
      next: ({ error }) => {
        this.updating = false;
        if (error) {
          this.errorMessage = "admin.offerDeleteError";
          this.cdr.detectChanges();
          return;
        }
        this.offers = this.offers.filter((o) => o.id !== offer.id);
        this.cdr.detectChanges();
      },
      error: () => {
        this.updating = false;
        this.errorMessage = "admin.offerDeleteError";
        this.cdr.detectChanges();
      },
    });
  }
}
