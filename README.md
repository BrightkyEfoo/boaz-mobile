# BOAZ Projets

Application mobile de gestion de projets developpee en React Native + TypeScript.
Test technique BOAZ-STUDY.

## Prerequis

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS : Xcode 15+ et un simulateur iOS
- Android : Android Studio et un emulateur

## Installation

```bash
npm install
```

Le `postinstall` applique automatiquement un patch sur `react-native-mmkv` via `patch-package`.
Ce patch corrige le standard C++ de 17 a 20 dans `android/CMakeLists.txt` pour la compatibilite
avec les bridging headers de React Native 0.81 (nouvelle architecture).

## Demarrage

L'application utilise MMKV v3 (TurboModule C++) qui necessite un development build (pas Expo Go).

```bash
npx expo prebuild --clean
npx expo run:ios
# ou
npx expo run:android
```

## Comptes de test

| Profil | Email | Mot de passe | Acces |
|--------|-------|--------------|-------|
| Administrateur | admin@test.com | admin123 | Toutes les permissions (CRUD complet) |
| Utilisateur | user@test.com | user123 | Lecture seule (boutons d'action absents) |

## Ecrans implementes (13)

| # | Nom | Type obligatoire | Espace |
|---|-----|------------------|--------|
| 1 | Splash Screen | - | auth_space |
| 2 | Onboarding (3 slides) | - | auth_space |
| 3 | Connexion (Login) | Ecran de connexion [OBLIGATOIRE] | auth_space |
| 4 | Inscription | - | auth_space |
| 5 | Verification OTP | - | auth_space |
| 6 | Informations de base | - | auth_space |
| 7 | Dashboard (Accueil) | Ecran principal [OBLIGATOIRE] | main_space |
| 8 | Liste des projets | Ecran de liste [OBLIGATOIRE] | main_space |
| 9 | Detail d'un projet | Ecran de detail [OBLIGATOIRE] | main_space |
| 10 | Liste des taches | - | main_space |
| 11 | Detail d'une tache | - | main_space |
| 12 | Liste des membres | - | main_space |
| 13 | Profil utilisateur | - | profile_space |

## Architecture

Architecture feature-based (clean architecture) organisee en espaces fonctionnels. Chaque feature est autonome avec ses propres pages, widgets, hooks, store et navigation. Aucun import croise entre features.

```
src/
  core/          -- Logique partagee
    contracts/   -- Modeles de donnees types
    services/    -- Auth, permissions, reseau, cache, sync
    repositories/-- Interfaces abstraites
    mock/        -- Implementations mock
    api/         -- Instance Axios avec intercepteur Bearer
    theme/       -- Couleurs, typographie, espacements
    hooks/       -- Hooks partages (usePermission, useNetworkStatus, useSyncStatus)
    components/  -- Composants reutilisables (PermissionGate, OfflineBanner, etc.)
  spaces/
    auth_space/  -- Authentification (login, inscription, OTP)
    main_space/  -- Espace principal avec features isolees
      features/
        dashboard/ -- Tableau de bord
        projects/  -- Gestion des projets
        tasks/     -- Gestion des taches
        members/   -- Equipe
    profile_space/ -- Profil utilisateur
```

Patterns cles :

- **Repository pattern** : interfaces abstraites + implementations mock. Permet de remplacer les mocks par une API reelle sans modifier les features.
- **Permissions** : PermissionGate rend les composants ABSENTS (pas caches) selon authorities[].
- **Offline** : MMKV cache + NetInfo detection + synchronisation automatique a la reconnexion.
- **State** : Zustand (etat global client) + React Query (etat serveur).
- **Formulaires** : React Hook Form + Zod (validation type-safe, zero re-render par frappe).
- **Stockage securise** : expo-secure-store pour les tokens JWT (Keychain iOS / Keystore Android).

## Tests

```bash
npm test
```

22 tests couvrant PermissionService et AuthStore.

## Technologies

| Technologie | Version |
|-------------|---------|
| Expo SDK | 54 |
| React Navigation | 7 |
| Zustand | 5 |
| React Query (TanStack) | 5 |
| React Hook Form | 7 |
| Zod | 4 |
| Axios | 1.15 |
| expo-secure-store | 15 |
| react-native-mmkv | 3 |
| @react-native-community/netinfo | 11.4 |
| react-native-heroicons | 4 |
| Poppins (expo-font) | 0.4 |
