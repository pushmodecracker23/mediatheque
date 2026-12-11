# TP final « Médiathèque » : réponses

**Auteur : Hijazi Yahya**

**Dépôt git : https://github.com/pushmodecracker23/mediatheque** (privé : invitation sur demande)

Ce document contient, pour chaque étape, ce qu'on observe lors des **expérimentations** (Ex.y) et les réponses aux **questions** (Qx.y). Le code rendu est l'état final de l'application (étapes 0 à 14, plus les bonus de l'étape 15).

## Lancer le projet

```bash
npm install
npm run db:reset        # crée db.json à partir de db.seed.json
npm run api             # terminal 1 : API json-server sur http://localhost:3001
npm run dev             # terminal 2 : application sur http://localhost:5173

npm run typecheck       # tsc -b
npm run lint            # oxlint (règles d'import par feature)
npm run build           # tsc -b && vite build
npm run test:run        # Vitest + Testing Library + MSW (sans API)
npm run test:e2e        # bonus B3 : Playwright (lance l'API et Vite si besoin)
npm run dev:mock        # bonus B7 : application sans backend (MSW dans le navigateur)
node scripts/check-db.ts [db-corrompu.json]
```

Comptes : `lea@mediatheque.fr` / `lea`, `tom@mediatheque.fr` / `tom`, `admin@mediatheque.fr` / `admin`.

### Versions utilisées

React 19.3, Vite 8.4 (Rolldown), TypeScript 7.0, React Router 8.5, TanStack Query 5.108, Zod 4.6, Zustand 5.1, React Hook Form 7.93 et @hookform/resolvers 7, Tailwind CSS 4.3, shadcn 4.24 (Radix, style Nova), oxlint 1.97, Vitest 5.1, MSW 3.0, Playwright 1.65.

### Arborescence finale (étape 8 et suivantes)

```
src/
├─ main.tsx                 crée queryClient + routeur, démarre MSW si VITE_MOCK=true (B7)
├─ app/                     App, query-client, router (createRoutes / createAppRouter), RootLayout, RouteError
├─ features/
│  ├─ books/                api/ (schemas, books, queries, mutations), components/, routes/, search.ts, index.ts
│  ├─ auth/                 api, store (Zustand persistant), RequireAuth, UserMenu, LoginPage, index.ts
│  ├─ loans/                LoansPage, LoanRow, LoanCount, index.ts
│  └─ theme/                store (Zustand persistant), ThemeToggle, index.ts
├─ shared/                  api/http.ts, api/report-error.ts, lib/format.ts, lib/utils.ts, ui/ (Panel, Spinner, ErrorView, Field, button, dialog, sonner)
└─ test/                    handlers (mini json-server MSW), server, browser (B7), setup, render-app
```

### Écarts assumés par rapport à l'énoncé

