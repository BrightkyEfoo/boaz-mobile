# Choix Techniques -- Justifications Detaillees

Ce document presente les choix techniques du projet BOAZ Projets et les raisons qui les motivent. Chaque decision est justifiee par des criteres de performance, de maintenabilite, de securite ou d'experience developpeur.

---

## 1. Expo SDK 54 vs React Native CLI

**Choix : Expo SDK 54**

Expo supprime la necessite de configurer manuellement les builds natifs (Xcode, Gradle). Dans le cadre de ce projet, cela represente un gain de temps considerable : pas de `pod install` manuel, pas de configuration Android manuelle, pas de gestion des versions de NDK.

Les librairies requises par le projet (`expo-secure-store`, `react-native-mmkv`, `@react-native-community/netinfo`, `react-native-reanimated`) sont toutes compatibles avec Expo SDK 54. Le module `expo-secure-store` s'integre nativement sans configuration supplementaire, accedant directement au Keychain (iOS) et au Keystore (Android).

L'iteration est plus rapide : le rechargement a chaud fonctionne sans compilation native. Pour un projet de recrutement ou la demonstration du code et de l'architecture prime sur la configuration d'infrastructure, Expo est le choix rationnel.

Note : l'application necessite un development build (voir section 13) et ne fonctionne pas sous Expo Go.

---

## 2. Zustand vs Redux / MobX

**Choix : Zustand 5**

Zustand pese environ 2 Ko minifie. A titre de comparaison, Redux Toolkit avec ses dependances depasse les 30 Ko. Cette difference compte sur mobile ou chaque kilooctet affecte le temps de chargement initial.

Le principal avantage est l'absence de boilerplate. Redux impose une structure actions/reducers/dispatch/selectors avec du code ceremoniel important. Zustand se resume a un `create()` avec un objet d'etat et des fonctions de mise a jour, directement typees par TypeScript sans couche supplementaire.

Les souscriptions selectives (`useAuthStore((state) => state.user)`) garantissent qu'un composant ne se re-rend que lorsque la tranche d'etat qu'il consomme change reellement. Redux necessite `useSelector` avec des comparaisons manuelles ou `reselect` pour obtenir le meme comportement.

L'architecture du projet utilise des stores par domaine (auth, connectivite) plutot qu'un store global monolithique. Zustand supporte naturellement cette approche : chaque store est un hook independant, sans Provider ni contexte React.

---

## 3. React Query (TanStack Query v5) -- separation etat serveur / etat client

**Choix : React Query v5**

React Query resout un probleme fondamental : la separation entre l'etat serveur et l'etat client. L'etat serveur (liste de projets, detail d'une tache) est intrinsequement asynchrone, potentiellement perime et partage entre plusieurs composants. L'etat client (formulaire en cours de saisie, onglet selectionne) est synchrone et local.

Sans React Query, chaque ecran doit gerer manuellement : le chargement initial, la mise en cache, l'invalidation apres mutation, le refetching en arriere-plan, la deduplication des requetes identiques et les etats de transition (loading, error, success). Ce code se repete sur chaque feature avec des variations et des oublis.

React Query fournit tout cela de maniere declarative. Les parametres `staleTime` et `gcTime` definissent la politique de fraicheur. Le hook `useQuery` retourne directement `isLoading`, `isError`, `data` et `error`. Les mutations avec `useMutation` et `queryClient.invalidateQueries` garantissent la coherence du cache apres une ecriture.

Dans ce projet, React Query gere l'etat serveur (projets, taches, membres) tandis que Zustand gere l'etat client (authentification, permissions, connectivite). Cette separation elimine les conflits de responsabilite et simplifie le raisonnement sur chaque couche.

---

## 4. React Hook Form + Zod vs Formik / validation manuelle

**Choix : React Hook Form 7 + Zod 4 avec zodResolver**

React Hook Form utilise des composants non controles (uncontrolled inputs). Concretement, la saisie dans un champ ne declenche pas de `setState` a chaque frappe. Le formulaire ne se re-rend que lors de la soumission ou de la validation. Sur un formulaire d'inscription avec 5+ champs, la difference de performance est mesurable, surtout sur des appareils Android d'entree de gamme.

