# RoadBot

Orientation et reconversion : un questionnaire, quatre pistes personnalisées et un parcours sauvegardé avec suivi de progression. Six parcours sont aussi consultables sans compte.

Next.js 16 · React 19 · TypeScript · Tailwind 4 · Prisma 7 / PostgreSQL · Better Auth · Lenis / GSAP.

## Démarrage

Node.js 22.12+ et PostgreSQL sont nécessaires.

```bash
npm install
cp .env.example .env
# Renseigner DATABASE_URL, BETTER_AUTH_SECRET et au moins une clé IA.
npx prisma migrate deploy
npm run dev
```

`BETTER_AUTH_SECRET` doit contenir au moins 32 caractères aléatoires (`openssl rand -base64 32`). Définir `BETTER_AUTH_URL` avec l’URL réelle du site en production. L’authentification e-mail / mot de passe fonctionne sans GitHub ; le bouton GitHub apparaît uniquement si ses deux variables sont renseignées.

**E-mails et comptes.** Les e-mails (réinitialisation du mot de passe, confirmation d’adresse) passent par [Resend](https://resend.com) : renseigner `RESEND_API_KEY` et `EMAIL_FROM` avec un domaine vérifié chez Resend. Dès que l’envoi est configuré, la confirmation d’adresse devient obligatoire : un compte non confirmé reçoit un nouveau lien à la connexion. Sans configuration, la confirmation n’est pas exigée et, en développement, les liens s’affichent dans la console du serveur. Les liens de réinitialisation expirent après une heure et déconnectent les autres sessions ; les liens de confirmation, après 24 heures. Google apparaît uniquement si `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET` sont définis (URI de redirection : `<site>/api/auth/callback/google`).

**Récap hebdomadaire.** Un planificateur appelle `GET /api/digest/run` une fois par jour avec l’en-tête `Authorization: Bearer $CRON_SECRET` (au moins 16 caractères). Sur Vercel, `vercel.json` déclare la planification `weekly-digest` (7 h UTC) et envoie cet en-tête automatiquement. Ailleurs, n’importe quel cron convient, par exemple `curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/digest/run`. Chaque exécution traite au plus `DIGEST_BATCH` personnes (90 par défaut, sous la limite gratuite de Resend de 100 e-mails par jour). Elle ne retient que celles dont le dernier récap date de plus de 6,5 jours : chacun reçoit donc un e-mail par semaine et les envois se répartissent sur les jours. Chaque personne est réservée en base avant l’envoi, ce qui évite les doublons si deux exécutions se chevauchent ; en cas d’échec, la réservation est annulée et l’envoi est retenté le lendemain. Sans `RESEND_API_KEY`, rien n’est envoyé.

## Providers IA et rotation

Configuration recommandée : services gratuits en premier, DeepSeek en dernier recours.

```dotenv
AI_PROVIDER_PRIORITY="gemini,groq,deepseek"
GEMINI_API_KEYS="google-key-1,google-key-2"
GROQ_API_KEYS="groq-key-1,groq-key-2"
DEEPSEEK_API_KEYS="deepseek-key-1,deepseek-key-2"
GEMINI_MODEL="gemini-3.5-flash-lite"
GROQ_MODEL="openai/gpt-oss-20b"
DEEPSEEK_MODEL="deepseek-flash"
AI_MAX_OUTPUT_TOKENS="3600"
```

- La priorité se lit de gauche à droite. Un provider sans clé est ignoré. Les espaces et doublons dans les listes sont supprimés ; un nom inconnu provoque une erreur de configuration.
- Après un **429**, la clé est mise en pause selon `Retry-After` (60 secondes par défaut). L’appel passe à la clé suivante puis au provider suivant si nécessaire. La prochaine requête conserve la priorité des providers gratuits.
- Les clés invalides (401/403) sont mises en pause cinq minutes. Les erreurs serveur peuvent basculer vers une autre clé. Une erreur de modèle ou de paramètres passe au provider suivant ; les timeouts et réponses invalides aussi, sans payer une deuxième génération avec une autre clé du même provider.
- Maximum 12 tentatives, 18 secondes par tentative et 50 secondes au total. Aucune clé ni réponse personnelle n’est journalisée.
- Les variables historiques au singulier (`GEMINI_API_KEY`, `GOOGLE_API_KEY`, `GROQ_API_KEY`, `DEEPSEEK_API_KEY`, `OPENROUTER_API_KEY`) restent reconnues. `GOOGLE_API_KEYS` est un alias de `GEMINI_API_KEYS`.
- OpenRouter reste disponible si `openrouter` est ajouté à la priorité, via `OPENROUTER_API_KEYS` et `OPENROUTER_MODEL` (`openrouter/free` par défaut).

**Mode exclusivement gratuit :** utiliser `AI_PROVIDER_PRIORITY="gemini,groq"`. Une clé DeepSeek présente dans l’environnement ne sera alors jamais utilisée.

La gratuité dépend du palier du compte et des quotas : [Google AI Studio](https://aistudio.google.com/docs/pricing) et [Groq](https://console.groq.com/docs/rate-limits). Utiliser des projets Google sans facturation et le palier gratuit Groq pour éviter les dépenses chez ces providers. Plusieurs clés d’un même projet peuvent partager le même quota ; la rotation ne supprime pas cette limite. DeepSeek est payant, et le code ne connaît pas le solde disponible : contrôler le crédit dans sa console. Aucun appel réel n’est nécessaire pour exécuter les tests.

Les modèles sont remplaçables par variables d’environnement. Références : [modèles Gemini](https://aistudio.google.com/docs/models), [modèles Groq](https://console.groq.com/docs/models), [modèles DeepSeek](https://api-docs.deepseek.com/quick_start/pricing/).

## Coût des tokens et fiabilité

Une génération fournit les quatre métiers **et leurs étapes** : enregistrer un parcours ne déclenche aucun autre appel IA. Pour réduire les tokens sans perdre en crédibilité :

- **Entrée compacte** : chaque question porte une clé courte (`key`) envoyée à la place de l’intitulé complet ; le genre n’est jamais transmis.
- **Sortie compacte** : le modèle répond avec un schéma court (`title`, `why`, `overview`, `env`, `missions`, `skills`, `prereq`, `regulated`, `steps[t,d,dur]`), sans URL, sans salaire et sans durée totale.
- **Dérivé côté serveur** : la durée totale est la somme des étapes, la mention salaire est fixe, et les ressources sont des liens officiels vérifiés (Onisep, France Travail, CPF ou CIDJ). Aucun lien inventé.
- **Validation stricte** : quatre métiers distincts, 3 à 6 étapes, longueurs bornées ; sinon le provider suivant est essayé.
- **Récapitulatif avant analyse** : l’utilisateur relit ses réponses, ce qui évite les appels gaspillés.

Les analyses identiques sont réutilisées depuis PostgreSQL, séparément pour chaque compte. Les générations simultanées identiques sont regroupées dans un même processus ; les nouveaux profils sont limités à cinq par heure et par utilisateur. Le questionnaire reste rempli après une erreur et permet de réessayer. Les réponses ne sont pas conservées dans le stockage du navigateur ; le genre n’est pas transmis à l’IA.

Les pauses des clés et les requêtes en cours sont en mémoire : elles se réinitialisent au redémarrage et ne sont pas partagées entre instances. Le cache d’analyses est partagé via PostgreSQL. Pour une forte charge sur plusieurs instances, ajouter un verrou et une limitation distribués. La limite horaire s’appuie sur les analyses réussies ; elle ne constitue pas un plafond de facturation global.

Les parcours appartiennent à leur compte ; les API vérifient la session et la propriété pour chaque lecture ou modification. La suppression d’un compte supprime ses analyses et parcours via les relations PostgreSQL.

## Produit

- **Accueil** : carte topographique 3D où la route se trace à travers les quatre étapes du produit, planificateur de destination, présentation épinglée au défilement (Lenis + GSAP).
- **`/boussole`** : six questions, classement des six parcours dans le navigateur. Aucun appel IA, aucun compte, résultat partageable par lien.
- **`/parcours` et `/parcours/[slug]`** : parcours publics prégénérés, progression enregistrée localement, date de départ avec échéances, export calendrier (.ics), checklist copiable, impression propre.
- **Analyse sur-mesure** (compte requis) : questionnaire au clavier (touches 1 à 9, avancée automatique), récapitulatif modifiable avant l’appel IA, quatre pistes comparables avec « pourquoi toi », enregistrement de plusieurs pistes, carte du parcours et suivi serveur.
- **Tableau de bord** : prochaine étape mise en avant, échéances à venir et étapes en retard sur tous les parcours. La date de départ est enregistrée sur le compte (migrée automatiquement depuis l’ancien stockage local).
- **Questions à l’IA sur une étape** : « Explique-moi cette étape » (réponse mise en cache sur l’étape, gratuite ensuite) ou « Adapter l’étape » à une contrainte personnelle. Seule cette étape est régénérée et la durée totale est recalculée. Limite : 20 questions par heure et par compte.
- **Comparer** (`/dashboard/compare`) : deux parcours enregistrés côte à côte (durée, étapes, progression, diplôme réglementé, compétences, prérequis).
- **Partage en lecture seule** (`/partage/[jeton]`) : lien non devinable (128 bits), révocable à tout moment, non indexé. Le lien montre les étapes et la progression, jamais la date de départ, les questions à l’IA ni le compte.
- **Récap hebdomadaire par e-mail** : chaque utilisateur confirmé ayant une étape ouverte reçoit une fois par semaine sa prochaine étape, ses échéances et ses retards (trois parcours au plus). Désabonnement en un clic (lien signé, en-têtes `List-Unsubscribe` RFC 8058), réabonnement possible depuis la même page.
- **Pays** : le questionnaire commence par le pays (12 pays francophones et « Autre pays »). L’IA adapte formations, diplômes et réglementations à ce pays, et les ressources officielles sont choisies par pays (France, Belgique, Suisse, Canada, Luxembourg ; liens vérifiés). Les autres pays reçoivent une fiche métier francophone et une recherche d’offres locale.
- **Marché de l’emploi** : chaque parcours enregistré propose une recherche d’offres dans le pays choisi. Avec `ADZUNA_APP_ID` et `ADZUNA_APP_KEY`, la page affiche aussi le nombre d’offres, le salaire moyen annoncé et trois offres récentes (France, Belgique, Suisse, Canada), avec l’attribution exigée par Adzuna et un cache d’un jour par métier et par pays. La clé gratuite d’Adzuna est réservée à l’évaluation : un usage commercial demande une licence.
- **SEO** : métadonnées par page, Open Graph dynamique par parcours, `sitemap.xml`, `robots.txt`, manifeste, JSON-LD (WebSite, FAQPage, HowTo, BreadcrumbList), pages privées en `noindex`. Définir `NEXT_PUBLIC_SITE_URL` en production.

## Interface et performance

Palette bitume / jaune signalétique, Cabinet Grotesk et Satoshi servis localement. Grille de 8 px, cinq tailles de texte, cibles d’au moins 44 px (WCAG 2.5.8), focus toujours visible, une seule action principale par écran (loi de Hick), mouvement désactivé avec `prefers-reduced-motion`.

- **Design system** : `src/styles/base.css` (tokens et primitives) et `src/components/ui` (`Button`, `Section`, `PageHeader`, `StatRow`, `ChipList`, `BulletList`, `Notice`, `Field`, `ProgressBar`, `EmptyState`, `ResourceList`).
- **3D** : `src/components/three/TopoMap.tsx` dessine une carte topographique en WebGL2 brut (lignes de niveau anti-crénelées, route qui se trace, jalons et étiquettes HTML projetées). Réutilisée par le hero et par `RouteMap`, qui trace chaque parcours jusqu’à la prochaine étape (« tu es ici »). Rendu mis en pause hors écran, image fixe en mouvement réduit, repli SVG sans WebGL2.
- Pages publiques statiques ; espace privé rendu côté serveur avec garde de session. GSAP et Lenis sont chargés après l’hydratation.

## Vérification et production

```bash
npm test
npm run typecheck
npm run lint
npm run build
# Sur la base cible, avant le lancement de la nouvelle version :
npm run db:deploy
npm start
```

Les tests du routeur IA simulent les providers : aucun token n’est consommé. Les vérifications de bout en bout réelles demandent une base PostgreSQL migrée et les variables du service. Ne jamais préfixer les clés IA avec `NEXT_PUBLIC_` ni les committer.
