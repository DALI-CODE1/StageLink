import { Injectable, signal } from "@angular/core";

export type Lang = "fr" | "en";

const translations: Record<Lang, Record<string, string>> = {
  fr: {
    "nav.offers": "Offres",
    "nav.myApplications": "Mes candidatures",
    "nav.myProfile": "Mon profil",
    "nav.myOffers": "Mes offres",
    "nav.newOffer": "Nouvelle offre",
    "nav.dashboard": "Tableau de bord",
    "nav.companies": "Entreprises",
    "nav.login": "Connexion",
    "nav.register": "Inscription",
    "nav.logout": "Déconnexion",
    "auth.loginTitle": "Connexion",
    "auth.registerTitle": "Inscription",
    "auth.email": "Email",
    "auth.password": "Mot de passe",
    "auth.name": "Nom",
    "auth.loginButton": "Se connecter",
    "auth.registerButton": "S'inscrire",
    "auth.student": "Étudiant",
    "auth.company": "Entreprise",
    "auth.welcomeBack": "Bon retour",
    "auth.loginSubtitle": "Connectez-vous à StageLink",
    "auth.emailRequired": "L'email est requis",
    "auth.emailValid": "Entrez un email valide",
    "auth.passwordRequired": "Le mot de passe est requis",
    "auth.loggingIn": "Connexion...",
    "auth.noAccount": "Pas encore de compte ?",
    "common.loading": "Chargement...",
    "common.save": "Enregistrer",
    "common.cancel": "Annuler",
    "common.delete": "Supprimer",
    "common.edit": "Modifier",
    "common.back": "Retour",
    "footer.text":
      "© 2026 StageLink — Trouvez votre stage, suivez vos candidatures.",
    "offers.findTitle": "Trouvez votre stage",
    "offers.domain": "Domaine",
    "offers.allDomains": "Tous les domaines",
    "offers.city": "Ville",
    "offers.duration": "Durée",
    "offers.type": "Type",
    "offers.allTypes": "Tous les types",
    "offers.clearFilters": "Effacer les filtres",
    "offers.loading": "Chargement des offres...",
    "offers.noOffers": "Aucune offre ne correspond à vos filtres.",
    "offers.places": "place(s)",
    "offers.deadline": "Date limite",
    "offers.viewDetails": "Voir les détails",
  },
  en: {
    "nav.offers": "Offers",
    "nav.myApplications": "My applications",
    "nav.myProfile": "My profile",
    "nav.myOffers": "My offers",
    "nav.newOffer": "New offer",
    "nav.dashboard": "Dashboard",
    "nav.companies": "Companies",
    "nav.login": "Login",
    "nav.register": "Register",
    "nav.logout": "Logout",
    "auth.loginTitle": "Login",
    "auth.registerTitle": "Register",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.name": "Name",
    "auth.loginButton": "Login",
    "auth.registerButton": "Register",
    "auth.student": "Student",
    "auth.company": "Company",
    "auth.welcomeBack": "Welcome back",
    "auth.loginSubtitle": "Login to StageLink",
    "auth.emailRequired": "Email is required",
    "auth.emailValid": "Enter a valid email",
    "auth.passwordRequired": "Password is required",
    "auth.loggingIn": "Logging in...",
    "auth.noAccount": "Don't have an account?",
    "common.loading": "Loading...",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.back": "Back",
    "footer.text":
      "© 2026 StageLink — Find your internship, track your applications.",
    "offers.findTitle": "Find your internship",
    "offers.domain": "Domain",
    "offers.allDomains": "All domains",
    "offers.city": "City",
    "offers.duration": "Duration",
    "offers.type": "Type",
    "offers.allTypes": "All types",
    "offers.clearFilters": "Clear filters",
    "offers.loading": "Loading offers...",
    "offers.noOffers": "No offers match your filters.",
    "offers.places": "place(s)",
    "offers.deadline": "Deadline",
    "offers.viewDetails": "View details",
  },
};

@Injectable({
  providedIn: "root",
})
export class LanguageService {
  current = signal<Lang>(this.loadInitial());

  t(key: string): string {
    return translations[this.current()][key] ?? key;
  }

  setLang(lang: Lang): void {
    this.current.set(lang);
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("stagelink-lang", lang);
    }
  }

  toggle(): void {
    this.setLang(this.current() === "fr" ? "en" : "fr");
  }

  private loadInitial(): Lang {
    if (typeof localStorage === "undefined") {
      return "fr";
    }
    return localStorage.getItem("stagelink-lang") === "en" ? "en" : "fr";
  }
}
