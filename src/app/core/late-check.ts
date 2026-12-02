export function isLateApplication(statut: string, createdAt: string, entretienAt: string | null): boolean {
  if (statut === 'acceptee' || statut === 'refusee') {
    return false;
  }
  const base = statut === 'entretien' && entretienAt ? new Date(entretienAt) : new Date(createdAt);
  const deadline = new Date(base);
  deadline.setDate(deadline.getDate() + 14);
  return new Date() > deadline;
}