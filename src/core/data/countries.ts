/** Representation d'un pays pour le selecteur de numero de telephone */
export interface Country {
  readonly iso: string;
  readonly name: string;
  readonly dialCode: string;
}

/**
 * Liste curee de pays, prioritaire sur les zones francophones
 * (Afrique, Europe, Amerique du Nord) frequentes pour ce contexte.
 */
export const COUNTRIES: ReadonlyArray<Country> = [
  { iso: 'CM', name: 'Cameroun', dialCode: '+237' },
  { iso: 'FR', name: 'France', dialCode: '+33' },
  { iso: 'SN', name: 'Senegal', dialCode: '+221' },
  { iso: 'CI', name: "Cote d'Ivoire", dialCode: '+225' },
  { iso: 'ML', name: 'Mali', dialCode: '+223' },
  { iso: 'BF', name: 'Burkina Faso', dialCode: '+226' },
  { iso: 'TG', name: 'Togo', dialCode: '+228' },
  { iso: 'BJ', name: 'Benin', dialCode: '+229' },
  { iso: 'NE', name: 'Niger', dialCode: '+227' },
  { iso: 'GA', name: 'Gabon', dialCode: '+241' },
  { iso: 'CG', name: 'Congo', dialCode: '+242' },
  { iso: 'CD', name: 'RD Congo', dialCode: '+243' },
  { iso: 'CF', name: 'Republique centrafricaine', dialCode: '+236' },
  { iso: 'TD', name: 'Tchad', dialCode: '+235' },
  { iso: 'MA', name: 'Maroc', dialCode: '+212' },
  { iso: 'DZ', name: 'Algerie', dialCode: '+213' },
  { iso: 'TN', name: 'Tunisie', dialCode: '+216' },
  { iso: 'MG', name: 'Madagascar', dialCode: '+261' },
  { iso: 'BE', name: 'Belgique', dialCode: '+32' },
  { iso: 'CH', name: 'Suisse', dialCode: '+41' },
  { iso: 'LU', name: 'Luxembourg', dialCode: '+352' },
  { iso: 'CA', name: 'Canada', dialCode: '+1' },
  { iso: 'US', name: 'Etats-Unis', dialCode: '+1' },
  { iso: 'GB', name: 'Royaume-Uni', dialCode: '+44' },
  { iso: 'DE', name: 'Allemagne', dialCode: '+49' },
  { iso: 'ES', name: 'Espagne', dialCode: '+34' },
  { iso: 'IT', name: 'Italie', dialCode: '+39' },
  { iso: 'PT', name: 'Portugal', dialCode: '+351' },
  { iso: 'NL', name: 'Pays-Bas', dialCode: '+31' },
];

/** Retourne le pays correspondant a un code ISO (ou undefined) */
export function findCountryByIso(iso: string): Country | undefined {
  return COUNTRIES.find((country) => country.iso === iso);
}

/** Pays par defaut affiche a l'ouverture du selecteur */
export const DEFAULT_COUNTRY_ISO = 'CM';
