/** Modele representant un utilisateur authentifie */
export interface UserContract {
  readonly id: string;
  readonly username: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly avatarUrl: string | null;
  readonly authorities: ReadonlyArray<string>;
  readonly roles: ReadonlyArray<string>;
}
