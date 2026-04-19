# Preparation a la Revue Live

## BOAZ Projets -- Cahier de Recette (110 points, 8 sections, 30 criteres)

Document de preparation pour la revue technique. Chaque section du cahier
de recette est traitee avec : un scenario de demonstration, la cartographie
des fichiers a ouvrir, et les questions probables avec leurs reponses cles.

---

## Section 1 : Fidelite au Figma et ecrans (20 pts)

### Chiffres cles

- **15 ecrans** implementes (minimum requis : 10).
- Les 4 types obligatoires sont presents : **Login, Home/Dashboard, Liste,
  Detail**.
- Police **Poppins** chargee via `expo-font` sur toute l'application.
- Couleurs : `#3629B7` (primaire) et `#FA8A00` (accent).
- `SafeAreaView` applique sur les ecrans principaux.

### Inventaire des 15 ecrans

| # | Ecran | Espace | Type |
|---|-------|--------|------|
| 1 | SplashPage | auth | - |
| 2 | OnboardingPage | auth | - |
| 3 | LoginPage | auth | **Login (obligatoire)** |
| 4 | SignUpPage | auth | Formulaire |
| 5 | OtpVerificationPage | auth | Formulaire |
| 6 | BasicInfoPage | auth | Formulaire |
| 7 | DashboardPage | main | **Home (obligatoire)** |
| 8 | ProjectListPage | main/projects | **Liste (obligatoire)** |
| 9 | ProjectDetailPage | main/projects | **Detail (obligatoire)** |
| 10 | EditProjectPage | main/projects | Formulaire |
| 11 | TaskListPage | main/tasks | Liste |
| 12 | TaskDetailPage | main/tasks | Detail |
| 13 | CreateTaskPage | main/tasks | Formulaire |
| 14 | MemberListPage | main/members | Liste |
| 15 | ProfilePage | profile | - |

### Flow dans le code

- Chargement des polices : [App.tsx](../src/App.tsx) (hook `useFonts`).
- Theme centralise : [src/core/theme/](../src/core/theme/)
  (`colors.ts`, `typography.ts`, `spacing.ts`).
- Exemple de fidelite visuelle : [LoginPage.tsx](../src/spaces/auth_space/pages/LoginPage.tsx)
  + [LoginHeroIllustration.tsx](../src/spaces/auth_space/widgets/LoginHeroIllustration.tsx).

### Questions probables

- **"Comment as-tu gere les SVG sans emoji ?"** -> `react-native-svg` +
  `country-flag-icons` (pure JS, hors-ligne). Rendu via `SvgXml` dans
  [CountryFlag.tsx](../src/core/components/CountryFlag.tsx) et
  [LoginHeroIllustration.tsx](../src/spaces/auth_space/widgets/LoginHeroIllustration.tsx).
- **"Pourquoi pas de Figma Pixel-Perfect ?"** -> Aucun Figma fourni dans le
  sujet. L'application respecte neanmoins une charte graphique coherente
  (Poppins, palette, spacings et border radius tokenises).

---

## Section 2 : Authentification JWT (15 pts)

### Scenario de demonstration

1. Lancer l'application : la `LoginPage` s'affiche, aucun bypass possible.
2. Se connecter avec `admin@test.com / admin123` -> dashboard complet.
3. Se deconnecter (`Profile` -> bouton deconnexion).
4. Se reconnecter avec `user@test.com / user123` -> interface reduite.
5. Fermer puis relancer l'app : la session est restauree automatiquement
   (pas de re-login tant que le token est valide).

### Flow dans le code

| Fichier | Role |
|---------|------|
| [auth.service.ts](../src/core/services/auth.service.ts) | Emission du JWT mock, stockage securise, decode, silent refresh |
| [auth.store.ts](../src/spaces/auth_space/store/auth.store.ts) | Orchestration login/logout/restore, mise a jour de `permissionService` |
| [LoginPage.tsx](../src/spaces/auth_space/pages/LoginPage.tsx) | Formulaire RHF + zod, appel `login()` du store |
| [RootNavigator.tsx](../src/spaces/main_space/navigation/RootNavigator.tsx) | Bascule conditionnelle Auth / Main selon `isAuthenticated` |
| [App.tsx](../src/App.tsx) | Appel de `restoreSession()` au montage |

- `SecureStore.setItemAsync` stocke acces + refresh tokens ;
  `deleteItemAsync` les supprime a la deconnexion.
