/** Modele d'un membre d'equipe */
export interface MemberContract {
  readonly id: string;
  readonly displayName: string;
  readonly email: string;
  readonly avatarUrl: string | null;
  readonly role: string;
  readonly department: string;
  readonly projectCount: number;
  readonly joinedAt: string;
}

/** Filtres de recherche de membres */
export interface MemberFilters {
  readonly department?: string;
  readonly search?: string;
}
