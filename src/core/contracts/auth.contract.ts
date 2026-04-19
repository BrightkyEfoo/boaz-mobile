/** Requete d'authentification */
export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

/** Reponse du serveur d'authentification */
export interface AuthTokenResponse {
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly expiresIn: number;
}

/** Payload decode du JWT */
export interface JwtPayload {
  readonly sub: string;
  readonly preferred_username: string;
  readonly email: string;
  readonly authorities: ReadonlyArray<string>;
  readonly roles: ReadonlyArray<string>;
  readonly iat: number;
  readonly exp: number;
}