- **Fichiers intermédiaires** : `src/domain/book.ts` est devenu `features/books/api/schemas.ts` (étape 8), et `SORTS` vit dans `features/books/search.ts` (`filters.ts` n'avait plus d'autre contenu après l'étape 7). `sample.ts`, `useBooks.ts`, `App.tsx` (racine) et `NotFound` ont été supprimés comme demandé.
- **`.oxlintrc.json`** : en plus des motifs de l'énoncé, j'ai ajouté `@features/*/**` et `@app/**`. oxlint 1.97 compare les motifs `group` comme des globs stricts (`*` = un seul segment) : `@/features/*/*` ne bloquait donc pas `@/features/books/api/queries` (trois segments). Voir E8.2.
- **`staleTime: 10_000`** (E5.4) est resté dans `app/query-client.ts`, car E9.2 s'appuie dessus.
- **Messages Zod** : les erreurs de type ont aussi leur message français (`z.string("Titre obligatoire")`…), pour qu'un champ absent ne donne pas « Invalid input ».
- **Tests** : `testTimeout: 20_000` et `configure({ asyncUtilTimeout: 5_000 })`, pour laisser de la marge aux postes lents (la suite tourne en ~5 s sur une machine normale).
- **shadcn `sonner.tsx`** : il importait `next-themes`. Je l'ai adapté pour recevoir le thème en prop (`shared/` ne peut pas lire le store du thème).

---

## Étape 0 : Créer le projet

### Expérimentations

**E0.1** La page s'affiche quand même (« Médiathèque abc ») : en développement, Vite ne fait que retirer les types, fichier par fichier, sans les vérifier. `npm run typecheck` échoue avec `src/App.tsx(2,9): error TS2322: Type 'string' is not assignable to type 'number'.`, et `npm run build` échoue avec la même erreur, à l'étape `tsc -b`, avant même `vite build` : aucun `dist/` n'est produit.

**E0.2** Sans relancer Vite, `import.meta.env.API_URL` vaut `undefined` (le `.env` n'est lu qu'au démarrage). Après redémarrage, toujours `undefined` : Vite n'expose au code client que les variables préfixées par `VITE_` (`envPrefix`). C'est une protection : le reste du `.env` ne part pas dans le bundle.

**E0.3** Avec Vite 8.4, le second `npm run dev` est d'abord refusé par un verrou : `Error: Found another Vite dev process for this project at http://localhost:5173/ (PID …). Pass --bypass-lock to bypass this check.` Avec `--bypass-lock`, `strictPort` produit `Error: Port 5173 is already in use` et Vite s'arrête. Sans `strictPort`, Vite affiche `Port 5173 is in use, trying another one...` et démarre sur `http://localhost:5174/`. On se retrouve avec deux applications sur deux origines différentes (localStorage, donc session et thème, séparés), et un onglet resté sur la mauvaise version. `strictPort` préfère une erreur claire à une surprise silencieuse.

**E0.4** `http://localhost:3001/users` et `http://localhost:5173/api/users` répondent tous deux **403** `{"error":"forbidden"}` (le proxy relaie la réponse telle quelle). Le `fetch` de `/api/login` part vers `localhost:5173` (même origine), le proxy le relaie vers `localhost:3001/login`. Réponse **200** `{"id":"u2","email":"lea@mediatheque.fr","name":"Léa Martin","role":"member"}` : pas de mot de passe. (Sans en-tête, le corps part en `text/plain`, mais `server.mjs` le lit quand même.)

**E0.5** Avec `--delay 2000`, la requête dure environ 2,2 s (mesuré : 2,207 s). On lit cette durée dans l'onglet Réseau, colonne « Temps », et dans l'onglet « Timing » de la requête, où presque tout est en « Attente de la réponse du serveur » (TTFB).

### Questions

**Q0.1** Avec le proxy, le navigateur ne parle qu'à une seule origine (`localhost:5173`) : pas de requête cross-origin, donc pas de CORS à configurer, et les cookies restent same-site. L'URL de l'API est relative (`VITE_API_URL=/api`), indépendante de l'hôte et du port de l'API. En production, le proxy de Vite n'existe pas (`vite build` produit des fichiers statiques). Il faut soit un reverse proxy devant l'application (nginx, Caddy, règles de réécriture Netlify/Vercel…) qui sert `dist/` et relaie `/api` vers le backend, soit une URL absolue de l'API au moment du build (`VITE_API_URL=https://api.exemple.fr`), avec CORS configuré côté API.

**Q0.2** Deux outils différents résolvent les imports. `vite.config.ts` sert au bundler, qui charge réellement les modules en développement et au build. Le `tsconfig` sert à TypeScript (vérification de types, éditeur, autocomplétion). Si l'alias manque dans Vite, `tsc` est content mais l'application plante : `Failed to resolve import "@/…"`. S'il manque dans le tsconfig, l'application tourne mais `tsc` (et donc `npm run build`) échoue avec `TS2307: Cannot find module '@/…'`, et l'éditeur souligne tous les imports. Le `tsconfig.json` racine sert en plus au CLI de shadcn, qui y lit l'alias.

**Q0.3** Critère : le paquet est-il importé par le code qui part dans le navigateur ? Si oui, `dependencies` ; si c'est un outil de développement, de build ou de test, `devDependencies`.
- `react`, `zod` : **dependencies** (exécutés dans le navigateur).
- `json-server` : **devDependency** (fausse API de développement).
- `tailwindcss` : **devDependency** (génère un fichier CSS statique au build, rien n'est exécuté au runtime).

Pour une SPA Vite, tout est empaqueté au build : la distinction est surtout documentaire, mais elle compte pour `npm install --omit=dev`, les audits de sécurité et la lisibilité.

**Q0.4** `vite build` transpile et empaquette sans vérifier les types. `tsc -b` vérifie tout le projet (les références `tsconfig.app.json` et `tsconfig.node.json`) et échoue à la moindre erreur de type. `tsc -b && vite build` garantit donc qu'aucune erreur de type n'atteint la production. En E0.1, `vite build` seul aurait produit un bundle avec `"abc"` dans une variable `number`.

**Q0.5** Non. Tout ce qui commence par `VITE_` est recopié en clair dans le JavaScript envoyé au navigateur : n'importe qui peut lire la clé dans l'onglet Sources ou Réseau et utiliser le service payant à nos frais. Un secret reste côté serveur : un petit backend (ou une fonction serverless) appelle le service avec la clé, lue dans une variable d'environnement non `VITE_`, et l'application appelle ce backend, protégé par authentification et limitation de débit.

---

## Étape 1 : Le domaine, typé et validé

### Expérimentations

**E1.1** Ajouter `"poesie"` à `GENRES` : `npm run typecheck` signale la ligne du `satisfies` de `GENRE_LABELS` (`error TS2741: Property 'poesie' is missing in type '{ roman: string; … }' but required in type 'Record<"bd" | … | "poesie" | …, string>'`), la même erreur pour `GENRE_COLORS` dans `GenreBadge.tsx`, et des `TS7053` partout où l'on indexe ces objets avec un `Genre`. Le compilateur trouve tous les endroits à compléter.

**E1.2** `export enum Couleur { Rouge }` donne `error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled.` Cette option (dans `tsconfig.app.json`) n'autorise que la syntaxe TypeScript qu'on peut effacer sans générer de code. Un `enum` produit un objet JavaScript, il ne pourrait donc pas être exécuté par le « type stripping » de Node (`node scripts/check-db.ts`).

**E1.3** Sans `as const`, `GENRES` est un `string[]` et `Genre` devient `string` (au survol : `type Genre = string`). Les erreurs apparaissent là où l'on indexe les objets typés : `GENRE_LABELS[genre]` et `GENRE_COLORS[genre]` donnent `TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ roman: string; … }'` (dans `GenreBadge`, `CatalogFilters`, `BookForm`). On perd surtout la vérification d'exhaustivité d'E1.1.

**E1.4** `check-db.ts` sur `db-corrompu.json` refuse 3 livres : n°2 (`year`), n°5 (`genre` : `"poesie"`, « Genre inconnu ») et n°10 (`author` absent). Le livre n°2 a bien une année, mais c'est une **chaîne** : `"year": "1857"`. Le message passé à `z.number("Année obligatoire")` sert pour toute erreur de type sur ce champ (`invalid_type`), qu'il soit absent ou d'un mauvais type. D'où « Année obligatoire ».

**E1.5** `new Date(2026, 0, 1, 0, 30).toISOString().slice(0, 10)` renvoie `"2025-12-31"` à Paris. `toISOString()` écrit toujours l'instant en **UTC** : 0 h 30 à Paris (UTC+1 en hiver), c'est 23 h 30 UTC la veille. Toute date entre minuit et 1 h (2 h en été) recule d'un jour. `toIsoDate` doit utiliser les composantes locales (`getFullYear`, `getMonth`, `getDate`).

**E1.6** `BookSchema.parse({})` **lève** une `ZodError` qui liste tous les problèmes. `BookSchema.safeParse({})` ne lève rien et renvoie `{ success: false, error }`. On utilise `safeParse` aux frontières où une donnée invalide est un cas normal à traiter (réponse d'API dans `http()`, localStorage dans `merge`, formulaire, `check-db.ts` qui continue après un livre refusé). `parse` sert quand l'échec est une vraie erreur qui doit interrompre, ou quand il ne peut pas échouer (`CatalogSearchSchema.parse`, dont chaque champ a un `.catch()`).

### Questions

**Q1.1** `Book` est **inféré** du schéma : `export type Book = z.infer<typeof BookSchema>`. La forme d'un livre n'est écrite qu'**une seule fois**, dans le schéma Zod, qui sert à la fois de validation à l'exécution et de type statique. Au module 2, on écrivait le type `Card` **et** le prédicat `isCard` à la main : deux descriptions de la même forme, qui pouvaient diverger sans que rien ne le signale.

**Q1.2** `BookInputSchema` décrit ce que l'utilisateur saisit (le corps du `POST /books`), `BookSchema` ce que le serveur renvoie. Les champs gérés par le serveur ne doivent jamais venir du formulaire : `id` (généré par le serveur), `borrowedBy` et `dueDate` (posés par l'emprunt et le retour). D'ailleurs `server.mjs` les écrase au `POST`.

**Q1.3** JSON n'a pas de type date : `JSON.stringify(date)` produit une chaîne ISO, et `JSON.parse` ne la retransforme pas en `Date`. Une date de calendrier `"2026-12-09"` n'a ni heure ni fuseau, alors qu'un objet `Date` représente un instant, dont le jour dépend du fuseau. Le format ISO est aussi universel (indépendant de la langue) et triable comme une chaîne (`_sort=dueDate` fonctionne).

**Q1.4** Construire un `Intl.DateTimeFormat` ou un `Intl.RelativeTimeFormat` coûte cher (chargement des données de la locale, résolution des options). Créés une fois au chargement du module, ils sont réutilisés à chaque appel et à chaque rendu. `timeZone: "UTC"` : `new Date("2026-12-09")` est interprété comme minuit **UTC**. Formatée dans le fuseau local, cette date deviendrait « 8 décembre 2026 » sur un poste à l'ouest de Greenwich (Amériques). En formatant en UTC, on affiche le jour écrit dans la chaîne, partout.

**Q1.5** Avec l'annotation `: Record<string, string>`, l'oubli d'un genre n'est **plus détecté** (n'importe quel ensemble de clés convient), et une faute de frappe (`polcier`) non plus. On perd en plus le type précis de l'objet : il devient `Record<string, string>`, donc `GENRE_LABELS.xyz` compile (et vaut `undefined` à l'exécution), il n'y a plus d'autocomplétion des clés, et `keyof typeof GENRE_LABELS` vaut `string`. `satisfies` vérifie sans élargir le type.

---

## Étape 2 : Composants et listes

### Expérimentations

**E2.1** Sans `key`, la console (développement) affiche `Each child in a list should have a unique "key" prop. Check the render method of BookGrid.` et `npm run lint` donne `warning react(jsx-key): Missing "key" prop for element in iterator.`

**E2.2** Avec `[]`, `SAMPLE_BOOKS.length` vaut `0`, et `0 && …` vaut `0`. React affiche les nombres : la page montre un **« 0 »** sous le titre. C'est le piège du zéro : il faut écrire `books.length > 0 && …` ou un ternaire.

**E2.3** `book.title += " *"` modifie la prop (l'objet partagé de `SAMPLE_BOOKS`) pendant le rendu. En développement, chaque titre a d'abord **deux** astérisques, car `StrictMode` appelle chaque rendu deux fois pour débusquer les rendus impurs. Chaque nouveau rendu (clic sur « Plus d'infos »…) en ajoute encore. En production, un seul par rendu. Un rendu doit être une fonction pure, sans modifier ses props.

**E2.4** `<bookCard … />` : en JSX, un nom en minuscule est un élément HTML natif. TypeScript le refuse : `error TS2339: Property 'bookCard' does not exist on type 'JSX.IntrinsicElements'.` Au module 1, en JavaScript, le navigateur créait un élément inconnu `<bookcard book="[object Object]">`, vide à l'écran, et React avertissait `The tag <bookCard> is unrecognized in this browser`.

**E2.5** `<Panel title="Catalogue" />` donne `error TS2741: Property 'children' is missing in type '{ title: string; }' but required in type 'PanelProps'.` C'est voulu : `children: ReactNode` est obligatoire, un panneau sans contenu est une erreur. Si un panneau vide était légitime, on écrirait `children?: ReactNode`.

### Questions

**Q2.1** À l'étape 2 :
- **Composants** (les fonctions) : 6, à savoir `App`, `Panel`, `BookGrid`, `BookCard`, `GenreBadge`, `Availability`.
- **Éléments** (les objets créés par le JSX à chaque rendu) : environ 50. `<Panel>`, `<BookGrid>`, la `<section>` et le `<h1>` du panneau, la `<div>` de la grille, 6 `<BookCard>`, puis dans chaque carte `<article>`, `<h2>`, `<GenreBadge>` (et son `<span>`), `<p>` (auteur), `<Availability>` (et son `<p>`). Soit 7 × 6 = 42 pour les cartes, plus une dizaine autour.
- **Instances de `BookCard`** : 6, une par livre affiché, chacune avec sa place dans l'arbre et son propre state (à l'étape 3).

**Q2.2** Le composant déclare seulement ce qu'il utilise. Il n'est pas lié à `Book` : il accepte tout objet qui a `borrowedBy` et `dueDate`, et il est plus simple à tester. Par exemple `<Availability book={{ borrowedBy: null, dueDate: null }} />` dans un test, ou avec un objet « emprunt » d'une autre API qui n'a pas tous les champs d'un livre.

**Q2.3** La `key` identifie une instance d'un rendu à l'autre. Avec l'index, après un tri ou un filtre, la position 0 désigne un autre livre : React réutilise la même instance (et son state `showDetails`) pour un livre différent, et une insertion en tête décale tout. `book.id` est stable et unique : l'instance suit le livre.

**Q2.4** Les préfixes Tailwind sont des points de rupture « mobile first » (`min-width`). Par défaut une colonne ; `sm:grid-cols-2`, deux colonnes à partir de 640 px ; `lg:grid-cols-4`, quatre colonnes à partir de 1024 px.

---

## Étape 3 : State, événements, valeurs dérivées

### Expérimentations

**E3.1** Avec `let showDetails = false`, le clic ne fait rien. Deux raisons : modifier une variable locale ne déclenche pas de nouveau rendu (React n'en sait rien), et même si le composant se rendait à nouveau, la fonction serait rappelée et la variable réinitialisée à `false`. Une variable locale n'a pas de mémoire entre deux rendus, contrairement au state.

**E3.2** La console affiche l'**ancienne** valeur. `onChange` demande un nouveau rendu mais ne modifie pas l'objet `filters` du rendu en cours : chaque rendu voit un instantané figé du state. La nouvelle valeur n'existe qu'au rendu suivant.

**E3.3** Avec `key={index}` : on ouvre la première carte, puis on trie par « Plus récents ». La **première position** reste ouverte, mais elle affiche maintenant un autre livre (le plus récent). React associe les instances par `key` : la clé `0` garde son instance, avec `showDetails = true`, qui reçoit simplement une nouvelle prop `book`. Le state appartient à l'instance, pas au livre. Avec `book.id`, l'instance (et son ouverture) suit le livre.

**E3.4** Liste filtrée dans un `useState` mis à jour par un `useEffect` : chaque frappe provoque **deux rendus** (un avec l'ancienne liste, puis un après l'effet), et « Highlight updates » clignote deux fois. Le linter signale `react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders`. Deux raisons de refuser ce code : une **seconde source de vérité** (la liste est une valeur dérivée de `books` et `filters`, à calculer pendant le rendu), et un **rendu incohérent** intermédiaire (les filtres neufs avec l'ancienne liste, la liste vide au premier rendu), en plus d'un rendu inutile.

**E3.5** `{BookCard({ book })}` appelle le composant comme une fonction : l'affichage est d'abord identique, mais les hooks de `BookCard` (`useState`…) deviennent ceux de `BookGrid`. En tapant « du », le nombre de cartes change, donc le nombre de hooks appelés par `BookGrid` change, et React lève `Rendered fewer hooks than expected. This may be caused by an accidental early return statement.` (ou `Rendered more hooks…`). On perd aussi les `key` et l'identité des instances.

**E3.6** React DevTools affiche un badge **Memo ✨** à côté des composants compilés par le React Compiler (mémoïsation automatique). En commentant `babel({ presets: [reactCompilerPreset()] })`, les badges disparaissent : les composants ne sont plus mémoïsés.

### Questions

**Q3.1** Le state des filtres sert à deux enfants, le formulaire de filtres et la liste (avec le compteur). On le place dans leur plus proche parent commun, `App`. Dans `CatalogFilters`, `App` ne pourrait pas le lire pour filtrer la liste : un composant ne lit pas le state de son enfant, il faudrait recopier les filtres avec des effets (deux sources de vérité). Contrôlé, `CatalogFilters` est simple à réutiliser et à tester, et le state a pu migrer vers l'URL à l'étape 7 sans le réécrire.

**Q3.2** `showDetails` est un état d'interface propre à une carte, dont personne d'autre n'a besoin. Le placer dans `App` imposerait un `Set` d'identifiants, ferait se rendre tout l'arbre à chaque clic et couplerait inutilement les composants. On garde le state au plus près de son usage.

**Q3.3** La forme fonctionnelle part de la valeur la plus récente, celle de la file des mises à jour, alors que `{ ...filters, ...changes }` part de l'instantané capturé par la closure du rendu. La seconde forme est fausse dès qu'il y a **plusieurs mises à jour avant le rendu suivant** (deux `onChange` dans le même événement : le second écrase le premier), ou quand le callback s'exécute **plus tard** avec une closure périmée (`setTimeout`, réponse réseau). Le debounce de la recherche (bonus B1) en est un exemple : avec un `filters` périmé, il remettrait l'ancien genre.

**Q3.4** `as Genre` est une assertion : on demande au compilateur de nous croire, sans aucune vérification. Une valeur inconnue (`"poesie"`) entrerait dans le state typée `Genre`. `GENRE_LABELS["poesie"]` vaudrait `undefined`, le filtre ne renverrait rien, et l'erreur se manifesterait loin de sa cause. `parseGenre` vérifie à l'exécution et retombe sur `"tous"`.

---

## Étape 4 : Charger à la main

### Expérimentations

**E4.1** Au rechargement, **deux** requêtes `books` partent, en développement seulement. `StrictMode` monte le composant, le démonte puis le remonte, pour vérifier que l'effet sait se nettoyer : l'effet s'exécute donc deux fois. Ce n'est pas un bug (en production, une seule requête). Le drapeau `ignore` ne supprime pas la première requête, mais le nettoyage du premier effet le passe à `true` : la réponse de la première requête est ignorée et ne touche pas au state. (Pour l'annuler vraiment, il faudrait un `AbortController`.)

**E4.2** TypeScript refuse `useEffect(async () => …)` : `TS2345: Argument of type '() => Promise<void>' is not assignable to parameter of type 'EffectCallback'. Type 'Promise<void>' is not assignable to type 'void | Destructor'.` (oxlint : `Effect callbacks are synchronous to prevent race conditions.`). Un effet doit renvoyer rien ou une fonction de nettoyage, **immédiatement**. Une fonction `async` renvoie une `Promise`, que React prendrait pour le nettoyage, et on ne pourrait plus renvoyer de vrai nettoyage. On déclare une fonction asynchrone dans l'effet et on l'appelle.

**E4.3** Avec `--jitter 2000` et sans `ignore`, les réponses arrivent dans le désordre et c'est la **dernière arrivée** qui gagne. Le `<select>` affiche « Essai » mais la grille montre des BD ou de la SF : une condition de course. Avec `ignore`, changer de genre nettoie l'effet précédent (`ignore = true`), seule la réponse du genre courant peut écrire dans le state, et l'affichage reste cohérent.

**E4.4** `/bookz` : json-server répond 404, `http()` lève une `HttpError` et l'écran affiche « Le chargement a échoué. Le serveur a répondu 404. » avec « Réessayer ». Sans le test `!response.ok`, le corps de la 404 serait validé comme une liste de livres : on obtiendrait « Réponse inattendue du serveur » (ou une `SyntaxError` de `JSON.parse`), un message trompeur qui masque la vraie cause. Pire, un corps d'erreur qui ressemblerait au schéma passerait pour un succès.

**E4.5** Avec `db-corrompu.json`, sur « Tous les genres », l'écran affiche « Réponse inattendue du serveur » et « Réessayer » : un seul livre invalide fait refuser toute la liste (`z.array(BookSchema)`). Sur un genre sans livre corrompu (SF), tout s'affiche. La console montre le `z.prettifyError` : les trois mêmes problèmes que `check-db.ts` (année en chaîne, genre `poesie`, auteur manquant), repérés par leur position dans le tableau reçu (`→ at [i].year`…), et non par le numéro du livre dans le fichier, puisque la liste est triée par titre.

**E4.6** Sans `genre` dans les dépendances, oxlint signale `react-hooks(exhaustive-deps): React Hook useEffect has a missing dependency: 'genre'`. Dans l'application, changer de genre ne relance pas la requête : la grille garde les livres de l'ancien genre, jusqu'à ce que « Réessayer » (qui change `attempt`) recharge avec le genre courant.

### Questions

**Q4.1** Une union discriminée est **une seule** valeur dont le champ `status` dit quels autres champs existent. TypeScript rétrécit le type : dans la branche `success`, `books` existe forcément. Elle rend impossibles les états absurdes que permettent trois states indépendants : `isLoading: true` avec une `error` et des `books` en même temps, ou encore `isLoading: false`, `error: null` et `books: undefined` (rien à afficher).

**Q4.2** `setState({ status: "loading" })` appelé directement dans le corps de l'effet provoque un **rendu en cascade** : React affiche, valide (commit), exécute l'effet, qui redemande aussitôt un rendu. Le linter rappelle qu'un effet sert à se synchroniser avec un système extérieur, et qu'un state mis à jour synchroniquement dans un effet pourrait souvent être dérivé pendant le rendu ou mis à jour dans l'événement qui a causé le changement. C'est une des limites du chargement « à la main ».

**Q4.3** Oui, revenir sur un genre relance la requête, et « Chargement… » réapparaît : rien n'est gardé. Il manque pour la production : un **cache** par genre, la **déduplication** des requêtes identiques, l'affichage des données en cache pendant un rechargement en arrière-plan (stale-while-revalidate), l'**annulation** (`AbortController`), des **réessais** automatiques avec délai, le rechargement au retour sur l'onglet ou à la reconnexion, le nettoyage de la mémoire, le partage des données entre composants, les mutations et l'invalidation, des outils de debug. C'est précisément ce que fournit TanStack Query.

**Q4.4** Le **statut** dit la famille d'erreur : 404 (n'existe pas), 401 (identifiants), 409 (conflit), 500 (panne, on peut réessayer). Le **code métier** précise la raison à l'intérieur d'un même statut : un 409 peut être `isbn_taken`, `already_borrowed` ou `loan_limit`, avec des messages et des actions différents. Écrans concernés : la **fiche** (404 → « Ce livre n'existe pas. » ; 409 `already_borrowed` / `loan_limit` à l'emprunt), la **connexion** (401 → « E-mail ou mot de passe incorrect. ») et le **formulaire d'ajout** (409 `isbn_taken` → erreur sur le champ ISBN).

---

## Étape 5 : TanStack Query

### Expérimentations

**E5.1** Sans `genre` dans la clé, tous les genres partagent l'entrée `["books", "list"]`. Changer de genre ne relance rien (la clé ne change pas, TanStack ne surveille pas la closure de `queryFn`) : la grille reste sur le premier genre, et un rechargement ultérieur (focus…) mélange les genres. Les devtools n'affichent **qu'une seule** entrée.

**E5.2** API arrêtée : par défaut `retry: 3`, donc **4 requêtes** (1 + 3 réessais), espacées de 1 s, 2 s puis 4 s (délai exponentiel). Le message d'erreur arrive après **environ 7 s**. Options : `retry` (et `retryDelay`).

**E5.3** sf → bd → sf : « Chargement… » ne réapparaît pas, les livres de SF s'affichent aussitôt depuis le cache. L'onglet Réseau montre une nouvelle requête : la donnée est « stale » (`staleTime` vaut 0 par défaut), donc rechargée en arrière-plan. Dans les devtools, l'entrée passe de `stale` à `fetching` puis revient à `stale`. Avec `staleTime: 10_000`, si on revient en moins de 10 s, l'entrée est `fresh` et aucune requête ne part.

**E5.4** Au retour sur l'onglet, les requêtes actives et périmées sont relancées (`refetchOnWindowFocus`) : une requête apparaît dans l'onglet Réseau. Avec `staleTime: 10_000`, aucune requête si la donnée a moins de 10 s, puis le rechargement reprend au-delà.

**E5.5** Avec `BookTotal` dans l'en-tête et le catalogue sur « tous », **une seule** requête part : les deux composants utilisent la même clé, ils observent la même entrée du cache et la requête en vol est partagée (déduplication).

**E5.6** Le problème ne revient pas. Chaque genre a sa propre entrée de cache, et le composant affiche toujours celle de la clé courante. Une réponse en retard remplit l'entrée de son propre genre sans toucher à ce qui est affiché.

### Questions

**Q5.1** C'est le `QueryClient` (cache et observateurs) qui s'en charge. Le drapeau `ignore` est remplacé par le fait que l'observateur suit la clé courante et que chaque réponse va dans l'entrée de sa propre clé. L'union `loading / error / success` devient `status` (`isPending`, `isError`, `isSuccess`), lui aussi une union discriminée pour TypeScript. Le compteur `attempt` devient `refetch()`, plus les réessais automatiques.

**Q5.2** `isPending` : aucune donnée en cache pour cette clé (premier chargement). `isFetching` : une requête est en cours, premier chargement **ou** rechargement en arrière-plan. Au retour sur « sf » (E5.3) : `isPending` est faux (données en cache) et `isFetching` est vrai (rechargement de données périmées).

**Q5.3** `staleTime` est la durée pendant laquelle une donnée est considérée fraîche (pas de rechargement automatique au montage, au focus ou à la reconnexion) ; 0 par défaut. `gcTime` est la durée pendant laquelle une entrée **inutilisée** (plus aucun composant ne l'observe) reste en mémoire avant d'être supprimée ; 5 min par défaut. Un long `staleTime` serait dangereux pour la **disponibilité d'un livre** (on afficherait « Disponible » longtemps après l'emprunt par quelqu'un d'autre), un stock, des places restantes, un solde bancaire…

**Q5.4** La factory est l'unique endroit où sont définis la clé, la fonction et les options. La même clé est garantie partout : préchargement dans `BookCard`, `ensureQueryData` dans le loader, `useSuspenseQuery` dans la fiche, `invalidateQueries(bookQueries.all())` après une mutation. Une faute de frappe dans une clé écrite à la main donnerait un cache manqué ou une invalidation sans effet. `queryOptions` relie aussi la clé au type de la donnée (`getQueryData` / `setQueryData` sont typés), et la hiérarchie des clés (`["books", …]`) permet d'invalider toute une famille.

---

## Étape 6 : React Router, une URL par écran

### Expérimentations

**E6.1** Avec `<a href>`, l'onglet Réseau (filtre « Doc ») montre une requête du **document** `/catalogue/12` : la page est entièrement rechargée (HTML, JS, CSS). L'application redémarre de zéro, les entrées des devtools de Query disparaissent (le cache est vide), puis sont rechargées. `Link` navigue côté client (`history.pushState`), sans recharger.

**E6.2** Sans `<Outlet />`, `/catalogue` n'affiche que l'en-tête : la route enfant correspond bien, mais le layout ne lui réserve aucun emplacement.

**E6.3** `bookId` est de type `string | undefined`. `useParams` n'est pas relié à la configuration des routes : le composant pourrait être rendu sous une autre route, sans `:bookId`, et rien ne permet à TypeScript de le savoir. (Le typage des paramètres n'existe qu'en mode framework, grâce à la génération de types.)

**E6.4** Genre « sf », fiche, puis « ← Retour au catalogue » : le catalogue revient sur « Tous les genres ». Pareil avec le bouton précédent. Le filtre vivait dans le state de la page, détruit au démontage, et l'URL `/catalogue` ne contient rien.

**E6.5** En rouvrant la même fiche, « Chargement du livre… » ne réapparaît pas : `["books", "detail", "12"]` est encore en cache (`gcTime` de 5 min), donc `isPending` est faux et la fiche s'affiche aussitôt (avec, si elle est périmée, un rechargement discret en arrière-plan).

### Questions

**Q6.1** Pour `/catalogue/12`, deux niveaux correspondent. La route racine `path: "/"` affiche `RootLayout` (en-tête, navigation et `<main>` avec l'`<Outlet />`), avec `RouteError` comme `errorElement`. La route enfant `catalogue/:bookId` affiche `BookPage` dans l'`Outlet`, avec `params = { bookId: "12" }`. À l'étape 9 s'y ajoute la route sans path, qui n'affiche rien elle-même mais fournit son `errorElement`.

**Q6.2** Le routeur porte l'état de navigation, l'écoute de l'historique et le chargement des données (loaders). Créé dans un composant, il serait recréé à chaque rendu : perte de la navigation en cours, remontage de tout l'arbre, loaders relancés. Créé une seule fois, hors de React, il peut aussi commencer à charger les données **avant** le rendu (`createAppRouter(queryClient)` est appelé une fois dans `main.tsx`).

**Q6.3** `NavLink` est un `Link` qui sait s'il est actif : `className` / `style` / `children` en fonction de `isActive`, et `aria-current="page"`. Il sert aux menus de navigation. `Link` rend un vrai `<a>`, déclaratif, accessible (ouvrir dans un onglet, clic milieu, copier le lien). `useNavigate` navigue **depuis le code**, après une action (connexion réussie, livre créé) ; ce n'est pas un lien, donc à réserver à ces cas.

**Q6.4** `replace` remplace l'entrée courante de l'historique (`/`) par `/catalogue` au lieu d'en ajouter une. Sans lui, l'historique contient `/` puis `/catalogue`. Au bouton précédent, on revient sur `/`, qui redirige aussitôt vers `/catalogue` : l'utilisateur est piégé et ne peut plus revenir à la page d'avant.

---

## Étape 7 : L'URL est un état, la pagination par le serveur

### Expérimentations

**E7.1** L'URL filtrée ouverte dans un nouvel onglet affiche exactement le même catalogue : l'état est partageable et peut être mis en favori. E6.4 : le **bouton précédent** restaure maintenant le filtre (l'entrée d'historique contient `?genre=sf`). Le lien « ← Retour au catalogue » pointe toujours vers `/catalogue` sans paramètres, donc il remet les filtres à zéro : le défaut n'est corrigé que pour l'historique.

**E7.2** `/catalogue?genre=poesie&page=-3&sort=prix` affiche le catalogue par défaut (tous les genres, tri par titre, page 1) : chaque `.catch()` a remplacé la valeur invalide, et les `<select>` montrent « Tous les genres » et « Titre (A → Z) ». Sans le `.catch` de `genre`, `parseCatalogSearch` lève une `ZodError` pendant le rendu de `CatalogPage`. C'est l'**`errorElement` de la route sans path** (`RouteError` → `ErrorView`) qui s'affiche sous l'en-tête, avec le message de Zod (`Invalid option: expected one of "roman"|…`). Avec le bonus B6, l'erreur est aussi envoyée à `POST /errors`.

**E7.3** Avec `replace: true`, après avoir tapé « fond », le bouton précédent revient à la page d'avant le catalogue (ou à l'état de filtres précédent). Avec `replace: false`, chaque modification de la recherche crée une entrée d'historique : « fon », « fo », « f »… (avec le debounce du bonus B1, une entrée par pause plutôt que par lettre). Je préfère `replace` : l'historique doit contenir des étapes de navigation, pas des frappes au clavier.

**E7.4** Avec `--delay 800` et `keepPreviousData`, l'ancienne page reste affichée, en transparence, jusqu'à l'arrivée de la nouvelle. La mise en page ne saute pas et les boutons de pagination restent en place. Sans, chaque nouvelle page n'a pas de donnée (`isPending`) : la grille est remplacée par « Chargement… » pendant 800 ms, la pagination disparaît puis revient, la page saute.

**E7.5** Sans `filters` dans la clé, changer de genre (ou de page, de tri, de recherche) ne relance aucune requête : la grille et le compteur restent ceux du premier chargement. C'est plus grave qu'à l'étape 5 : à l'étape 5 seul le genre passait par le serveur, la recherche et le tri restaient locaux et fonctionnaient encore. Ici **tout** est filtré, trié et paginé par le serveur : plus aucun filtre ni la pagination ne fonctionnent, et l'écran affiche des données qui ne correspondent pas à l'URL.

**E7.6** Sans debounce, taper « fondation » lettre par lettre envoie **9 requêtes** (`f`, `fo`, … `fondation`), dont une seule est utile, la dernière. Avec le bonus B1 (300 ms sans frappe), une seule requête pour une saisie continue.

### Questions

**Q7.1** Parce que l'URL ne vient pas seulement de notre code : l'utilisateur peut la modifier à la main, elle peut venir d'un favori ou d'un lien ancien (un genre renommé depuis), d'un e-mail, d'un autre site. C'est une donnée externe. La valider donne des valeurs typées (`page` devient un nombre), des valeurs par défaut au lieu d'un plantage, et évite d'envoyer n'importe quoi à l'API.

**Q7.2** Un nouveau filtre change l'ensemble des résultats. La page 3 de l'ancienne liste n'existe peut-être plus (la SF tient sur une page) : on afficherait « Aucun livre ne correspond. » alors qu'il y a des résultats. Et l'utilisateur attend de voir les premiers résultats de sa nouvelle recherche.

**Q7.3** Côté **client** : filtrage instantané, sans réseau ni charge serveur, code simple. Côté **serveur** : on ne transfère qu'une page, ce qui tient avec un très gros catalogue ; le tri et la recherche peuvent utiliser les index de la base ; la pagination est partageable. Le client ne suffit plus au-delà de quelques centaines ou d'un millier de livres : à ~300 octets par livre, 1 000 livres font déjà 300 Ko de JSON à télécharger et à filtrer à chaque visite. Une vraie médiathèque en a des dizaines de milliers.

**Q7.4** `useSuspenseQuery` suspend dès qu'il n'y a pas de donnée pour la clé courante. Chaque frappe crée une nouvelle clé, donc à chaque lettre le composant suspendrait : le `fallback` de `<Suspense>` remplacerait toute la page, **y compris le champ de recherche**, qui perdrait le focus et sa saisie. Et `placeholderData` / `keepPreviousData` ne s'applique pas en mode Suspense (il faudrait des transitions).

---

## Étape 8 : Ranger par feature

### Expérimentations

**E8.1** `import { bookQueries } from "@/features/books"` dans `shared/ui/ErrorView.tsx` donne `error eslint(no-restricted-imports): '@/features/books' import is restricted from being used by a pattern. help: shared/ ne dépend d'aucune feature`.

**E8.2** `features/loans/tmp.ts` qui importe `@/features/books/api/queries` : **avec le `.oxlintrc.json` de l'énoncé, oxlint 1.97 ne signale rien.** Il compare les motifs comme des globs stricts, où `*` correspond à un seul segment. `@/features/*/*` attrape donc `@/features/books/search`, mais pas `@/features/books/api/queries` (ESLint, lui, utilise la sémantique gitignore et l'aurait attrapé). J'ai ajouté `@/features/*/**` au motif. On obtient alors `error eslint(no-restricted-imports): '@/features/books/api/queries' import is restricted from being used by a pattern. help: Importer une autre feature par son index.ts`. Correction : `import { bookQueries } from "@/features/books";`, qui passe.

**E8.3** `@/features/books/api/queries` dans `CatalogPage.tsx` est **refusé** de la même façon : la règle ne sait pas distinguer « la même feature » d'« une autre feature ». On impose donc les chemins relatifs à l'intérieur d'une feature. Une feature est une unité autonome : déplacée ou renommée, ses imports internes restent valides. Un import par alias signale toujours qu'on franchit une frontière, et doit alors passer par `index.ts`. On évite aussi qu'une feature s'importe elle-même par son `index.ts`, ce qui créerait des imports circulaires.

### Questions

**Q8.1** Tout le code d'une fonctionnalité (API, composants, routes, tests) est au même endroit. Pour supprimer une fonctionnalité, on supprime **un dossier** et ses quelques usages (routes, exports), que TypeScript signale. Avec `components/`, `hooks/`, `api/` à la racine, une fonctionnalité est éparpillée dans tous les dossiers, ce qui rend difficile de tout retrouver ou de savoir si un fichier est encore utilisé ; le couplage entre fonctionnalités est invisible. Une feature a aussi une API publique (`index.ts`), et une équipe peut en être propriétaire.

**Q8.2** `shared/` est la couche de base, utilisée par tous. S'il dépendait d'une feature, on aurait des cycles (`feature → shared → feature`), il ne serait plus réutilisable, et une modification dans une feature pourrait casser toute l'application. Il deviendrait un fourre-tout couplé à tout. Le sens des dépendances reste `app → features → shared`.

**Q8.3** La règle du linter : aucun fichier extérieur à la feature (autre feature, `shared/`) ne peut importer autre chose que `@/features/books`, c'est-à-dire son `index.ts`. Les fichiers internes ne sont importés qu'en relatif, par la feature elle-même. Tant que les exports d'`index.ts` gardent le même contrat, l'intérieur peut changer librement. Et TypeScript vérifie tous les usages du contrat.

---

## Étape 9 : Charger avec la navigation, Suspense et erreurs

### Expérimentations

**E9.1** Avec `--delay 1500` : à l'étape 6, le clic change l'URL aussitôt, la fiche affiche « Chargement du livre… » pendant 1,5 s, et la requête ne part qu'**après** le rendu de la page. À l'étape 9, la requête part **au clic**, dans le loader : le catalogue reste affiché avec la barre fine en haut (`navigation.state === "loading"`), puis la fiche apparaît directement avec ses données. Si le lien a été survolé, la requête est déjà partie et la fiche s'ouvre instantanément.

**E9.2** Au survol d'un lien « Voir la fiche », un `GET /books/12` part (`prefetchQuery`). En cliquant dans la seconde, **aucune** nouvelle requête : le loader trouve la donnée en cache (`ensureQueryData`) et elle est encore fraîche pour `useSuspenseQuery`. Vingt secondes plus tard, la donnée est périmée : le survol relance un `GET` (un `prefetchQuery` sur une donnée périmée recharge), et à l'ouverture la fiche recharge en arrière-plan. C'est le réglage **`staleTime`** du `QueryClient` (10 s ici) qui explique la différence. Avec la valeur par défaut, 0, même le clic une seconde après le survol provoquerait un second `GET` au montage.

**E9.3** `throw new Error("boom")` dans `BookPage` : l'`errorElement` de la route sans path affiche `ErrorView` (« boom ») **sous l'en-tête**, et la navigation reste utilisable (B6 : l'erreur est envoyée à `POST /errors`). Sans cet `errorElement`, l'erreur remonte jusqu'à celui de la route racine, qui remplace **toute** la page, en-tête compris.

**E9.4** Sans loader mais avec `useSuspenseQuery`, la page fonctionne : le composant suspend pendant la requête, et c'est le `<Suspense fallback={<Spinner />}>` du `RootLayout` qui affiche « Chargement… ». On a perdu le démarrage de la requête au clic (elle repart au rendu, en cascade), le maintien de l'ancienne page avec la barre de navigation, et le traitement de la 404 : `/catalogue/999` affiche maintenant `ErrorView` « Le serveur a répondu 404. » au lieu de « Page introuvable / Ce livre n'existe pas. », car seul le loader transformait la `HttpError` en réponse `data(…, { status: 404 })`.

### Questions

**Q9.1** Avec un `useEffect`, la requête démarre après le rendu **et** le commit du composant, donc après la navigation et le rendu. Avec `useQuery`, au montage du composant, toujours après la navigation et le rendu de la page. Avec un loader, **dès le début de la navigation**, avant le rendu de la page (et même plus tôt, au survol, avec le préchargement).

**Q9.2** Avec `useLoaderData`, la donnée vit dans le routeur et ne se met à jour que si la route est revalidée. En passant par le cache de TanStack Query, il n'y a qu'**une** source de vérité, partagée par la carte (préchargement), la fiche, `LoanCount` et la liste des emprunts. Après un emprunt, `invalidateQueries(["books"])` met la fiche à jour automatiquement, sans revalider la route. On garde aussi le rechargement en arrière-plan, `staleTime`, la déduplication avec le préchargement, les mises à jour optimistes (`setQueryData`) et les devtools. Le loader se contente de démarrer la requête tôt.

**Q9.3** `data` est de type `Book`, jamais `undefined`. `useSuspenseQuery` ne rend que lorsqu'il y a une donnée : tant qu'elle manque, il **suspend** (le `<Suspense>` affiche son fallback) ; en cas d'erreur, il la **lance** vers le périmètre d'erreur (`errorElement`). Le composant ne voit donc que le cas « succès ».

**Q9.4** Le catalogue change de clé à chaque filtre et à chaque page. Avec `useQuery` et `keepPreviousData`, il garde l'ancienne page affichée, ne démonte pas les filtres (le champ garde le focus), et affiche un chargement ou une erreur avec « Réessayer » sur place. La fiche n'a qu'une clé par URL, chargée par le loader avant le rendu : `useSuspenseQuery` simplifie le composant (pas de branches chargement / erreur, `data` toujours défini), et les erreurs passent par l'`errorElement` et la 404 du loader.

---

## Étape 10 : L'état global, la session et le thème

### Expérimentations

**E10.1** `useAuthStore((s) => ({ user: s.user }))` crée un **nouvel objet** à chaque appel du sélecteur. `useSyncExternalStore` croit que l'état change en permanence : la console affiche `The result of getSnapshot should be cached to avoid an infinite loop`, puis l'erreur `Maximum update depth exceeded` (boucle infinie). Zustand 5 n'utilise plus d'égalité personnalisée par défaut. `useShallow` corrige ce sélecteur : `useAuthStore(useShallow((s) => ({ user: s.user })))` compare les propriétés de l'objet une à une et renvoie l'ancienne référence si elles sont égales.

**E10.2** `mediatheque-auth` contient `{"state":{"user":{"id":"u2","email":"lea@mediatheque.fr","name":"Léa Martin","role":"member"}},"version":0}`. Avec `"admin"` à la place de `"member"`, après rechargement, le lien « Administration » apparaît et `/admin` affiche le formulaire : le client fait confiance au localStorage (et json-server accepterait même le `POST`). Pour que cela ne serve à rien, l'API devrait **authentifier chaque requête** (session ou jeton signé par le serveur) et **vérifier le rôle côté serveur** pour `POST /books`. Le changement local ne modifierait alors que l'affichage.

**E10.3** Avec `"superadmin"`, la session disparaît : l'utilisateur est déconnecté, « Se connecter » réapparaît. La validation du `merge` échoue (le rôle n'est pas dans l'enum), donc la valeur stockée est ignorée. Ligne responsable : `return result.success ? { ...current, ...result.data } : current;`.

**E10.4** Sans `defaultValue={state.email}`, l'e-mail saisi est **effacé** après une connexion ratée. Avec `<form action={fn}>`, React 19 réinitialise les champs non contrôlés du formulaire une fois l'action terminée, comme un envoi HTML classique. `defaultValue={state.email}` remet la valeur conservée dans l'état de l'action.

**E10.5** `useFormStatus()` appelé dans `LoginPage` renvoie toujours `pending: false` : le bouton n'affiche jamais « Connexion… ». Ce hook lit l'état du `<form>` **parent** du composant qui l'appelle. `LoginPage` rend le formulaire mais n'est pas à l'intérieur ; il faut un composant enfant du `<form>` (`SubmitButton`).

**E10.6** `/login?redirect=https://example.com` : après connexion, on arrive sur **/catalogue** (`safeRedirect` refuse ce qui ne commence pas par `/`, ou qui commence par `//`). Ce test évite une **redirection ouverte**. Un attaquant enverrait un lien vers notre vrai site, la victime se connecterait en confiance, puis serait renvoyée vers un site piégé (par exemple une fausse page « mot de passe incorrect, réessayez » qui vole ses identifiants).

### Questions

**Q10.1** Ce sont des états **globaux côté client** (état d'application), utilisés par des composants éloignés (en-tête, pages, gardes de routes) et persistés. Ce ne sont pas des données serveur à mettre en cache. Zustand plutôt qu'un Context : pas de Provider ; chaque composant s'abonne à une **tranche** via un sélecteur et ne se rend que si elle change (un Context fait se rendre tous ses consommateurs à chaque changement de valeur) ; le store est utilisable hors de React (`useAuthStore.setState` dans les tests et le setup, `getState()`) ; `persist` est fourni ; moins de code.

**Q10.2** Le localStorage est une donnée externe. Peuvent y écrire : l'utilisateur (DevTools), une extension, un script injecté (XSS), une ancienne version de l'application qui stockait un autre format. Sans validation, le type `User` mentirait : plantages (`user.name` absent) ou droits affichés à tort. Avec `merge` et Zod, une valeur invalide est ignorée et le type reste vrai à l'exécution.

**Q10.3** Dans un **cookie `httpOnly`** (avec `Secure` et `SameSite`). JavaScript ne peut pas le lire, donc une faille XSS ne peut pas voler le jeton, et le navigateur l'envoie tout seul à l'API. Un jeton dans le localStorage est lisible par n'importe quel script de la page. Le cookie demande en contrepartie une protection CSRF (`SameSite`, jeton anti-CSRF). Le store ne garde que les informations d'affichage (nom, rôle).

**Q10.4** Le formulaire de connexion a deux champs, pas de validation par champ et une seule erreur serveur. Les Actions de React 19 suffisent, sans bibliothèque : `useActionState` porte l'erreur et l'e-mail saisi, `useFormStatus` l'état d'envoi, les champs restent non contrôlés, et le formulaire fonctionne avec `FormData` (amélioration progressive). React Hook Form apporte surtout la validation par champ avec un schéma, les erreurs serveur sur un champ précis, et les états modifié / touché : utile pour le formulaire d'ajout, superflu ici.

**Q10.5** Oui : l'effet synchronise React avec un **système extérieur**, la classe `dark` de `<html>`, hors de l'arbre de React. C'est exactement le rôle d'un effet. En E3.4, l'effet synchronisait un state React avec d'autres données React : une valeur dérivée, à calculer pendant le rendu. (Limite : la classe est posée après le premier affichage, donc un bref flash clair au rechargement en mode sombre ; un petit script dans `index.html` l'éviterait.)

---

## Étape 11 : Emprunter et rendre, les mutations

### Expérimentations

**E11.1** Sans `onSuccess`, après l'emprunt, la fiche affiche encore « Disponible » avec le bouton « Emprunter », le compteur de l'en-tête ne bouge pas, et « Mes emprunts » ne liste pas le livre. Cela dure jusqu'à ce que ces requêtes soient rechargées : au moins `staleTime` (10 s), puis au prochain montage, focus ou navigation. Un second clic donnerait même un 409 `already_borrowed` (« Quelqu'un vient d'emprunter ce livre. ») alors que c'est nous.

**E11.2** Le message « Quelqu'un vient d'emprunter ce livre. » s'affiche, mais la fiche dit encore « Disponible » avec le bouton, car `onSuccess` ne s'exécute pas en cas d'erreur. Avec `onSettled`, l'invalidation a lieu aussi après l'échec : la fiche se recharge et affiche « Emprunté, retour prévu le 31 décembre 2026 », le bouton disparaît.

**E11.3** Avec `--delay 2000`, le livre disparaît **immédiatement** au clic (mise à jour optimiste), et le compteur de l'en-tête diminue aussi (même clé de cache). API arrêtée : le livre disparaît, puis la requête échoue (le proxy répond 500), il **revient** dans la liste et « Le retour a échoué : le livre est revenu dans la liste. » s'affiche.

**E11.4** Sans `onError`, API arrêtée : le livre **ne revient pas**, alors que le message affirme le contraire. `onSettled` lance bien un rechargement de la liste, mais ce rechargement échoue aussi (le serveur est injoignable), et le cache garde la version optimiste. `onSettled` compte sur le serveur pour rétablir la vérité ; quand il ne répond pas, seul `onError` peut restaurer la photo, localement, sans réseau.

**E11.5** Avec `splice`, on modifie **en place** le tableau du cache, et `previous` est ce **même** tableau : la photo est donc modifiée aussi, et `onError` « restaure » un tableau d'où le livre a déjà disparu. Le retour arrière ne marche plus. De plus, la référence ne change pas, donc React et TanStack Query peuvent ne pas voir le changement. Principe en jeu : l'**immuabilité** (on ne modifie pas une donnée partagée, on en crée une nouvelle).

**E11.6** Sans `disabled`, un double clic rapide envoie **deux PATCH**. Le premier réussit, le second reçoit `409 already_borrowed`, et la fiche affiche « Quelqu'un vient d'emprunter ce livre. » alors que l'emprunt a réussi (l'état de la mutation reflète le dernier appel).

### Questions

**Q11.1** Le nombre d'emprunts est une **donnée serveur** (dérivée de `borrowedBy` côté serveur). Elle change avec chaque emprunt ou retour, éventuellement depuis un autre onglet ou par un bibliothécaire, et doit être rechargée. La recopier dans Zustand créerait une seconde source de vérité, à synchroniser à la main. Lue depuis le cache (`bookQueries.borrowedBy`), elle est mise à jour par l'invalidation et par la mise à jour optimiste du retour.

**Q11.2** La clé est comparée par **préfixe** : toutes les entrées dont la clé commence par `"books"` sont concernées, à savoir les listes (chaque combinaison de filtres), les fiches, les emprunts (`borrowedBy`) et les nouveautés. Toutes sont marquées périmées, mais seules les requêtes **actives** (observées par un composant monté : la page affichée, `LoanCount` dans l'en-tête) sont rechargées tout de suite. Les autres le seront quand un composant les utilisera de nouveau.

**Q11.3** Un retour ne peut pas être refusé par une règle métier, et son résultat est prévisible (le livre quitte la liste) : on peut l'afficher tout de suite et revenir en arrière en cas de panne. Un emprunt peut être refusé par des règles que seul le serveur connaît (`already_borrowed`, `loan_limit`) ; afficher un succès puis l'annuler serait trompeur, l'utilisateur doit savoir s'il a vraiment le livre.

**Q11.4** `cancelQueries` annule les requêtes en vol sur la clé des emprunts (par exemple un rechargement déclenché par le focus ou une invalidation précédente). Sans lui, une requête partie **avant** la mutation, qui renvoie l'ancienne liste avec le livre, pourrait arriver **après** notre mise à jour optimiste et l'écraser : le livre réapparaîtrait, puis disparaîtrait de nouveau après `onSettled`.

**Q11.5** Le serveur renvoie un code stable, lisible par une machine, et le client choisit les mots. Il peut traduire (i18n), adapter le ton et le contexte (« rendez un livre d'abord »), changer un texte sans toucher à l'API, et réagir différemment selon le code (`isbn_taken` → erreur sur le champ ISBN). Plusieurs clients (web, mobile, administration) peuvent présenter la même erreur différemment, et les codes se testent facilement.

---

## Étape 12 : Le formulaire d'administration

### Expérimentations

**E12.1** Sans `valueAsNumber: true`, une année valide produit « Année obligatoire ». Un `<input type="number">` renvoie une **chaîne** (`"1991"`), et `z.number("Année obligatoire")` refuse une chaîne avec ce message, exactement comme pour le livre n°2 de `db-corrompu.json` en E1.4.

**E12.2** Avec l'ISBN d'un livre existant (`9782625276015`, Dune), le client le juge valide, le `POST` part, le **serveur** répond 409 `isbn_taken`, et « Cet ISBN est déjà au catalogue » s'affiche sous le champ ISBN (`setError`). Avec `9782253063338`, « Clé de contrôle invalide » vient du **client** (le `refine` de Zod), sans aucune requête.

**E12.3** Avec `createBook.mutate(input)` sans `await`, `onSubmit` se termine tout de suite : `isSubmitting` repasse à `false` immédiatement et le bouton redevient cliquable pendant les 2 s d'envoi. On risque des doubles envois (doublons, ou un 409 `isbn_taken` au second). En plus, `onCreated` ne peut plus recevoir le livre créé (`mutate` ne renvoie rien), et les erreurs ne passent plus par le `try/catch`, donc plus de `setError`.

**E12.4** Dans le champ « Titre » du formulaire, aucun composant ne se rend à chaque frappe : React Hook Form utilise des champs **non contrôlés**, lus par référence, sans state React (un rendu n'a lieu que quand les erreurs changent). Dans la recherche du catalogue, chaque frappe rend `CatalogFilters` (state local de la saisie), et à l'écriture dans l'URL toute la `CatalogPage` et sa grille. Avant le bonus B1, chaque frappe changeait l'URL et rendait toute la page. C'est la différence entre champ contrôlé et non contrôlé.

**E12.5** À la première visite de `/admin` en admin, un fichier JavaScript supplémentaire est téléchargé. Après `npm run build`, c'est le chunk `AdminPage-[hash].js` (~84 Ko : la page, `BookForm`, React Hook Form, le resolver Zod, la modale) ; en développement, `AdminPage.tsx` et ses modules. Il n'est **pas** téléchargé pour Léa : `RequireAuth role="admin"` la redirige avant que le composant `lazy` soit rendu, donc l'`import()` n'est jamais exécuté.

**E12.6** Un clic sur le label « Titre » donne le focus au champ (`htmlFor` relié à l'`id` créé par `useId`). Après une erreur, le champ porte `aria-invalid="true"` et `aria-describedby="«…»-error"`, qui pointe vers le `<p>` du message. Un lecteur d'écran annonce le champ comme invalide et lit le message quand le champ reçoit le focus ; `aria-invalid` sert aussi au style (bordure rouge).

### Questions

**Q12.1** **Un seul** fichier : `features/books/api/schemas.ts` (`.min(1500, …)` dans `BookInputSchema`). Le type (`z.infer`), le formulaire (`zodResolver`) et la validation des réponses (`BookSchema` étend `BookInputSchema`) suivent automatiquement. Il resterait à mettre à jour les tests qui vérifient la borne, et le serveur. Attention, puisque `BookSchema` en hérite : un livre déjà au catalogue daté de 1455 serait désormais refusé à la lecture.

**Q12.2** La validation côté client se contourne (curl, DevTools, script, ancienne version de l'application) : elle sert le confort de l'utilisateur, la sécurité se joue sur le serveur, qui ne doit faire confiance à aucune entrée. L'unicité dépend de **toutes** les données de la base, que le client ne connaît pas (il n'a qu'une page) et qui peuvent changer à tout instant (un autre bibliothécaire ajoute le même ISBN en même temps). Seul le serveur, idéalement avec une contrainte d'unicité en base, peut la vérifier de façon atomique.

**Q12.3** La **connexion** a deux champs, pas de règle par champ et une seule erreur serveur : les Actions de React 19 (`useActionState`, `useFormStatus`) suffisent, sans dépendance. L'**ajout de livre** a cinq champs typés, une validation par champ avec le schéma Zod partagé, une conversion en nombre (`valueAsNumber`), des erreurs serveur ciblées (`setError("isbn")`) et `isSubmitting` : c'est le terrain de React Hook Form, performant grâce aux champs non contrôlés.

---

## Étape 13 : Style et composants, Tailwind et shadcn/ui

### Expérimentations

**E13.1** Le contenu de la modale n'est pas dans `#root` : Radix le rend dans un **portail**, en fin de `<body>` (avec l'overlay). `BookForm` utilise pourtant `useQueryClient` : le contexte React suit l'arbre des **composants**, pas l'arbre du DOM. Dans l'arbre React, `BookForm` reste un enfant d'`AdminPage`, lui-même sous `QueryClientProvider`.

**E13.2** Avec Tab, le focus fait le tour des éléments **de la modale** (champs, liste des genres, bouton « Ajouter au catalogue », bouton de fermeture) puis recommence au début, sans jamais en sortir (piège à focus). Échap ferme la modale et le focus **revient sur le bouton « Nouveau livre »** qui l'avait ouverte.

**E13.3** La fausse modale `fixed inset-0` dans un parent `relative h-20 overflow-hidden [transform:translateZ(0)]` ne couvre que la petite boîte de 80 px. Un ancêtre avec `transform` devient le bloc conteneur des éléments `fixed` (ils ne sont plus positionnés par rapport à la fenêtre), et `overflow-hidden` les rogne. Avec `createPortal(…, document.body)`, l'élément est rendu directement dans `<body>` : il est de nouveau positionné par rapport à la fenêtre et couvre tout l'écran, sans être prisonnier des contextes d'empilement des parents.

**E13.4** `cn("px-2 text-sm", "px-4")` donne `"text-sm px-4"` : la fusion Tailwind supprime `px-2`, qui entre en conflit, et la dernière classe gagne. `"px-2 text-sm" + " px-4"` donne `"px-2 text-sm px-4"` : les deux classes sont présentes, et c'est l'**ordre des règles dans le CSS généré** qui décide, pas l'ordre dans l'attribut. Ici `px-4` est généré après `px-2`, donc il s'applique ; mais `"px-4" + " px-2"` appliquerait aussi `px-4`, contre toute attente. `cn` rend la surcharge prévisible.

**E13.5** L'audit d'accessibilité automatique (axe-core, le moteur de la catégorie Accessibilité de Lighthouse) ne relève **aucune violation** sur `/catalogue` ni sur `/login` dans l'état final : labels reliés, bouton du thème avec `aria-label`, contrastes suffisants, titres dans l'ordre. Problème corrigé : `index.html` déclarait `<html lang="en">` alors que tout le contenu est en français. Un lecteur d'écran lisait donc le texte avec la prononciation anglaise. Passé à `lang="fr"` (et `<title>Médiathèque</title>`).

### Questions

**Q13.1** Avantage : le code est **à nous**. On le lit, on le modifie librement (`sonner.tsx` adapté à notre store de thème, alias vers `shared/`), sans attendre une version de la bibliothèque ni subir ses changements cassants, et on n'embarque que les composants utilisés. Inconvénient : on le **maintient**. Pas de mise à jour automatique (correctifs, accessibilité, sécurité) : il faut relancer `shadcn add` et fusionner à la main, et nos modifications divergent de la version d'origine.

**Q13.2** Une bibliothèque **headless** (Radix) fournit le comportement et l'accessibilité (focus, clavier, ARIA, portail, Échap) **sans aucun style** : on habille avec Tailwind, selon notre design. Un **kit complet** (MUI) fournit comportement **et** design system (Material Design) avec son propre système de thème : rapide pour démarrer, mais difficile à éloigner de son style, plus lourd, et souvent stylé au runtime (Emotion).

**Q13.3** Le CSS-in-JS au runtime (styled-components, Emotion) calcule et injecte les styles **en JavaScript, pendant le rendu** : coût à chaque rendu (sérialisation, hachage, insertion de règles), bundle plus lourd, mise en place délicate avec le streaming SSR et incompatible avec les Server Components. styled-components est d'ailleurs passé en mode maintenance. Tailwind génère un **fichier CSS statique au build** (en lisant les classes utilisées) : au runtime il n'y a que des chaînes de classes, sans aucun coût de style, avec un CSS mis en cache par le navigateur.

---

## Étape 14 : Les tests

### Expérimentations

**E14.1** Sans `retry: false`, le test **« erreur 500 »** échoue (`Unable to find role="alert"`). TanStack Query réessaie 3 fois, avec 1 s, 2 s puis 4 s d'attente, avant de passer en erreur : environ 7 s, plus que l'attente de `findByRole`. Les autres tests passent (le loader de la fiche utilise `ensureQueryData`, qui ne réessaie pas par défaut).

**E14.2** `screen.getByRole(…)` à la place du premier `await screen.findByRole(…)` échoue **immédiatement** : `TestingLibraryElementError: Unable to find an accessible element with the role "heading" and name "Dune"`, avec le DOM affiché (« Chargement… »). `getBy*` cherche une seule fois, de façon synchrone, alors que les données arrivent après une requête. `findBy*` réessaie jusqu'à ce que l'élément apparaisse (ou jusqu'au délai).

**E14.3** Avec le bug d'E7.5, **« filtre par genre et écrit le filtre dans l'URL »** échoue (« 2 livres » n'apparaît jamais), de même que « recherche par titre ». « Relit le filtre depuis l'URL » passe encore, puisque le premier chargement utilise bien les filtres. Le test vérifie ce que voit l'utilisateur, pas l'implémentation : il attrape une erreur de **clé de cache** qu'aucun test unitaire de `fetchBooks` n'aurait vue. C'est la valeur d'un test d'intégration.

**E14.4** Sans le handler `POST */api/login`, MSW affiche `[MSW] Error: intercepted a request without a matching request handler: … If you still wish to intercept this unhandled request, please create a request handler for it.`, la requête échoue, et les trois tests de connexion échouent. C'est l'option **`onUnhandledFrame: "error"`** passée à `server.listen()` qui produit cette erreur (sinon MSW se contente d'un avertissement).

**E14.5** Avec le bug d'E1.5 (`toISOString`), trois tests de `format.test.ts` échouent : `addDays` (reçu `"2027-01-05"` au lieu de `"2027-01-06"`), « composantes locales » (`"2026-12-15"` au lieu de `"2026-12-16"`) et « 1er janvier à 0 h 30 » (`"2025-12-31"` au lieu de `"2026-01-01"`). Sans `env: { TZ: "Europe/Paris" }`, en lançant les tests avec `TZ=UTC`, **les 9 tests passent** : en UTC, l'heure locale et l'heure UTC se confondent, et le bug devient invisible. Or les serveurs d'intégration continue tournent souvent en UTC. Fixer le fuseau rend les tests déterministes et capables d'attraper ce bug.

**E14.6** Sans `server.resetHandlers()`, un `server.use(…)` posé dans un test (la réponse 500, le `delay("infinite")`) **reste actif** pour les tests suivants du même fichier : tout test qui charge ensuite le catalogue recevrait encore des 500. Dans notre suite, rien ne casse par chance de l'ordre (le test « erreur 500 » remet lui-même les handlers pour tester « Réessayer », et les surcharges de `LoansPage` sont dans les derniers tests). Les tests deviennent dépendants de leur ordre : déplacer ou ajouter un test peut les faire échouer sans raison apparente.

### Questions

**Q14.1** `vi.mock` remplacerait notre module d'API : on ne testerait plus la construction de l'URL et de la query string, le préfixe `VITE_API_URL`, le parsing JSON, la validation Zod des réponses, la traduction des erreurs en `HttpError` (statut et code). Les tests dépendraient aussi de la structure interne des modules (un déplacement de fichier les casserait), et le faux module pourrait renvoyer des données que la vraie API ne renvoie jamais. MSW intercepte au niveau du **réseau** : toute la pile de l'application s'exécute comme en production. Et les mêmes handlers servent dans le navigateur (bonus B7).

**Q14.2** Rôles et labels, c'est ce que perçoivent l'utilisateur et les technologies d'assistance. Les tests vérifient donc aussi l'**accessibilité** : un bouton sans nom accessible ou un champ sans label font échouer le test. Ils résistent aux changements de balisage et de classes (les classes Tailwind changent souvent). Un `data-testid` est invisible pour l'utilisateur, lie le test à l'implémentation et ne garantit rien sur l'accessibilité.

**Q14.3** Le `QueryClient` contient le **cache**. Partagé, un test verrait les données mises en cache par le précédent : aucune requête ne partirait, les handlers spécifiques au test (500…) ne seraient jamais atteints, et le résultat dépendrait de l'ordre des tests. Il y aurait aussi des requêtes en vol et des mutations qui débordent d'un test à l'autre. Un client neuf, avec `retry: false`, isole chaque test.

**Q14.4** Tests **unitaires** (fonctions pures, sans DOM ni réseau) : `format.test.ts`, `schemas.test.ts`, `search.test.ts`. Tests **d'intégration** (toute l'application montée : routeur, TanStack Query, Zustand, composants, réseau simulé par MSW) : `CatalogPage`, `LoginPage`, `AdminPage`, `LoansPage`. Un test de bout en bout (Playwright, bonus B3) couvrirait en plus :
- un vrai navigateur : CSS et mise en page, vrai focus, portails, historique et bouton précédent, localStorage persisté d'un rechargement à l'autre ;
- la vraie API `server.mjs` et ses règles (`loan_limit`, `already_borrowed`, persistance dans `db.json`) ;
- le proxy et la configuration de Vite, le build ;
- le téléchargement du chunk chargé à la demande ;
- les enchaînements entre pages et les vrais délais réseau.

---

## Étape 15 : Bonus (tous réalisés)

**B1 Recherche fluide (debounce).** `CatalogFilters` garde la saisie dans un state local et n'écrit `q` dans l'URL qu'après **300 ms sans frappe** (un `useEffect` avec `setTimeout` et nettoyage, et `useEffectEvent` pour appeler le dernier `onChange`, jamais une closure périmée). Si l'URL change sans passer par le champ (bouton précédent), la saisie est recalée pendant le rendu. Taper « fondation » d'une traite : **1 requête** au lieu de 9 (E7.6). Avec `useDeferredValue`, l'URL et la clé changeraient encore à chaque lettre : React pourrait sauter des rendus intermédiaires, mais pas toujours des requêtes. Le debounce est plus efficace pour limiter le réseau.

**B2 Liste infinie.** Page **« Nouveautés »** (`/nouveautes`, lien dans l'en-tête) : `useInfiniteQuery(bookQueries.newReleases())` charge les livres du plus récent au plus ancien par paquets de 8 (`_page` / `_per_page`), avec un bouton « Charger plus » tant que `hasNextPage` est vrai.

**B3 Bout en bout.** `npm run test:e2e` (Playwright, Chromium). `e2e/emprunt.spec.ts` remet `db.json` à zéro, puis Tom se connecte, cherche « Fondation », ouvre sa fiche et l'emprunte (« à rendre dans 21 jours », compteur à 3), le retrouve dans « Mes emprunts » et le rend (compteur revenu à 2). `playwright.config.ts` démarre l'API et Vite s'ils ne tournent pas déjà. Première installation du navigateur : `npx playwright install chromium`.

**B4 Notifications.** `npx shadcn@latest add sonner` ; `Toaster` dans le `RootLayout`, avec le thème de l'application. Un toast après un emprunt (`BookPage`), un retour (`LoansPage`) et un ajout (`AdminPage`).

**B5 Pluriels.** `formatCount(n, "livre", "livres")` dans `shared/lib/format.ts` utilise `Intl.PluralRules("fr-FR")`. `new Intl.PluralRules("fr").select(0)` vaut `"one"` : en français, 0 est au singulier (« 0 livre »). En anglais, `new Intl.PluralRules("en").select(0)` vaut `"other"` (« 0 books »). L'ancienne écriture `n > 1 ? "s" : ""` tombait juste en français mais aurait été fausse en anglais ; les règles de chaque langue sont dans `Intl`.

**B6 Monitoring.** L'`errorElement` (`RouteError`) affiche l'erreur **et** l'envoie à `POST /errors` (`shared/api/report-error.ts`) avec l'URL, le message, la pile d'appels et la date. Les 404 ne sont pas envoyées (ce ne sont pas des bugs), et la même erreur n'est envoyée qu'une fois malgré `StrictMode`. `server.mjs` a une route `POST /errors` qui affiche l'erreur reçue dans le terminal de l'API (`[monitoring] …`).

**B7 Développer sans backend.** `npx msw init public` (`public/mockServiceWorker.js`). `npm run dev:mock` lance Vite en mode `mock` (`.env.mock` : `VITE_MOCK=true`), et `main.tsx` démarre alors `setupWorker(...handlers)` (`src/test/browser.ts`) avant le rendu : l'application tourne avec le mini json-server en mémoire des tests, sans `npm run api`. Ce code n'est jamais inclus dans le build de production (`import.meta.env.DEV` est faux).