Formik, en comparaison, re-rend l'arbre entier du formulaire a chaque modification de n'importe quel champ. Pour des formulaires simples, c'est negligeable. Pour des formulaires complexes avec validation en temps reel, cela genere du lag visible.

Zod apporte la validation de schema avec inference de types TypeScript. Un schema Zod definit a la fois la forme attendue des donnees ET le type TypeScript correspondant. Il n'y a pas de desynchronisation possible entre le type et la validation. Le `zodResolver` de `@hookform/resolvers` connecte directement Zod a React Hook Form, ce qui active la validation automatique sur les champs avec des messages d'erreur localises.

---

## 5. Axios + intercepteurs

**Choix : Axios 1.15**

La raison principale est le systeme d'intercepteurs. L'application a besoin de deux comportements transversaux sur les requetes HTTP :

1. **Intercepteur de requete** : injection automatique du header `Authorization: Bearer <token>` sur chaque appel API, sans que chaque feature ait a le gerer manuellement.

2. **Intercepteur de reponse** : detection des erreurs 401 (token expire), declenchement du rafraichissement silencieux (`silentRefresh`) et rejeu automatique de la requete originale avec le nouveau token. Ce mecanisme est transparent pour les features appelantes.

Avec `fetch`, ces deux comportements necessitent un wrapper custom qui reimplemente exactement ce qu'Axios fournit nativement. De plus, Axios offre une gestion typee des erreurs (distinction entre erreur reseau, timeout et erreur serveur via `error.response`, `error.request`, `error.message`) et la transformation automatique JSON des requetes et reponses.

---

## 6. Repository pattern -- inversion de dependance (SOLID)

**Choix : interfaces TypeScript (`ProjectRepository`, `TaskRepository`, `MemberRepository`) avec implementations mock**

Le repository pattern cree une couche d'abstraction entre la source de donnees et la logique metier. L'interface `ProjectRepository` definit le contrat (`getAll`, `getById`, `create`, `update`, `delete`). L'implementation `MockProjectRepository` fournit des donnees fictives avec des delais simules.

L'interet est double :

1. **Developpement decouple** : le front-end avance sans attendre l'API back-end. Les ecrans, la navigation, les permissions et le mode hors-ligne sont entierement testables avec les mocks.

2. **Inversion de dependance (principe D de SOLID)** : les features dependent de l'interface, pas de l'implementation. Remplacer le mock par une implementation API reelle (`ApiProjectRepository`) se fait en changeant l'import a un seul endroit, sans modifier aucune page, aucun widget, aucun hook.

Les modules de haut niveau (pages, features) ne dependent pas des modules de bas niveau (API HTTP, base de donnees). Les deux dependent d'abstractions (interfaces). Ce principe garantit que l'architecture reste flexible face aux changements de source de donnees.

Les autres principes SOLID appliques dans le projet :

- **S -- Single Responsibility** : chaque service a une responsabilite unique (PermissionService gere les permissions, CacheService gere le cache, SyncService gere la synchronisation).
- **O -- Open/Closed** : l'ajout d'une nouvelle feature (nouveau dossier dans `spaces/`) ne necessite pas de modifier les features existantes.
- **L -- Liskov Substitution** : toute implementation de `ProjectRepository` (mock ou API) est interchangeable sans casser le code appelant.
- **I -- Interface Segregation** : les interfaces de repository sont specifiques a chaque domaine (ProjectRepository, TaskRepository, MemberRepository) plutot qu'une interface unique monolithique.

---

## 7. MMKV pour le cache (pas AsyncStorage)

**Choix : react-native-mmkv 3**

MMKV est une librairie de stockage cle-valeur developpee par WeChat, reecrite en C++ avec une interface JSI (JavaScript Interface) directe. Elle est environ 30 fois plus rapide qu'AsyncStorage sur les operations de lecture et d'ecriture.

La difference critique est que les lectures MMKV sont synchrones. `storage.getString(key)` retourne immediatement la valeur sans passer par le bridge asynchrone. Pour un cache hors-ligne qui doit afficher les donnees instantanement au demarrage (avant meme la verification reseau), cette propriete est essentielle.

AsyncStorage est par ailleurs marque comme deprecie pour les nouveaux projets React Native par la communaute. Il passe par le bridge asynchrone ancien (pre-JSI), ce qui ajoute une latence systematique a chaque operation.