- Decodage manuel du JWT via `atob(token.split('.')[1])` dans
  `decodeToken()` -- extraction de `authorities[]`, `roles[]`, `exp`.
- Le Bearer token est injecte par `getAuthHeaders()` dans l'axios
  [api.client.ts](../src/core/api/api.client.ts).

### Questions probables

- **"Pourquoi expo-secure-store plutot qu'AsyncStorage ?"** -> Chiffrement
  natif (Keychain iOS, Keystore Android). AsyncStorage n'est pas chiffre
  et serait un risque pour un token d'authentification.
- **"Le JWT est signe ?"** -> Mock (signature factice). Le decode verifie
  uniquement la structure et l'expiration (`isTokenExpired()`). En prod,
  la verification de signature serait faite cote serveur.
- **"Comment empecher un acces sans login ?"** -> `RootNavigator` monte
  `AuthStack` tant que `isAuthenticated === false`. `Main`/`Profile` ne
  sont meme pas dans l'arbre de navigation.

---

## Section 3 : Permissions (20 pts)

### Scenario de demonstration

- **Admin** : 4 onglets (Accueil, Projets, Taches, Equipe), FAB de
  creation, boutons Modifier/Supprimer, section membres visible,
  statistiques avancees.
- **User (lecture seule)** : 3 onglets seulement (Accueil, Projets,
  Taches -- **pas d'onglet Equipe**), aucun FAB, aucun bouton d'action
  CRUD, pas de section membres dans le detail projet, pas de bloc
  statistiques avancees.

### Flow dans le code

| Fichier | Role |
|---------|------|
| [permission.service.ts](../src/core/services/permission.service.ts) | `hasPermission(scope)` lit exclusivement `authorities[]` |
| [usePermission.ts](../src/core/hooks/usePermission.ts) | Hook memoize autour du service |
| [PermissionGate.tsx](../src/core/components/PermissionGate.tsx) | Retourne `null` (rendu absent, pas cache) |
| [MainTabNavigator.tsx](../src/spaces/main_space/navigation/MainTabNavigator.tsx) | Tabs conditionnels `{canRead && <Tab.Screen />}` |
| [auth.service.ts](../src/core/services/auth.service.ts) | Authorities mockees par profil (admin : 12, user : 3) |

### Authorities par profil

**Admin** : `project:* `, `task:*`, `member:read`, `member:manage`,
`dashboard:read`, `dashboard:stats` (12 scopes).

**User** : `project:read`, `task:read`, `dashboard:read` (3 scopes).

### Usages de `PermissionGate`

- [DashboardPage.tsx](../src/spaces/main_space/features/dashboard/pages/DashboardPage.tsx)
  : bouton "Nouveau projet" + section statistiques avancees.
- [ProjectDetailPage.tsx](../src/spaces/main_space/features/projects/pages/ProjectDetailPage.tsx)
  : bouton Modifier, bouton Supprimer, section Membres.
- [ProjectMembersSection.tsx](../src/spaces/main_space/features/projects/widgets/ProjectMembersSection.tsx)
  : bouton Ajouter membre.
- [TaskListPage.tsx](../src/spaces/main_space/features/tasks/pages/TaskListPage.tsx)
  : FAB creation tache.

### Questions probables

- **"Pourquoi authorities et pas roles ?"** -> Les authorities sont
  granulaires (`project:create`) et stables ; les roles sont des
  regroupements (`ADMIN`/`USER`) qui evoluent. Conditionner l'UI sur les
  authorities decouple le front du schema RBAC.
- **"Pourquoi PermissionGate retourne `null` et pas `disabled` ?"** -> Le
  critere PERM-002 est explicite : les elements non autorises doivent
  etre **absents** du rendu. Un bouton grise fuiterait l'existence de la
  fonctionnalite.
- **"Comment tester ?"** -> [permission.service.test.ts](../src/__tests__/permission.service.test.ts)
  couvre `hasPermission` + `hasAllPermissions` + `hasAnyPermission` +
  profils admin vs user.

---

## Section 4 : Mode Offline (20 pts)

### Scenario de demonstration

1. Online : charger `ProjectListPage` (les donnees viennent du serveur
   mock et alimentent le cache MMKV).
2. Couper le reseau (mode avion sur emulateur).
3. Le bandeau "Mode hors-ligne" apparait automatiquement en bas de tous
   les ecrans (monte globalement dans `RootNavigator`).
4. Naviguer dans la liste -> les donnees viennent du cache, pas de crash.
5. Creer/modifier une tache offline : toast "Mise en attente".
6. Retablir le reseau -> `SyncIndicator` s'affiche, la file d'attente
   est rejouee, toast "Synchronisation terminee".

### Flow dans le code

| Fichier | Role |
|---------|------|
| [network.service.ts](../src/core/services/network.service.ts) | Detection NetInfo + pattern listener |
| [cache.service.ts](../src/core/services/cache.service.ts) | MMKV, horodatage `cachedAt` par entree |
| [sync.service.ts](../src/core/services/sync.service.ts) | File FIFO persistee + dispatcher de rejeu |
| [offline-queue.ts](../src/core/services/offline-queue.ts) | `enqueueIfOffline` + sentinel `OfflineQueued` |
| [OfflineBanner.tsx](../src/core/components/OfflineBanner.tsx) | Bandeau visible quand `useNetworkStatus === false` |
| [SyncIndicator.tsx](../src/core/components/SyncIndicator.tsx) | Indicateur pendant `isSyncing` |
| [RootNavigator.tsx](../src/spaces/main_space/navigation/RootNavigator.tsx) | Montage global des deux bandeaux |
| [App.tsx](../src/App.tsx) | `networkService.start()`, `syncService.initialize(queryClient)`, `onlineManager` |

### Architecture du rejeu

1. Chaque mutation hook (ex : `useCreateTask`) appelle `enqueueIfOffline(kind, payload)`
   en premiere instruction.
2. Si offline : action stockee dans MMKV (cle `pending_actions`), toast
   "Mise en attente", retourne le sentinel `OFFLINE_QUEUED`.
3. Si online : appel normal du repository.
4. A la reconnexion, `networkService` notifie `syncService` qui vide la
   file **FIFO** via son dispatcher (switch sur `kind`).
5. En cas d'erreur sur une action, on s'arrete et on conserve l'action
   fautive + la suite pour le prochain cycle de reconnexion.

### Questions probables

- **"Pourquoi MMKV plutot qu'AsyncStorage ?"** -> Implementation C++ via
  JSI, lectures **synchrones** (simplifie le fallback), ~30x plus rapide.
  Compatible SDK Expo 54 en dev build (TurboModules requis).
- **"Comment React Query est-il informe du reseau ?"** -> Dans
  [App.tsx](../src/App.tsx), `onlineManager.setEventListener` est branche
  sur `networkService.addListener`. Queries configurees en
  `networkMode: 'offlineFirst'` -> cache servi quand offline.
- **"Pourquoi FIFO et stop-on-error ?"** -> Les mutations peuvent depend
  l'une de l'autre (ex : creer un projet puis lui ajouter une tache).
  Respecter l'ordre evite les incoherences. Stop-on-error evite de
  cacher des erreurs serveur en continuant aveuglement.
- **"Le sentinel, pourquoi ?"** -> Eviter que les callers declenchent
  leur toast de succes quand l'action n'est que mise en file. Dans
  chaque `onSuccess`, on teste `isOfflineQueued(result)` pour brancher
  le bon comportement.

---

## Section 5 : Mocks, Contrats et Repository (10 pts)

### Flow dans le code

| Fichier | Role |
|---------|------|
| [src/core/contracts/](../src/core/contracts/) | 8 fichiers TypeScript (zero `any`) |
| [project.repository.ts](../src/core/repositories/project.repository.ts) | Interface abstraite (8 methodes) |
| [project.repository.mock.ts](../src/core/mock/project.repository.mock.ts) | Implementation mock + `setTimeout` 600ms |
| [task.repository.ts](../src/core/repositories/task.repository.ts) | Interface abstraite (5 methodes) |
| [member.repository.ts](../src/core/repositories/member.repository.ts) | Interface abstraite (2 methodes) |
| [mock-data.ts](../src/core/mock/mock-data.ts) | 6 projets + 10 taches + 6 membres |

### Contrats cles

- `ProjectContract` : `memberIds[]` + `memberCount` calcule.
- `CreateProjectInput` = `Omit<ProjectContract, 'id' | ... | 'memberIds'>`
  -> on ne peut pas creer un projet avec des champs computes.
- `TaskContract` : `dueDate: string | null`, `status`, `priority`.
- `PendingAction` : `{ id, kind, payload, createdAt }` avec `kind` en
  union discriminante (`project.create | task.update | ...`).
- `PaginatedResponse<T>` : enveloppe commune des listes.

### Injection

Les hooks React Query importent le singleton `projectRepository` depuis
[project.repository.mock.ts](../src/core/mock/project.repository.mock.ts).
Pour passer en prod, il suffit de fournir un `RestProjectRepository`
respectant la meme interface et de le substituer dans un seul fichier.

### Questions probables

- **"Ou est le delai simule ?"** -> `await new Promise(r => setTimeout(r, DELAY_MS))`
  dans chaque methode du mock (visible en dev via spinner/Shimmer).
- **"Pourquoi un singleton et pas un Context Provider ?"** -> Les mocks
  sont sans etat (modulo le cache). Un Provider n'apporte rien ici et
  rajoute du boilerplate. La substitution en prod ne touche qu'un
  import.

---

## Section 6 : Architecture Clean et navigation (10 pts)

### Structure en 3 espaces

```
src/
  core/                     (partage, aucune duplication)
    contracts/              (types strictes)
    services/               (auth, permission, network, cache, sync, offline-queue)
    repositories/           (interfaces abstraites)
    mock/                   (implementations)
    components/             (UI reutilisable)
    hooks/                  (usePermission, useNetworkStatus, useSyncStatus)
    theme/                  (tokens)
  spaces/
    auth_space/             (6 ecrans, store, navigation)
    main_space/
      features/
        dashboard/          (pages, widgets, store)
        projects/           (pages, widgets, hooks, navigation)
        tasks/              (pages, widgets, hooks, navigation)
        members/            (pages, widgets, hooks, store, navigation)
      navigation/           (RootNavigator, MainTabNavigator)
    profile_space/          (1 ecran, store, navigation)
```

### 4 etats geres

[StateRenderer.tsx](../src/core/components/StateRenderer.tsx) rend
`loading` / `success` / `error` / `offline` (avec horodatage `lastSyncedAt`
quand fourni). Utilise dans les pages de liste et de detail.

Les hooks React Query exposent directement `isLoading`, `isError`,
`error`, `data` ; les pages les transforment en `DataStatus` pour
l'injection dans `StateRenderer`.

### Navigation multi-espace

- [RootNavigator.tsx](../src/spaces/main_space/navigation/RootNavigator.tsx)
  : bascule `AuthStack` / `MainTabNavigator` / `ProfileStack`.
- [MainTabNavigator.tsx](../src/spaces/main_space/navigation/MainTabNavigator.tsx)
  : 4 onglets conditionnels.
- Sous-stacks par feature : `ProjectsStack`, `TasksStack`, `MembersStack`.
- Navigation imbriquee inter-stacks :
  `navigation.navigate('Taches', { screen: 'TaskDetail', params: {...}, initial: false })`.

### Questions probables

- **"Pas de couplage entre features ?"** -> Les features n'importent
  jamais directement d'autres features. Les types partages passent par
  `core/contracts`. Les quelques appels cross-feature (ex : Projet ->
  TaskDetail) se font **par nom de route**, pas par import.
- **"Pourquoi Zustand en plus de React Query ?"** -> Separation
  "etat client" (Zustand : auth, filtres, preferences) / "etat serveur"
  (React Query : projets, taches, membres). Outils specialises.
- **"Qu'est-ce qui preserve l'etat entre onglets ?"** -> React Navigation
  conserve l'instance des Stacks de chaque onglet (`lazy: false` par
  defaut). React Query conserve les caches par `queryKey`.

