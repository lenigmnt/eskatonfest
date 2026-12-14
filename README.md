# ESKATONFEST

**Site de festival musical et billetterie — Projet étudiant Master Lead Developer**

ESKATONFEST est une application web consacrée à un festival fictif de musiques gothiques, dark et symphoniques. Elle permet de découvrir la programmation, de consulter les horaires des concerts et de réserver des places sans compte utilisateur ni paiement en ligne.

Le projet associe une interface Vue.js 3 à une base PostgreSQL hébergée sur Supabase. Il met en pratique les principes d'une SPA, la réactivité, la gestion d'état, la manipulation de données JavaScript et la communication avec une API.

## Sommaire

- [Objectifs pédagogiques](#objectifs-pédagogiques)
- [Installation et lancement](#installation-et-lancement)
- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Architecture du projet](#architecture-du-projet)
- [Vue 3 et Composition API](#vue-3-et-composition-api)
- [Navigation avec Vue Router](#navigation-avec-vue-router)
- [Gestion de l'état avec Pinia](#gestion-de-létat-avec-pinia)
- [Base de données et réservation](#base-de-données-et-réservation)
- [Interface et accessibilité](#interface-et-accessibilité)
- [Vérifications et tests](#vérifications-et-tests)
- [Versionnement et livraison](#versionnement-et-livraison)
- [Limites et perspectives](#limites-et-perspectives)

## Objectifs pédagogiques

> Vue.js 3 avec Composition API, Vue Router et Pinia. Algorithmique JS revisitée par les besoins du projet. SPA fonctionnelle versionnée sur GitHub.

| Attendu du cours | Application dans ESKATONFEST | Point d'entrée dans le code |
| --- | --- | --- |
| Vue.js 3 / Composition API | Composants, données réactives, propriétés calculées et cycle de vie | `src/components/`, `src/composables/` |
| Vue Router | Navigation accueil/billetterie et fiche artiste associée à l'URL | `src/router/`, `ProgramSection.vue`, `ArtistOverlay.vue` |
| Pinia | Partage des données du festival et du panier | `src/stores/festival.ts`, `src/stores/booking.ts` |
| Algorithmique JS | Recherche normalisée, filtres combinés, regroupement, tri et calcul de disponibilité | `useProgramFilters.ts`, `TicketAvailability.vue`, `TicketOffice.vue` |
| SPA | Navigation côté client et mise à jour réactive de l'interface | Routes, composants et stores |
| GitHub | Livraison du code, des configurations, des scripts SQL et de la documentation | Branche `main` du dépôt |

## Installation et lancement

### Prérequis

- Git et npm.
- Node.js 24.15 ou une version 24.x ultérieure (choix compatible avec les contraintes du lockfile fourni, notamment jsdom).
- Un projet Supabase vide pour reproduire la base de démonstration.

Depuis le dépôt GitHub, cloner le projet avec l'URL disponible dans **Code**, puis ouvrir son dossier dans un terminal.

```bash
npm ci
```

Cette commande installe les versions enregistrées dans `package-lock.json`.

### 1. Initialiser Supabase

Dans le SQL Editor d'un **nouveau projet vide**, exécuter chaque fichier du dossier `supabase/` en entier, dans cet ordre :

| Ordre | Script | Rôle |
| --- | --- | --- |
| 1 | [schema.sql](supabase/schema.sql) | Tables métier, relations et RLS |
| 2 | [migration_stock_trigger.sql](supabase/migration_stock_trigger.sql) | Capacité, fonction de réservation, idempotence et trigger |
| 3 | [newsletter.sql](supabase/newsletter.sql) | Inscription newsletter |
| 4 | [rls.sql](supabase/rls.sql) | Permissions de lecture et d'exécution |
| 5 | [seed_demo.sql](supabase/seed_demo.sql) | Données fictives et réservations initiales |

Le seed renvoie l'identifiant du festival à utiliser dans la configuration. Les ventes de cette édition pédagogique sont ouvertes sans date de fermeture. Le script `demo_reservations.sql` est facultatif et n'est pas nécessaire après le seed complet.

**Ne pas réexécuter `schema.sql` sur une base déjà installée.** Consulter le [guide Supabase](supabase/README.md) pour les détails.

### 2. Configurer les variables d'environnement

Copier `.env.example` vers `.env.local` et renseigner les valeurs du projet Supabase :

```dotenv
VITE_SUPABASE_URL=https://VOTRE-PROJET.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=VOTRE_CLE_PUBLIQUE
VITE_FESTIVAL_ID=IDENTIFIANT_RETOURNE_PAR_LE_SEED
VITE_DEMO_MODE=true
```

Utiliser uniquement la clé publique publishable (ou anon selon la configuration du client). Les variables `VITE_*` sont accessibles au navigateur : ne jamais y placer une clé `service_role` ou un secret serveur. Le fichier personnel `.env.local` ne doit pas être versionné.

### 3. Démarrer l'application

```bash
npm run dev
```

Ouvrir l'adresse indiquée par Vite, généralement `http://localhost:5173`. Redémarrer le serveur après modification des variables d'environnement.

| Commande | Utilité |
| --- | --- |
| `npm ci` | Installation reproductible |
| `npm run dev` | Serveur de développement avec actualisation à chaud |
| `npm run build` | Vérification TypeScript et compilation de production |
| `npm run preview` | Aperçu du build local après compilation |

## Fonctionnalités

### Accueil — `/`

- Découverte du festival et de sa programmation.
- Recherche par nom d'artiste ou genre musical.
- Filtres combinables par jour et scène.
- Deux modes d'affichage : cartes artistes et horaires.
- Fiche artiste en fenêtre modale, avec biographie, concerts et accès à la billetterie.
- Informations pratiques et inscription à la newsletter.

### Billetterie — `/billetterie`

- Offres par journée ou pass festival, prix et dates incluses.
- Affichage du stock, des places réservées et des dernières places disponibles.
- Sélection de 10 billets maximum par réservation.
- Panier et montant total réactifs, formulaire de coordonnées et consentement.
- Confirmation avec numéro de réservation et montant retourné par le serveur.

Il s'agit d'une réservation pédagogique : aucun paiement, billet électronique ou e-mail automatique n'est généré.

## Stack technique

Versions déclarées dans le `package.json` fourni ; les versions résolues sont fixées par le lockfile.

| Technologie | Version déclarée | Utilisation |
| --- | --- | --- |
| Vue.js | `^3.5.42` | Interface et réactivité |
| Vue Router | `^4.6.4` | Navigation SPA |
| Pinia | `^4.1.0` | Gestion d'état partagé |
| TypeScript | `~6.0.2` | Typage des données et composants |
| Vite | `^8.3.0` | Développement et compilation |
| Supabase JS | `^2.117.3` | Accès aux données et appels RPC |
| PostgreSQL | — | Données relationnelles et règles métier |
| Vitest / Vue Test Utils | `^5.1.0` / `^2.4.11` | Outillage de test |
| CSS / Fontsource | — | Styles et polices Cinzel et Inter |
| Git / GitHub | — | Versionnement et livraison |

## Architecture du projet

Organisation fonctionnelle (extrait, non exhaustif) :

```text
src/
├── components/
│   ├── ArtistCard.vue
│   ├── ArtistDetails.vue
│   ├── ArtistOverlay.vue
│   ├── InfoSection.vue
│   ├── NewsletterSignup.vue
│   ├── ProgramSection.vue
│   ├── TicketAvailability.vue
│   └── TicketOffice.vue
├── composables/
│   ├── useInterval.ts
│   ├── useNewsletter.ts
│   └── useProgramFilters.ts
├── router/
├── stores/
│   ├── festival.ts
│   └── booking.ts
├── utils/
│   ├── interfaces.ts
│   ├── format.ts
│   └── supabase.ts
└── views/
public/images/
supabase/
README.md
package.json
package-lock.json
vite.config.ts
tsconfig.json
```

Les composants affichent les données et gèrent les interactions. Les composables isolent des comportements réactifs réutilisables. Les stores partagent l'état entre composants. Les utilitaires regroupent les types, le formatage et le client Supabase. Les scripts SQL portent les règles qui doivent être garanties côté serveur.

```mermaid
flowchart TD
    U[Visiteur] --> V[Vue Router / vues]
    V --> C[Composants Vue]
    C --> L[Composables]
    C --> P[Stores Pinia]
    L -->|Newsletter| S[Client Supabase]
    P --> S
    S -->|Lecture / RPC| D[(PostgreSQL)]
    D -->|Insertion order_item| T[Trigger de stock]
    T --> D
```

### Composants principaux

| Composant | Responsabilité |
| --- | --- |
| `ProgramSection` | Filtres, recherche et choix du mode d'affichage |
| `ArtistCard` | Présentation d'un artiste et émission d'un événement de sélection |
| `ArtistOverlay` | Recherche de l'artiste correspondant à l'URL |
| `ArtistDetails` | Dialogue natif et concerts de l'artiste |
| `InfoSection` | FAQ et informations dynamiques du festival |
| `TicketOffice` | Sélection, récapitulatif et formulaire de réservation |
| `TicketAvailability` | Calcul et représentation de la disponibilité |
| `NewsletterSignup` | Formulaire d'inscription et messages d'état |

## Vue 3 et Composition API

Les composants utilisent des Single File Components (`.vue`) avec `<script setup lang="ts">`, un template HTML et des styles CSS. La Composition API permet de regrouper la logique par fonctionnalité.

| Notion | Exemple concret |
| --- | --- |
| `ref()` | Recherche, jour sélectionné, consentement et état des formulaires |
| `computed()` | Artistes filtrés, horaires, concerts triés et disponibilité |
| `defineProps()` | Transmission d'un artiste ou d'une offre à un composant enfant |
| `defineEmits()` | Sélection d'un artiste, fermeture de la fiche et accès à la billetterie |
| `v-model` | Champs de recherche, coordonnées et consentement |
| `v-for` / `:key` | Listes d'artistes, de concerts et d'offres |
| `v-if` / `v-else` | Chargement, erreur, résultat vide, succès et contenu conditionnel |
| `:disabled` / `@click` | Contrôle des quantités et des soumissions |
| `onMounted` / `onUnmounted` | Gestion du dialogue et nettoyage des timers |
| `nextTick()` | Attente du rendu de la confirmation avant de lui donner le focus |

**Exemple : communication parent-enfant.** Dans `ArtistCard.vue`, `defineProps` reçoit les données de l'artiste et `defineEmits` déclare un événement typé :

```ts
const emit = defineEmits<{ select: [artistId: number] }>();
```

Le bouton émet `select` avec l'identifiant. `ProgramSection.vue` écoute `@select="openArtist"` et déclenche la navigation. La carte ne porte donc pas elle-même la logique de routing.

### Composables

- `useProgramFilters.ts` : état local des filtres et résultats calculés à partir des données du store.
- `useNewsletter.ts` : état local du formulaire, normalisation de l'adresse, requête asynchrone et traitement des erreurs avec `try/catch/finally`.
- `useInterval.ts` : démarrage d'un intervalle au montage et nettoyage au démontage. Dans `TicketOffice.vue`, il appelle `booking.updateNow` toutes les 30 secondes pour réévaluer les dates de vente. Il ne s'agit pas d'une récupération périodique du stock Supabase.

## Navigation avec Vue Router

Une SPA (Single Page Application) change de vue côté client sans demander un nouveau document HTML pour chaque navigation interne.

| URL | Fonction |
| --- | --- |
| `/` | Accueil |
| `/#programme` | Accès à la programmation |
| `/#infos` | Accès aux informations pratiques |
| `/?artiste=1#programme` | Exemple de fiche artiste associée à un identifiant |
| `/billetterie` | Sélection et réservation |

Dans `ProgramSection.vue`, la sélection utilise une route nommée et un paramètre de requête :

```ts
function openArtist(id: number) {
  router.push({ name: "home", query: { artiste: id }, hash: "#programme" });
}
```

`ArtistOverlay.vue` utilise `useRoute()` pour lire `route.query.artiste`, convertit la valeur en nombre et recherche l'artiste avec `find()`. La fermeture utilise `router.replace()` pour retirer le paramètre ; le bouton de réservation utilise `router.push({ name: 'tickets' })`.

Cette approche permet d'associer une fiche à une URL partageable, à condition que l'artiste appartienne à l'édition chargée.

## Gestion de l'état avec Pinia

Pinia permet aux composants de partager un état sans transmettre toutes les données de parent en enfant.

| Store | État utilisé par les composants |
| --- | --- |
| `festival` | Festival, artistes, jours, scènes, offres, chargement, erreur |
| `booking` | Quantités, coordonnées, lignes du panier, total, nombre de billets, validité, confirmation et état de réservation |

Exemple dans `TicketOffice.vue` :

```ts
const { offers, days } = storeToRefs(useFestivalStore());
const booking = useBookingStore();
const { change } = booking;
```

`storeToRefs()` conserve la réactivité lors de l'extraction des données du store. Les actions comme `change(offer, 1)` et `booking.reserve()` sont appelées depuis l'interface. Les détails internes de ces actions se trouvent dans le store de réservation.

Les filtres de programmation et le formulaire newsletter restent locaux à leurs composables : un état qui n'a pas besoin d'être partagé n'est pas placé dans Pinia.


### 1. Recherche insensible aux accents et à la casse

Fichier : `src/composables/useProgramFilters.ts`.

```ts
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr");
```

La recherche compare le nom et le genre normalisés de l'artiste à la saisie normalisée et nettoyée par `trim()`. Par exemple, « METAL » peut correspondre à « Métal ». `includes()` effectue la recherche de sous-chaîne.

### 2. Filtrage combiné des concerts

Dans `filteredArtists`, un premier `map()` construit une copie de chaque artiste avec ses concerts filtrés. Un `filter()` interne conserve les concerts correspondant au jour **et** à la scène sélectionnés. Un second `filter()` retire les artistes sans concert correspondant ou dont le nom et le genre ne correspondent pas à la recherche.

```mermaid
flowchart LR
    A[Artistes et concerts] --> B[Filtrer les concerts par jour et scène]
    B --> C[Retirer les artistes sans concert]
    C --> D[Appliquer la recherche normalisée]
    D --> E[Artistes affichés]
```

L'utilisation de `map()`, de la syntaxe de décomposition `...artist` et de `filter()` évite de modifier directement les données sources. Une propriété `computed` recalcule les résultats lorsque les filtres ou les données changent.

### 3. Regroupement et tri des horaires

Toujours dans `useProgramFilters.ts`, `schedule` construit un tableau organisé par jour :

```ts
const schedule = computed(() =>
  days.value
    .map((day) => ({
      ...day,
      slots: filteredArtists.value
        .flatMap((artist) =>
          artist.performance
            .filter((slot) => slot.day_id === day.day_id)
            .map((slot) => ({ ...slot, artist })),
        )
        .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    }))
    .filter((day) => day.slots.length),
);
```

`flatMap()` rassemble les concerts des différents artistes en une seule liste par jour. `sort()` trie les horaires au format horaire de la base et `filter()` masque les journées sans résultat. La vue horaires réutilise ainsi la même sélection que les cartes artistes.

### 4. Associations entre données

Dans `TicketOffice.vue`, les identifiants des jours associés à une offre sont transformés en dates lisibles grâce à `map()`, `find()`, `filter(Boolean)` et `join()`. Dans `ArtistDetails.vue`, les concerts sont enrichis avec leur jour et leur scène puis triés par date et heure.

### 5. Disponibilité et jauge de réservation

Fichier : `src/components/TicketAvailability.vue`.

Une capacité valide est entière, positive et supérieure ou égale au stock, lequel doit être positif ou nul.

```text
Places réservées = capacité totale − stock restant
Pourcentage réservé = arrondi(places réservées / capacité totale × 100)
Dernières places = stock > 0 et stock / capacité totale ≤ 0,10
```

Exemple du seed : capacité de 500, stock de 375, donc 125 places réservées et une jauge de 25 %. Après une réservation d'une place, le stock attendu est de 374 et le nombre de places réservées de 126. Si la capacité est incohérente, la jauge n'est pas affichée.

### 6. Règles de sélection et programmation asynchrone

Dans `TicketOffice.vue`, le bouton `+` est désactivé si une réservation est en cours, si le prix est invalide, si l'offre n'est pas disponible, si le panier atteint 10 billets ou si la quantité atteint le stock.

La confirmation dépend aussi de la validité du panier et du consentement. Les contraintes HTML valident les champs du formulaire. L'appel asynchrone `await booking.reserve()` permet d'attendre le résultat de la réservation avant d'afficher et de focaliser le panneau de confirmation.

Dans `useNewsletter.ts`, une garde empêche les doubles soumissions et les envois sans consentement. `finally` rétablit l'état du formulaire même en cas d'erreur.

## Base de données et réservation

La base PostgreSQL contient douze tables métier et deux tables complémentaires. Les entités centrales sont le festival, les jours, les scènes, les artistes, les concerts, les offres et les commandes.

```mermaid
flowchart LR
    F[Festival] --> J[Jours]
    F --> S[Scènes]
    F --> O[Offres]
    A[Artistes] --> P[Concerts]
    J --> P
    S --> P
    O --> L[Offres / jours]
    J --> L
    U[Contacts] --> C[Commandes]
    C --> I[Lignes de commande]
    O --> I
```

### Cycle de réservation

```mermaid
sequenceDiagram
    actor V as Visiteur
    participant UI as Vue / Pinia
    participant RPC as reserve_festival_tickets
    participant DB as PostgreSQL
    V->>UI: Sélection et coordonnées
    UI->>RPC: Demande avec offres et quantités
    RPC->>DB: Validation et verrouillage des offres
    RPC->>DB: Création de la commande et de ses lignes
    DB->>DB: Trigger order_item_decrement_stock
    RPC-->>UI: Numéro et montant de réservation
    UI-->>V: Confirmation
```

La RPC (Remote Procedure Call) exécute une fonction SQL à distance. Le serveur vérifie les dates, les stocks, les quantités et les identifiants, puis recalcule le prix à partir de la base. Le trigger retire les places lors de l'insertion d'une ligne de commande. Les écritures sont transactionnelles et le verrouillage protège le stock contre les réservations concurrentes. Un UUID de demande permet de renvoyer la même réponse lors d'une nouvelle tentative avec le même identifiant.

### Sécurité

Le RLS (Row Level Security) limite l'accès aux lignes et les permissions SQL contrôlent les opérations autorisées.

- Lecture publique : `festival`, `day`, `stage`, `artist`, `performance`, `ticket_offer`, `ticket_offer_day`.
- Aucun accès client direct : coordonnées, commandes, lignes de commande, paiements, billets, demandes de réservation et abonnés newsletter.
- Écriture via les fonctions autorisées `reserve_festival_tickets` et `subscribe_newsletter`.

Les dates de vente constituent une règle métier distincte du RLS. Une offre peut être lisible mais non réservable si sa date de fermeture est dépassée.

Pour le détail de l'installation et des scripts : [documentation Supabase](supabase/README.md).

## Interface et accessibilité

L'identité graphique s'appuie sur un univers sombre et des typographies Cinzel et Inter. Les composants utilisent des styles CSS locaux, des variables CSS et des media queries pour adapter notamment la programmation et la billetterie aux écrans plus petits.

Mesures présentes dans les composants :

- Éléments sémantiques : `article`, `section`, `time`, `details`, `summary` et `progress`.
- Libellés de formulaire et noms accessibles pour les boutons de quantité.
- `aria-pressed` pour les filtres et les modes d'affichage.
- Messages de statut et d'erreur avec `aria-live`, `role="status"` ou `role="alert"`.
- Dialogue natif `showModal()`, fermeture au clavier via le comportement natif, restitution du focus et `Teleport` vers `body`.
- Images d'artistes chargées progressivement dans les cartes et solution de secours en cas d'erreur.

Ces dispositions ne constituent pas une certification d'accessibilité. Le contraste, le parcours clavier complet et les différentes tailles d'écran doivent être vérifiés manuellement.

## Vérifications et tests

### Recette fonctionnelle proposée

Sur une base initialisée avec le seed :

| Scénario | Résultat attendu |
| --- | --- |
| Afficher la programmation | 9 artistes et 9 concerts, répartis sur 3 jours et 3 scènes |
| Filtrer par jour et scène | Seuls les concerts correspondant aux deux critères restent affichés |
| Rechercher un genre avec une casse différente | Résultats indépendants de la casse et des accents |
| Ouvrir puis fermer une fiche artiste | URL adaptée, dialogue fermé et retour du focus |
| Passer de cartes à horaires | Concerts regroupés par jour et triés |
| Ajouter et retirer un billet | Quantité et récapitulatif actualisés |
| Atteindre 10 billets | Ajout supplémentaire bloqué |
| Tester une offre fermée ou complète | Ajout bloqué |
| Confirmer sans consentement | Confirmation désactivée |
| Réserver un pass journée avec des données fictives | Numéro de réservation et stock de 375 à 374 (sur seed neuf) |
| Recharger la page | Stock enregistré en base toujours visible |
| S'inscrire à la newsletter | Succès et inscription en base, sans envoi d'e-mail |

### Compilation et outillage de test

```bash
npm run build
npm run preview
```

Le build lance `vue-tsc -b` puis `vite build`. Les configurations TypeScript activent notamment le contrôle des variables et paramètres inutilisés.

Vitest, Vue Test Utils et jsdom figurent dans les dépendances de développement. Le `package.json` actuel ne déclare toutefois pas de script `test` : ne pas utiliser `npm test` sans l'avoir ajouté. Si les fichiers de tests et la configuration Vitest sont présents dans le dépôt, ils peuvent être exécutés avec `npx vitest run` après installation des dépendances.

Les scénarios ci-dessus constituent un plan de recette, pas un rapport d'exécution certifié.

## Versionnement et livraison

Le dépôt GitHub est le support de remise du projet. La branche `main` doit contenir le code source, les ressources, les configurations, le lockfile, les scripts SQL et la documentation permettant de reproduire l'application.

Les fichiers `.env.local`, `node_modules/`, `dist/` et les secrets serveur ne doivent pas être publiés. Le modèle `.env.example` doit rester disponible sans identifiants sensibles.

Avant livraison : vérifier le build, tester une réservation sur une base de démonstration et s'assurer que le dépôt peut être cloné et installé par le correcteur sans accès à la base personnelle de l'étudiant.

En cas de déploiement sur un hébergement statique utilisant l'historique HTML5, configurer le serveur pour renvoyer `index.html` sur les routes de l'application, notamment `/billetterie`.

## Limites et perspectives

- Pas de paiement, de compte utilisateur, d'émission de billet ni d'envoi automatique d'e-mails.
- Les réservations ne sont pas automatiquement annulées et le trigger d'insertion ne restaure pas le stock en cas de suppression.
- Une mise en production nécessiterait une protection anti-abus, une vérification des adresses et une gestion complète du cycle de vie des réservations.
- Le lien de contact pour la désinscription newsletter est encore un placeholder (`href="#"`) dans le composant fourni ; il reste à relier à un canal de contact effectif.
- Les informations de transport, d'hébergement et d'accès doivent être complétées pour un festival réel.

L'objectif du projet est de démontrer l'intégration de Vue 3, Vue Router, Pinia et de l'algorithmique JavaScript dans une application métier cohérente, avec une persistance des réservations et des règles de disponibilité côté serveur.