Dans ce projet, MMKV stocke le cache des projets, taches et membres pour le mode hors-ligne, ainsi que la file d'attente des actions en attente de synchronisation (`PendingAction`).

Note importante : MMKV 3.x utilise les TurboModules (nouvelle architecture React Native). Cette dependance rend l'application incompatible avec Expo Go, qui ne supporte pas les modules natifs custom. C'est la raison pour laquelle un development build est requis (voir section 13).

---

## 8. expo-secure-store pour les tokens (jamais AsyncStorage)

**Choix : expo-secure-store 15 pour le stockage des tokens JWT**

Les tokens d'acces et de rafraichissement sont des donnees sensibles. Un token d'acces vole permet d'usurper l'identite de l'utilisateur. Un token de rafraichissement vole permet d'obtenir indefiniment de nouveaux tokens d'acces.

`expo-secure-store` stocke les donnees dans le Keychain sur iOS et le Keystore sur Android. Ces mecanismes natifs chiffrent les donnees au niveau du systeme d'exploitation, avec des cles materielles sur les appareils equipes (Secure Enclave sur iOS, TEE sur Android).

AsyncStorage et MMKV stockent les donnees en clair sur le systeme de fichiers. Sur un appareil roote ou jailbreake, ces fichiers sont lisibles par n'importe quelle application.

Principe de securite applique : les tokens ne transitent JAMAIS par un stockage non chiffre. `expo-secure-store` est utilise exclusivement pour `boaz_access_token` et `boaz_refresh_token`. Les donnees non sensibles (cache de projets, preferences) utilisent MMKV.

---

## 9. PermissionGate : composants ABSENTS, pas caches

**Choix : les composants non autorises retournent `null` (absent du rendu)**

Le composant `PermissionGate` verifie la permission requise via le `PermissionService`. Si l'utilisateur ne possede pas la permission, le composant retourne `null`. Le contenu protege n'est pas rendu dans l'arbre React. Il ne s'agit pas d'un `display: none` ou d'une `opacity: 0` -- le composant n'existe tout simplement pas dans l'arbre.

