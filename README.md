# StageLink

A web platform that connects IT students looking for an internship (stage / PFE) with companies.

> **Status:** academic project, in development. The features below are planned.

## The problem

IT students search for internships across LinkedIn, Facebook and word of mouth, and often get no reply or follow-up after applying. Companies lack one simple place to publish offers and receive applications.

## Planned features

**Students**
- Manage a profile and upload a CV (PDF)
- Search and filter offers by IT domain, city, duration and type
- See which required skills match their profile
- Apply with a CV and a motivation message
- Track each application with dated statuses

**Companies**
- Manage the company profile and logo
- Create, edit and delete offers
- View applications and download CVs
- Invite to an interview, accept or reject

**Administrator**
- Approve or block company accounts
- Remove inappropriate offers
- View statistics

## Application statuses

`Envoyée` → `Vue` → `Entretien` → `Acceptée`

An application can be `Refusée` from `Vue` or after `Entretien`. It becomes `Vue` when the company opens it.

**Response delay**
- Companies have 14 days after an application is sent to invite or reject, and 14 days after an interview to decide.
- A late application shows "Réponse en retard"; its status does not change.
- A company with a late reply cannot publish new offers.

## Roles and security

- Only students and companies can sign up. The administrator role is assigned manually.
- Route Guards protect the pages, and Supabase Row Level Security protects the data.

## Tech stack

| Part | Technology |
|---|---|
| Front end | Angular (standalone components) |
| Style | Angular Material or Bootstrap |
| Back end | Supabase (PostgreSQL, authentication, file storage) |
| Data access | supabase-js |
| Forms and navigation | Reactive Forms, Angular Router, Guards |

## Getting started

Requires Node.js (LTS) and a Supabase project.

```bash
git clone <repository-url>
cd <repository-folder>
npm install
npm start
```

Then open http://localhost:4200.

Add your Supabase project URL and public (anon or publishable) key to the app's environment configuration. Never put the secret or `service_role` key in the Angular code.

## Planned project structure

```text
src/app/
├── core/      services, guards, models
├── shared/    navbar, footer, offer-card, pipes
├── auth/      login, register
├── student/   profile, offers-list, offer-details, my-applications
├── company/   profile, my-offers, add-offer, applications-list
└── admin/     dashboard, companies-management
```

## Future improvements

- Favorite offers
- Automatic closing of an offer when all places are filled
- E-mail notifications
- Messaging between students and companies
- Offer recommendations
- Progressive Web App

## Team

- dali
- dalila