---

## Section 7 : Tests unitaires (10 pts)

### Etat courant

**`npm test` -> 6 suites, 48 tests passants.**

| Fichier | Tests | Couverture |
|---------|-------|------------|
| [permission.service.test.ts](../src/__tests__/permission.service.test.ts) | 15 | `hasPermission`, `hasAllPermissions`, `hasAnyPermission`, `canRead`, `canWrite`, admin vs user |
| [auth.store.test.ts](../src/__tests__/auth.store.test.ts) | 7 | Login success (2 profils), login error, logout, differences d'authorities |
| [cache.service.test.ts](../src/__tests__/cache.service.test.ts) | 7 | set/get round-trip, ecrasement, remove, clearAll, has |
| [network.service.test.ts](../src/__tests__/network.service.test.ts) | 5 | Start, notification on change, no notify on same state, unsubscribe |
| [offline-queue.test.ts](../src/__tests__/offline-queue.test.ts) | 4 | Sentinel, pas d'empilage si online, toast si offline |
| [sync.service.test.ts](../src/__tests__/sync.service.test.ts) | 10 | Enqueue, FIFO, dispatch par `kind`, stop-on-error, invalidation queries |

### Questions probables

- **"Transitions Loading -> Success -> Error ?"** -> Couvertes par
  `auth.store.test.ts` (login success admin, login success user, login
  error).
