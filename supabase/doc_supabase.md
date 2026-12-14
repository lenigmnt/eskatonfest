# ESKATONFEST — Documentation Supabase

> **Projet étudiant · Master Lead Developer**  
> Application web de festival et de réservation de billets.  
> Guide d'installation, d'architecture et d'évaluation technique.

## 1. Objet et périmètre

ESKATONFEST présente un festival fictif de musiques gothiques, sombres et symphoniques. L'application permet de consulter la programmation, les informations pratiques, les disponibilités de billets et de réaliser une réservation sans compte. Une inscription à la newsletter complète le parcours.

Le projet démontre notamment l'intégration de Vue 3 avec une base PostgreSQL hébergée sur Supabase, la gestion d'un panier réactif et la mise à jour transactionnelle des stocks par un trigger SQL.

**Périmètre :** réservation uniquement. Aucun paiement, billet électronique, QR code ou envoi automatique d'e-mail n'est réalisé. Les données de démonstration sont fictives.

## 2. Démarrage rapide pour l'évaluation

Deux parcours sont proposés. Le premier permet d'évaluer rapidement l'interface ; le second permet d'évaluer réellement la base de données et les règles métier.

### a) Aperçu sans Supabase

Depuis la racine du dépôt, après clonage :

```bash
npm ci
npm run dev:qa
```

Ouvrir l'adresse affichée dans le terminal (normalement `http://127.0.0.1:5174`). Les données et réservations sont simulées en mémoire ; elles ne persistent pas après l'arrêt du serveur. Ce mode ne valide pas les permissions PostgreSQL ni les triggers.

### b) Application connectée à Supabase

Créer un **nouveau projet Supabase vide**, puis ouvrir son SQL Editor. Exécuter les scripts suivants, intégralement et dans cet ordre :

| Étape | Fichier | Résultat attendu |
|---|---|---|
| 1 | `supabase/schema.sql` | 12 tables métier, relations et RLS |
| 2 | `supabase/migration_stock_trigger.sql` | Capacité des offres, table d'idempotence, RPC et trigger |
| 3 | `supabase/newsletter.sql` | Table et RPC newsletter |
| 4 | `supabase/rls.sql` | Droits de lecture et politiques des 14 tables |
| 5 | `supabase/seed_demo.sql` | Festival fictif, programmation, offres et réservations initiales |

Attendre le succès de chaque étape. Ne pas exécuter `schema.sql` sur une base déjà installée. Le script facultatif `demo_reservations.sql` n'est pas nécessaire pour ce parcours.

Copier `.env.example` vers `.env.local` et renseigner les valeurs du nouveau projet :

```dotenv
VITE_SUPABASE_URL=https://VOTRE-PROJET.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=VOTRE_CLE_PUBLIQUE
VITE_FESTIVAL_ID=IDENTIFIANT_RETOURNE_PAR_LE_SEED
VITE_DEMO_MODE=true
```

La clé doit être publique (publishable ou anon), jamais `service_role`. Le fichier `.env.local` reste hors Git. Les variables `VITE_*` sont accessibles dans le navigateur.

```bash
npm ci
npm run dev
```

Ouvrir l'adresse affichée par Vite (habituellement `http://localhost:5173`). Redémarrer Vite après toute modification de `.env.local`. Les images sont servies depuis `public/images/` ; aucun bucket Storage n'est requis.

## 3. Stack et organisation

| Technologie | Responsabilité |
|---|---|
| Vue 3 / TypeScript | Interface, composants et typage |
| Vue Router | Navigation entre accueil et billetterie |
| Pinia | Données du festival, panier et réservation |
| Vite | Développement et compilation |
| Supabase JS / PostgreSQL | Lecture, RPC, transactions, sécurité et stock |
| Vitest / Vue Test Utils | Tests des composants |

```text
src/
  components/     Interface et tests de composants
  composables/    Logique réactive locale
  stores/         festival.ts, booking.ts
  router/         Navigation
  utils/          Types, formatage, client Supabase
  views/          Pages
  App.vue         Structure globale
  main.ts         Initialisation
  style.css       Styles communs
public/images/    Ressources statiques
supabase/         Installation SQL, sécurité, démonstration
tests/            Tests SQL et aperçu QA (selon documentation du dépôt)
```

Les composants affichent les données et gèrent les interactions. Le store `festival.ts` mutualise le chargement des données ; `booking.ts` conserve le panier et orchestre la réservation. PostgreSQL reste responsable de la validation des quantités, des prix et du stock.

## 4. Parcours fonctionnels

| Fonction | Comportement attendu |
|---|---|
| Accueil `/` | Présentation du festival, programmation, informations et newsletter |
| Programmation | Filtres par jour/scène, recherche, affichage des horaires et fiches artistes |
| Billetterie `/billetterie` | Offres, prix, jours inclus, jauges, choix des quantités et récapitulatif |
| Réservation | Coordonnées, consentement, confirmation et actualisation des stocks |
| Newsletter | Inscription avec consentement ; pas d'envoi automatique |

