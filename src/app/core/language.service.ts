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
    "details.backToOffers": "Retour aux offres",
    "details.loading": "Chargement de l'offre...",
    "details.status": "Statut",
    "details.description": "Description",
    "details.requiredSkills": "Compétences requises",
    "details.noSkills": "Aucune compétence spécifique listée.",
    "details.skillMatch": "Adéquation des compétences",
    "details.of": "sur",
    "details.skills": "compétences",
    "details.addSkills":
      "Ajoutez vos compétences dans votre profil pour voir votre adéquation.",
    "details.aboutCompany": "À propos de l'entreprise",
    "details.alreadyApplied": "Vous avez déjà postulé à cette offre.",
    "details.closed": "Cette offre est fermée.",
    "details.expired": "Cette offre est expirée.",
    "details.noCv":
      "Téléversez d’abord votre CV dans votre profil, puis revenez postuler.",
    "details.goToProfile": "Aller à mon profil",
    "details.message": "Message à l'entreprise",
    "details.cvNote":
      "Votre CV de votre profil sera envoyé avec cette candidature.",
    "details.sending": "Envoi...",
    "details.apply": "Postuler",
    "apps.title": "Mes candidatures",
    "apps.loading": "Chargement de vos candidatures...",
    "apps.noApps": "Vous n'avez postulé à aucune offre pour le moment.",
    "apps.statusLabel": "Statut",
    "apps.sentOn": "Envoyée le",
    "apps.late": "Réponse en retard",
    "apps.status.sent": "Envoyée",
    "apps.status.viewed": "Vue",
    "apps.status.interview": "Entretien",
    "apps.status.accepted": "Acceptée",
    "apps.status.rejected": "Refusée",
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
    "details.backToOffers": "Back to offers",
    "details.loading": "Loading offer...",
    "details.status": "Status",
    "details.description": "Description",
    "details.requiredSkills": "Required skills",
    "details.noSkills": "No specific skills listed.",
    "details.skillMatch": "Skill match",
    "details.of": "of",
    "details.skills": "skills",
    "details.addSkills": "Add your skills in your profile to see your match.",
    "details.aboutCompany": "About the company",
    "details.alreadyApplied": "You already applied to this offer.",
    "details.closed": "This offer is closed.",
    "details.expired": "This offer has passed its deadline.",
    "details.noCv":
      "Upload your CV in your profile first, then come back to apply.",
    "details.goToProfile": "Go to my profile",
    "details.message": "Message to the company",
    "details.cvNote":
      "Your CV from your profile will be sent with this application.",
    "details.sending": "Sending...",
    "details.apply": "Apply",
    "apps.title": "My applications",
    "apps.loading": "Loading your applications...",
    "apps.noApps": "You have not applied to any offer yet.",
    "apps.statusLabel": "Status",
    "apps.sentOn": "Sent on",
    "apps.late": "Late reply",
    "apps.status.sent": "Sent",
    "apps.status.viewed": "Viewed",
    "apps.status.interview": "Interview",
    "apps.status.accepted": "Accepted",
    "apps.status.rejected": "Rejected",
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