- **"Le sync offline est-il teste ?"** -> Oui, `sync.service.test.ts`
  couvre l'enqueue, le rejeu FIFO, le stop-on-error, et l'invalidation
  des queries React Query.
- **"Pourquoi pas 100% ?"** -> Priorite aux services critiques (permissions,
  auth, cache, sync) et au contrat publique des hooks. Les composants
  visuels sont testes manuellement ; des tests d'integration via
  `@testing-library/react-native` peuvent etre ajoutes si le perimetre
  le justifie.

---

## Section 8 : Qualite visuelle et fluidite (5 pts)

### Elements verifies

- `SafeAreaView` sur toutes les pages principales (dashboard, listes,
  details, formulaires).
- Police Poppins sur l'ensemble de l'interface.
- Boutons arrondis (`BorderRadius.pill`), cards avec `Shadow.card`,
  badges colores via `StatusBadge`.
- Transitions natives React Navigation (`createNativeStackNavigator`).
- Feedback tactile : `activeOpacity` sur chaque `TouchableOpacity`.
- Toast global centralise via `react-native-toast-message` (success /
  error / info) avec design Poppins.

### Flow dans le code

- [Colors](../src/core/theme/colors.ts), [Typography](../src/core/theme/typography.ts),
  [Spacing + Shadow](../src/core/theme/spacing.ts) : tokens tous
  utilises (aucune couleur hardcodee hors theme).