Le panier est limité à 10 billets par réservation. Les offres fermées, non ouvertes ou épuisées ne peuvent pas être sélectionnées. 

La confirmation nécessite au moins un billet et le consentement, ainsi que des coordonnées valides.

## 5. Modèle de données

Le schéma comporte 12 tables initiales et deux extensions, soit 14 tables.

| Domaine | Tables | Fonction |
|---|---|---|
| Festival | `festival`, `day`, `stage` | Édition, jours et scènes |
| Programmation | `artist`, `performance` | Artistes et concerts |
| Offres | `ticket_offer`, `ticket_offer_day` | Prix, capacité, stock, dates de vente et jours inclus |
| Réservation | `app_user`, `customer_order`, `order_item` | Contact, commande et lignes |
| Extensions | `payment`, `ticket` | Modèle prévu, non alimenté par le parcours actuel |
| Technique | `reservation_request` | UUID de demande et réponse enregistrée |
| Newsletter | `newsletter_subscriber` | Adresse normalisée et date de consentement |

```mermaid
erDiagram
    festival ||--o{ day : contient
    festival ||--o{ stage : contient
    festival ||--o{ ticket_offer : propose
    artist ||--o{ performance : joue
    day ||--o{ performance : accueille
    stage ||--o{ performance : accueille
    ticket_offer ||--o{ ticket_offer_day : inclut
    day ||--o{ ticket_offer_day : concerne
    app_user ||--o{ customer_order : passe
    customer_order ||--o{ order_item : contient
    ticket_offer ||--o{ order_item : reference
    customer_order ||--o{ payment : associe
    order_item ||--o{ ticket : associe
```

`app_user` représente un contact de réservation, et non un compte Supabase Auth. `reservation_request` et `newsletter_subscriber` sont indépendantes des relations représentées.

## 6. Réservation et gestion du stock

### a) Traitement serveur

```mermaid
sequenceDiagram
    participant U as Festivalier
    participant V as Vue / Pinia
    participant R as RPC PostgreSQL
    participant T as Trigger SQL
    U->>V: Choix des billets et confirmation
    V->>R: reserve_festival_tickets
    R->>R: Validation et verrouillage des offres
    R->>R: Calcul du prix et insertion de la commande
    R->>T: INSERT order_item
    T->>T: Décrémentation atomique du stock
    T-->>R: Succès ou exception
    R-->>V: Numéro et montant
    V->>V: Rechargement des offres
    V-->>U: Confirmation et jauge actualisée
```

La RPC `reserve_festival_tickets(uuid, bigint, text, text, text, jsonb)` vérifie les coordonnées, le contenu du panier, les quantités, l'édition, les dates de vente et le stock. Elle recalcule le prix depuis la base, indépendamment du montant affiché dans le navigateur. Les offres sont verrouillées dans un ordre stable pour gérer les réservations concurrentes.

Le même UUID de demande renvoie la réponse enregistrée lors d'une nouvelle tentative réseau, ce qui évite de créer une seconde commande pour cette demande. Une exception annule les écritures de la transaction.

### b) Trigger

| Propriété | Valeur |
|---|---|
| Nom | `order_item_decrement_stock` |
| Table | `public.order_item` |
| Événement | `AFTER INSERT FOR EACH ROW` |
| Fonction | `public.decrement_offer_stock()` |

Le cœur du mécanisme, extrait du script de migration :

```sql
UPDATE public.ticket_offer
SET stock = stock - NEW.quantity
WHERE ticket_offer_id = NEW.ticket_offer_id
  AND stock >= NEW.quantity;
```

Si aucune offre ne peut être mise à jour, la fonction lève `OFFER_UNAVAILABLE`. La RPC ne décrémente pas une seconde fois le stock. La jauge repose sur `total_capacity - stock`.

Exemple sur une offre de démonstration : capacité 500, stock initial 375, une réservation d'un billet entraîne un stock de 374 et 126 places réservées. Les quotas de chaque offre sont indépendants.

## 7. Sécurité et accès aux données

Le RLS (Row Level Security) est activé sur les 14 tables. Les permissions SQL complètent les politiques RLS : une politique SELECT ne suffit pas si le rôle ne possède pas le droit SELECT.

| Accès pour `anon` et `authenticated` | Tables |
|---|---|
| Lecture seule | `festival`, `day`, `stage`, `artist`, `performance`, `ticket_offer`, `ticket_offer_day` |
| Aucun accès direct | `app_user`, `customer_order`, `order_item`, `payment`, `ticket`, `reservation_request`, `newsletter_subscriber` |

Les écritures autorisées passent par `reserve_festival_tickets` et `subscribe_newsletter`. Ces fonctions utilisent `SECURITY DEFINER`, un `search_path` vide et des références de tables qualifiées. Le trigger n'est pas directement exécutable par les visiteurs.

