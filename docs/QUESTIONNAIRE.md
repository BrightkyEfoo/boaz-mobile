# Questionnaire Technique -- Preparation Revue Live

## BOAZ Projets -- Cahier de Recette (110 points, 8 sections, 30 criteres)

Questions organisees par section du cahier de recette. Format question/reponse avec justification technique detaillee.

---

## Authentification et Securite

### Q1 : Pourquoi expo-secure-store et pas AsyncStorage pour les tokens ?

`expo-secure-store` utilise le Keychain sur iOS et le Keystore sur Android. Ces mecanismes assurent un chiffrement materiel des donnees sensibles. `AsyncStorage` stocke les donnees en clair dans une base SQLite accessible sur le systeme de fichiers. Stocker un JWT dans AsyncStorage constitue une faille de securite exploitable : un attaquant ayant acces au systeme de fichiers peut lire le token et usurper l'identite de l'utilisateur. Le cahier des charges interdit explicitement l'utilisation d'AsyncStorage pour le stockage des tokens.

---

### Q2 : Comment fonctionne le flux d'authentification mock ?

1. L'utilisateur saisit ses identifiants sur l'ecran de connexion.
2. `authService.login()` simule un POST `/auth/token` avec un `setTimeout` de 800 ms.
3. Un JWT mock est genere avec les authorities correspondantes dans le payload.
4. Le token est stocke dans `expo-secure-store`.
5. `permissionService.setAuthorities()` est appele pour initialiser les permissions de l'utilisateur.
6. Les requetes suivantes injectent automatiquement le Bearer token via l'intercepteur Axios.

---

### Q3 : Comment la session persiste au relancement de l'application ?

La fonction `restoreSession()`, appelee dans le `useEffect` de `App.tsx`, verifie si un token existe dans `expo-secure-store`. Si le token est present et non expire, l'utilisateur est connecte directement sans passer par l'ecran de login. Si le token est expire, `silentRefresh()` genere un nouveau token de maniere transparente. Si le rafraichissement echoue, l'utilisateur est redirige vers l'ecran de connexion.

---

## Permissions

### Q4 : Pourquoi authorities[] et JAMAIS roles[] ?

Les authorities offrent une granularite fine : `project:create`, `task:read`, `member:delete`. Chaque permission est explicite et autonome. Les roles sont grossiers : `ADMIN`, `USER`. Ajouter une fonctionnalite revient a ajouter une authority, sans modifier la logique existante des roles. Ce modele correspond a l'Attribute-Based Access Control (ABAC), plus flexible et evolutif que le Role-Based Access Control (RBAC). De plus, deux utilisateurs ayant le meme role peuvent avoir des authorities differentes, ce que le systeme gere nativement.

---

### Q5 : Comment les composants sont-ils proteges ?

Le composant `PermissionGate` utilise le hook `usePermission`, qui appelle `permissionService.hasPermission()`. Si la permission est absente, le composant retourne `null`. Le composant est totalement exclu de l'arbre de rendu : il n'est pas masque avec `opacity: 0` ou `display: none`. Un inspecteur d'elements ne trouvera aucune trace du composant dans le DOM lorsque la permission manque.

---

### Q6 : Comment la navigation change selon les permissions ?

Dans `MainTabNavigator`, chaque `Tab.Screen` est conditionne par une verification de permission : `{permissionService.hasPermission('project:read') && <Tab.Screen />}`. Le profil utilisateur limite ne possede pas l'authority `member:manage`, donc l'onglet Equipe est absent de la navigation. Il ne s'agit pas d'un onglet desactive ou grise : il n'existe pas dans l'arbre de composants.

---

## Mode Offline

### Q7 : Comment fonctionne le cache MMKV ?

Chaque `MockRepository` stocke les donnees dans MMKV apres un chargement reussi via `cacheService.set()`, en y associant un horodatage `cachedAt`. Lorsque l'application est en mode offline, le repository verifie d'abord le cache MMKV et sert les donnees locales. L'horodatage est affiche a l'ecran pour informer l'utilisateur de la fraicheur des donnees consultees.

---

### Q8 : Pourquoi MMKV et pas AsyncStorage pour le cache ?

MMKV est une implementation C++ accessible via JSI (JavaScript Interface), environ 30 fois plus rapide qu'AsyncStorage dans les benchmarks de lecture et d'ecriture. L'avantage determinant pour le mode offline est que les lectures MMKV sont synchrones. Cela simplifie la logique de fallback : les donnees sont immediatement accessibles sans gestion de promesses ni d'etats de chargement intermediaires. MMKV 3.x necessite les TurboModules (nouvelle architecture React Native), ce qui justifie l'utilisation d'un development build au lieu d'Expo Go.

---

### Q9 : Comment fonctionne la synchronisation ?

Le `NetworkService` ecoute les changements de connectivite en continu via NetInfo. A la reconnexion, `SyncService.syncPendingActions()` traite la file d'attente des actions effectuees hors-ligne, dans l'ordre chronologique. Un composant `SyncIndicator` affiche visuellement la progression de la synchronisation. Une fois la synchronisation terminee, les donnees distantes remplacent les donnees locales pour garantir la coherence.

---

## Architecture

### Q10 : Qu'est-ce que le Repository pattern et pourquoi l'utiliser ?

Le Repository definit une interface abstraite (`ProjectRepository`) qui specifie les operations disponibles : `getAll`, `getById`, `create`, etc. L'implementation concrete (`MockProjectRepository`) realise ces operations avec des donnees simulees. Les features importent l'interface, jamais l'implementation. Pour brancher un veritable backend, il suffit de creer `RealProjectRepository` implementant la meme interface, sans toucher aux features, aux stores ou aux composants. C'est le principe d'inversion de dependance, la lettre D du principe SOLID.

---

### Q11 : Pourquoi separer Zustand et React Query ?

Zustand gere l'etat client : authentification, permissions, connectivite reseau, filtres d'interface. Cet etat est synchrone, persistant et local. React Query gere l'etat serveur : projets, taches, membres. Cet etat possede sa propre logique de cycle de vie avec cache, invalidation automatique et background refetch. Melanger ces deux types d'etat dans un systeme unique (par exemple Redux) cree de la complexite inutile. Chaque outil gere le type d'etat pour lequel il est concu.

---

### Q12 : Comment ajouter un vrai backend demain ?

1. Creer `RealProjectRepository` implementant l'interface `ProjectRepository`.
2. Remplacer l'import dans les hooks React Query pour injecter la nouvelle implementation.
3. L'instance Axios, deja configuree avec l'intercepteur Bearer, effectue les appels reseau reels.

Aucun changement n'est necessaire dans les pages, les widgets ou les stores. Seule la couche d'injection de dependance est modifiee.

---

### Q13 : Que signifie "4 etats minimum" par feature ?

Chaque feature gere explicitement 4 etats d'affichage :

- **Loading** : un spinner est affiche pendant le chargement des donnees.
- **Success** : les donnees sont presentes et affichees normalement.
- **Error** : un message d'erreur est affiche avec un bouton de nouvelle tentative.
- **Offline** : les donnees du cache sont affichees avec un indicateur de fraicheur (horodatage).

Le composant `StateRenderer` centralise cette logique pour garantir un traitement uniforme. Un 5eme etat, `isSyncing`, est gere pour indiquer visuellement la synchronisation en cours apres une reconnexion.

---

*Questionnaire technique -- Cahier de recette BOAZ-STUDY (110 points)*