- [ToastConfig.tsx](../src/core/components/ToastConfig.tsx) : style
  personnalise des toasts.

---

## Pieges a eviter

| Piege | Correction |
|-------|------------|
| Dire "les boutons sont caches" | Dire "les boutons sont **absents du rendu**". `PermissionGate` retourne `null`, pas un element avec `opacity: 0`. |
| Confondre `authorities[]` et `roles[]` | Authorities = permissions granulaires (`project:create`). Roles = categories (`ADMIN`/`USER`). Le code conditionne **uniquement** sur authorities. |
| Justifier MMKV | Implementation C++ via JSI, lectures **synchrones**, ~30x plus rapide qu'AsyncStorage. MMKV 3.x requiert TurboModules (Expo dev build). |
| Zustand vs React Query | Etat client (Zustand : auth, filtres) vs etat serveur (React Query : projets, taches, membres avec cache et invalidation). |
| Repository pattern | Interface abstraite dans `core/repositories/` + implementation mock dans `core/mock/`. Les features consomment l'interface, jamais l'implementation (principe D de SOLID). |
| Sentinel `OfflineQueued` | Evite de dire "la tache est creee" quand elle n'est que mise en file. Les callers testent `isOfflineQueued(result)` dans leur `onSuccess` pour adapter le toast. |
| FIFO stop-on-error | L'ordre des mutations doit etre respecte (dependances logiques). En cas d'echec, on conserve la fautive + la suite pour le prochain cycle, on ne perd aucune action. |
| Pourquoi `networkMode: 'offlineFirst'` sur les queries | Permet a React Query de servir le cache MMKV quand offline sans tenter de fetch inutilement. |

---

## Carte rapide des fichiers critiques

Pour naviguer vite pendant la revue :

- Contrats + types : [src/core/contracts/](../src/core/contracts/)
- Services transverses : [src/core/services/](../src/core/services/)
- Repositories + mocks : [src/core/repositories/](../src/core/repositories/)
  / [src/core/mock/](../src/core/mock/)
- Composants UI partages : [src/core/components/](../src/core/components/)
- Ecrans auth : [src/spaces/auth_space/pages/](../src/spaces/auth_space/pages/)
- Ecrans main : [src/spaces/main_space/features/](../src/spaces/main_space/features/)
- Tests : [src/__tests__/](../src/__tests__/)

---

*Document de preparation -- Cahier de recette BOAZ-STUDY (110 points)*