La newsletter vérifie le consentement, normalise l'adresse et évite les doublons. Elle ne renvoie pas la liste des abonnés.


## 8. Données de démonstration

`seed_demo.sql` installe une édition fictive du 12 au 14 septembre 2027, en Bretagne : 3 jours, 3 scènes, 9 artistes, 9 concerts, 4 offres. Les réservations initiales passent réellement par le trigger.

| Offre | Prix | Capacité | Réservés | Disponibles |
|---|---:|---:|---:|---:|
| Pass Jour 1 | 49,90 € | 500 | 125 | 375 |
| Pass Jour 2 | 49,90 € | 500 | 125 | 375 |
| Pass Jour 3 | 49,90 € | 500 | 125 | 375 |
| Pass 3 jours | 129,90 € | 200 | 50 | 150 |

Les ventes commencent la veille de l'installation et `sales_end` vaut `NULL` pour éviter une expiration durant l'évaluation. Le seed ne réinitialise pas une édition déjà installée sous le même nom et ne répare pas une édition partiellement supprimée.

**Attention :** le script facultatif `demo_reservations.sql`, destiné aux offres existantes, fixe actuellement une durée de vente de 30 jours à chaque exécution.

## 9. Plan de recette pour le professeur

Les résultats ci-dessous sont attendus sur une installation neuve, pas des résultats de tests exécutés pour cette documentation.

| Test | Action | Résultat attendu |
|---|---|---|
| T01 | Ouvrir l'accueil | Neuf artistes et programmation visibles |
| T02 | Filtrer par jour ou scène | Résultats correspondant au filtre |
| T03 | Ouvrir une fiche artiste | Informations et concert associé |
| T04 | Ouvrir la billetterie | Quatre offres, prix et jauges |
| T05 | Sélectionner un Pass Jour 1 | Quantité et total de 49,90 € |
| T06 | Confirmer avec coordonnées fictives et consentement | Numéro de réservation et stock 374 |
| T07 | Recharger la page | Stock 374 conservé |
| T08 | Vérifier les tables dans Supabase | Nouvelle commande et ligne associée |
| T09 | Inscrire une adresse fictive à la newsletter | Inscription présente, sans doublon si répétée |
| T10 | Tester une offre expirée ou épuisée dans une base de test | Sélection bloquée |

### Contrôle SQL en lecture seule

```sql
SELECT ticket_offer_id, name, stock, total_capacity,
       total_capacity - stock AS reserved,
       sales_start, sales_end
FROM public.ticket_offer
ORDER BY ticket_offer_id;
```

```sql
SELECT tablename, policyname, roles, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

```sql
SELECT tgname, pg_get_triggerdef(oid)
FROM pg_trigger
WHERE tgrelid = 'public.order_item'::regclass
  AND NOT tgisinternal;
```

Le contrôle des droits doit également vérifier les privilèges SQL, par exemple :

```sql
SELECT has_table_privilege('anon', 'public.ticket_offer', 'SELECT') AS offers_readable,
       has_table_privilege('anon', 'public.customer_order', 'SELECT') AS orders_readable;
```

Résultat attendu : `true`, puis `false`.

## 10. Tests et compilation

```bash
npm test
npm run build
```

La première commande lance Vitest, la seconde vérifie TypeScript et compile le site. Les tests de composants utilisent un environnement simulé, sans écriture sur Supabase. Les tests SQL mentionnés dans le README sont prévus pour une base PostgreSQL jetable ; ne pas exécuter `tests/schema.sql` dans le projet Supabase, car il crée des rôles de test.

Pour le déploiement, `npm run build` produit `dist/`. Le serveur statique doit renvoyer `index.html` pour les routes frontend comme `/billetterie` (historique Vue Router). Configurer les variables d'environnement avant la compilation.

## 11. Dépannage

| Symptôme | Vérification |
|---|---|
| Aucune donnée | URL, clé publique, identifiant du festival, réseau et droits de lecture |
| Offres visibles mais bouton + bloqué | Stock, dates `sales_start` / `sales_end` et conditions du composant |
| API inaccessible | Vérifier que `rls.sql` a été exécuté intégralement après les migrations |
| Réservation refusée | RPC installée, droits EXECUTE, dates et stock |
| Jauge absente | `total_capacity` non renseignée ou incohérente |
| Stock décrémenté deux fois | Vérifier l'absence d'un autre mécanisme de décompte |
| Variables modifiées sans effet | Redémarrer Vite |

## 12. Limites et perspectives

- Pas de paiement, d'authentification client, de QR code ni d'envoi de billets.
- Pas de remise en stock automatique lors d'une annulation ou suppression ; le trigger couvre uniquement l'insertion.
- Pas d'expiration automatique des réservations ni de protection anti-abus complète.
- Pas de vérification de la propriété de l'adresse e-mail.
- Les stocks sont rechargés après réservation ; les autres visiteurs doivent actualiser la page.
