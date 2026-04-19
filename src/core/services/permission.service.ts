/**
 * Service de gestion des permissions.
 * Lit UNIQUEMENT le champ authorities[] du JWT.
 * Ne consulte JAMAIS le champ roles[].
 */

export type AppPermission =
  | 'project:create'
  | 'project:read'
  | 'project:update'
  | 'project:delete'
  | 'task:create'
  | 'task:read'
  | 'task:update'
  | 'task:delete'
  | 'member:read'
  | 'member:manage'
  | 'dashboard:read'
  | 'dashboard:stats';

class PermissionService {
  private authorities: ReadonlyArray<string> = [];

  /** Initialise le service avec les authorities du JWT decode */
  setAuthorities(authorities: ReadonlyArray<string>): void {
    this.authorities = authorities;
  }

  /** Reinitialise les permissions (a la deconnexion) */
  clearAuthorities(): void {
    this.authorities = [];
  }

  /** Verifie si l'utilisateur possede une permission donnee */
  hasPermission(scope: AppPermission): boolean {
    return this.authorities.includes(scope);
  }

  /** Verifie si l'utilisateur possede TOUTES les permissions listees */
  hasAllPermissions(scopes: ReadonlyArray<AppPermission>): boolean {
    return scopes.every((scope) => this.authorities.includes(scope));
  }

  /** Verifie si l'utilisateur possede AU MOINS UNE des permissions listees */
  hasAnyPermission(scopes: ReadonlyArray<AppPermission>): boolean {
    return scopes.some((scope) => this.authorities.includes(scope));
  }

  /** Retourne la liste des authorities actuelles (lecture seule) */
  getAuthorities(): ReadonlyArray<string> {
    return this.authorities;
  }

  /** Verifie si l'utilisateur a les droits d'ecriture sur un domaine */
  canWrite(domain: 'project' | 'task'): boolean {
    return this.hasPermission(`${domain}:create` as AppPermission);
  }

  /** Verifie si l'utilisateur a les droits de lecture sur un domaine */
  canRead(domain: 'project' | 'task' | 'member' | 'dashboard'): boolean {
    return this.hasPermission(`${domain}:read` as AppPermission);
  }
}

/** Instance singleton du service de permissions */
export const permissionService = new PermissionService();