Cette approche applique un principe de securite fondamental : les elements non autorises ne doivent pas exister dans le DOM (ou dans l'arbre React Native). Un `display: none` laisse le composant dans l'arbre, accessible via les outils de debogage ou les technologies d'assistance. Un `opacity: 0` le rend invisible mais interactif. Les deux approches sont des failles de securite.

Avec `null`, il n'y a rien a inspecter, rien a cliquer, rien a exploiter. Le bouton "Nouveau projet" n'existe pas pour un utilisateur en lecture seule. Il n'est pas cache -- il est absent.

---

## 10. authorities[] vs roles[] pour les permissions

**Choix : permissions granulaires par authorities (`project:create`, `task:read`) au lieu de roles (`ADMIN`, `USER`)**

Le champ `roles[]` du JWT est ignore par le `PermissionService`. Seul le champ `authorities[]` est lu. Chaque authority represente une permission atomique sur une ressource specifique : `project:create`, `project:read`, `project:update`, `project:delete`, `task:create`, `task:read`, etc.

Cette approche suit le modele Attribute-Based Access Control (ABAC) plutot que le Role-Based Access Control (RBAC) classique.

Avec des roles, ajouter une nouvelle fonctionnalite (par exemple, l'export de rapports) necessite de modifier la logique de chaque role : "est-ce que ADMIN peut exporter ? est-ce que USER peut exporter ? est-ce que MANAGER peut exporter ?". Le code est parseme de `if (role === 'ADMIN')` qui deviennent rapidement ingerables.

Avec des authorities, ajouter une nouvelle fonctionnalite revient a ajouter une nouvelle authority (`report:export`) et a l'attribuer aux utilisateurs concernes cote back-end. Le front-end ajoute un `<PermissionGate permission="report:export">` et c'est termine. Aucune modification de la logique existante n'est necessaire.

Dans ce projet, le profil Admin dispose de 12 authorities et le profil Utilisateur de 4 authorities. Cette granularite permet de creer facilement des profils intermediaires (par exemple, un chef de projet qui peut creer des taches mais pas supprimer des projets) sans toucher au code front-end.

---

## 11. Architecture par feature (spaces/)

**Choix : organisation du code par domaine fonctionnel plutot que par couche technique**

L'architecture classique par couche (`components/`, `screens/`, `hooks/`, `stores/`) devient problematique des que le projet depasse 10 ecrans. Pour modifier une feature, le developpeur doit naviguer entre 4 a 6 dossiers differents, comprendre les dependances croisees et s'assurer que ses modifications n'affectent pas les autres features.

L'architecture par feature (materialisee ici par les `spaces/`) regroupe tout ce qui concerne un domaine fonctionnel dans un seul dossier : pages, widgets, hooks, store et navigation. La feature "projets" contient `ProjectListPage`, `ProjectDetailPage`, `ProjectCard`, `ProjectsStack` -- tout est au meme endroit.

Les avantages concrets :

- **Isolation** : aucun import croise entre features. La feature "taches" n'importe rien de la feature "projets". Les dependances passent par la couche `core/` partagee.
- **Scalabilite** : ajouter une nouvelle feature (par exemple, "rapports") revient a creer un nouveau dossier dans `features/` avec sa propre structure. Aucune modification des features existantes.
- **Onboarding** : un nouveau developpeur peut comprendre la feature "membres" en lisant uniquement le dossier `members/`, sans avoir besoin de lire le reste du projet.
- **Suppression** : retirer une feature se fait en supprimant un dossier et en retirant son entree dans le navigateur. Pas de nettoyage de code eparpille.

---

## 12. Gestion des 4+ etats (Loading / Success / Error / Offline)

**Choix : chaque ecran de donnees gere explicitement tous les etats possibles via le composant `StateRenderer`**

Le type `DataStatus` de l'application definit 5 etats : `idle`, `loading`, `success`, `error` et `offline`. Le composant `StateRenderer` affiche le rendu adapte a chaque etat :

- **Loading** : indicateur d'activite anime avec le texte "Chargement...".
- **Success** : contenu normal affiche via `children`.
- **Error** : message d'erreur avec un bouton "Reessayer" declenchant un refetch.
- **Offline** : contenu du cache MMKV affiche avec un indicateur de fraicheur ("Donnees hors-ligne, derniere mise a jour : ...").

Cette approche garantit qu'aucun ecran n'affiche un contenu vide inexplique. Chaque etat est traite deliberement. L'utilisateur sait toujours ce qui se passe : les donnees chargent, une erreur est survenue (avec possibilite de reessayer), ou il consulte des donnees en cache car il est hors-ligne.

Le composant `OfflineBanner` affiche un bandeau persistent en haut de l'ecran quand la connectivite est perdue. Le composant `SyncIndicator` signale quand des actions en attente sont en cours de synchronisation. Ces indicateurs completent le `StateRenderer` pour offrir une transparence totale sur l'etat du systeme.

---

## 13. Development build (expo-dev-client) car MMKV necessite TurboModules

**Choix : development build au lieu d'Expo Go**

MMKV 3.x repose sur les TurboModules, composant de la nouvelle architecture React Native. Les TurboModules permettent une communication synchrone entre JavaScript et le code natif via JSI (JavaScript Interface), sans passer par le bridge asynchrone traditionnel. C'est cette propriete qui rend les lectures MMKV synchrones et performantes.

Expo Go est un client pre-construit qui embarque un ensemble fixe de modules natifs. Il ne peut pas charger de modules natifs custom au runtime. MMKV, qui necessite une compilation native (code C++), est donc incompatible avec Expo Go.

Le development build (`expo-dev-client`) resout ce probleme. Il genere un client natif custom qui inclut tous les modules natifs du projet, y compris MMKV. Le workflow devient :

```bash
npx expo prebuild        # Genere les projets natifs iOS et Android
npx expo run:ios         # Compile et lance sur simulateur iOS
npx expo run:android     # Compile et lance sur emulateur Android
```

Cette etape de compilation est necessaire une seule fois (ou apres l'ajout d'un nouveau module natif). Le rechargement a chaud (hot reload) fonctionne ensuite normalement pendant le developpement.

Le compromis est un temps de setup initial plus long par rapport a Expo Go (compilation native requise). Ce compromis est justifie par les gains de performance de MMKV sur l'ensemble de l'application, notamment pour le cache hors-ligne ou la latence de lecture est critique.
