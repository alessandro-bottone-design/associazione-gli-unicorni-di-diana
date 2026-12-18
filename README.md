# Associazione Gli Unicorni di Diana

Landing page immersiva per la sensibilizzazione alla donazione di sangue e midollo osseo, nata nel ricordo di Diana. Il progetto unisce una narrazione editoriale essenziale in 9 sezioni, una scena 3D **Scroll-Craft** a particelle arcobaleno reattive allo scroll e al cursore, una vetrina interattiva con i 7 gadget 3D dell’Associazione (4 solidali e 3 omaggi gratuiti in sezioni separate) e un pannello CMS dedicato (`/admin`) collegato a **Supabase**.

**Sito in produzione**: https://alessandro-bottone-design.github.io/associazione-gli-unicorni-di-diana/ (GitHub Pages; nessun dominio personalizzato collegato al 18/12/2026).

---

## Indice

1. [Panoramica della Landing Page](#1-panoramica-della-landing-page)
2. [Struttura delle Cartelle](#2-struttura-delle-cartelle)
3. [Pannello CMS di Rossella (`/admin`) e Supabase](#3-pannello-cms-di-rossella-admin-e-supabase)
4. [Aggiornare Loghi, Modelli 3D e Asset](#4-aggiornare-loghi-modelli-3d-e-asset)
5. [Sviluppo, Collaudo e Deploy su GitHub Pages](#5-sviluppo-collaudo-e-deploy-su-github-pages)
6. [Stato Attuale e Punti Aperti](#6-stato-attuale-e-punti-aperti)

---

## 1. Panoramica della Landing Page

### Stack Tecnologico

- **Frontend**: React 19, TypeScript 5.9, Vite 8, React Router 7
- **Stile e animazioni**: Tailwind CSS v4, CSS custom tokens (`src/styles.css`), Motion (`motion/react`), Radix UI Dialog, Lucide Icons, font self-hosted **Fraunces** e **Manrope** (`@fontsource`)
- **Motore 3D**: Three.js + React Three Fiber (`@react-three/fiber`) con decoder **Draco** locale (`public/media/draco/`)
- **Backend / CMS**: Supabase (Database PostgreSQL, Auth e Storage bucket `media`)
- **Hosting**: GitHub Pages (build statica SPA in `dist/`, pubblicata da GitHub Actions)

### Navigazione e Identità Visiva

- **Navbar flottante a pillola** (`.site-header` / `.header-inner`): centrata in alto con effetto vetro satinato, contiene sulla sinistra il solo pittogramma SVG (`/media/pittogramma.svg`) separato da un divisore sottile e sulla destra i link rapidi alle sezioni con stato attivo aggiornato via `IntersectionObserver`.
- **Logo Hero responsive**: utilizza `<picture>` per servire `/media/logo-orizzontale.svg` su desktop (`min-width: 768px`) e `/media/logo-verticale.svg` su mobile (`max-width: 767px`).

### Le 9 Sezioni della Landing

| # | Ancora | Sezione | Contenuto principale |
| --- | --- | --- | --- |
| 1 | `#inizio` | **Hero** | Logo SVG responsive incorniciato dai due Cuori Alati 3D in particelle e invito allo scorrimento. |
| 2 | `#storia` | **La Storia** | Il racconto essenziale da cui nasce l’Associazione accanto al ritratto di Diana (`ritratto-diana.webp`). |
| 3 | `#obiettivi` | **Come si comincia a donare** | Due percorsi sintetici (*Donare il sangue* dai 18 anni e *Donare il midollo osseo* 18–35 anni con link IBMDR e guida PDF) + banner scuola con chiamata diretta a Rossella. |
| 4 | `#progetti` | **I progetti in evidenza** | Galleria espandibile (`ExpandableGallery`) alimentata dal CMS con 3 progetti: *Progetto Scuole — Donare è amare*, *Viaggio a Disneyland Paris* e *La cucina delle mamme*. Il click apre una modale (renderizzata con `createPortal` su `document.body`, sopra la navbar). |
| 5 | `#nuovi-eventi` | **Nuovi eventi** | Schede minimali (foto, badge categoria/data/luogo, titolo e sintesi) affiancate da una finestra 3D a sinistra. |
| 6 | `#eventi` | **Dove ci siamo incontrati** | Sfera fotografica interattiva (`SphereImageGrid`) trascinabile, con apertura modale del racconto di ogni tappa. Le tappe senza foto mostrano la silhouette segnaposto (`silhouette.webp`) con la dicitura *foto in arrivo*. |
| 7 | `#gadget` | **I gadget dell’Associazione** | Stage 3D con i 4 gadget solidali (t-shirt, felpa, cappello, libro) e pannello descrittivo (`GadgetGallery`). L'unico contatto è il pulsante *Chiama Rossella*. |
| 8 | `#omaggi` | **Gadget gratuiti** | Spilla, penna e bracciale in 3D, con lo stesso layout di `#gadget` e il badge `Omaggio`. Anche qui si chiama solo Rossella. |
| 9 | `#contatti` | **Contatti** | Finale monumentale del Cuore Alato 3D sopra una card essenziale con i soli contatti diretti: telefono (`tel:+393382974641`), Instagram e Facebook. |

### Scena 3D Scroll-Craft: *Living Rainbow Pointcloud*

Gestita da `src/worldflight/ImmersiveWorldCanvas.tsx` (caricata in lazy-loading dietro `CanvasErrorBoundary`):

- **Zero unicorni 3D**: l'intera scenografia è costruita attorno al simbolo del **Cuore Alato** campionato da `/media/winged-heart-line.webp`, affiancato da stelle ambientali e due nastri arcobaleno tridimensionali.
- **Prestazioni 60 fps e interazione cursore**: la pointcloud arcobaleno usa `BufferAttribute` con `DynamicDrawUsage` e interpolazione continua nel loop `useFrame`, reagendo al movimento del mouse (parallasse fluida e repulsione/increspatura morbida delle particelle).
- **9 formazioni in morphing lungo lo scroll**:
  0. `#inizio`: due grandi Cuori Alati 3D ai lati del logo centrale.
  1. `#storia`: aura del Cuore Alato sulla destra attorno al ritratto di Diana.
  2. `#obiettivi`: doppio flusso arcobaleno ascendente sui margini destro e sinistro.
  3. `#progetti`: doppia costellazione alata che incornicia la galleria progetti.
  4. `#nuovi-eventi`: grande Cuore Alato scultoreo sul lato sinistro.
  5. `#eventi`: anello orbitale inclinato 3D attorno alla sfera fotografica.
  6. `#gadget`: piedistallo luminoso e aureola 3D attorno ai gadget solidali.
  7. `#omaggi`: Cuore Alato più piccolo e doppio anello attorno ai gadget gratuiti.
  8. `#contatti`: grande Cuore Alato monumentale centrato sopra la card finale.
- **Accessibilità e fallback**: rispetta `prefers-reduced-motion` (disattivando il movimento continuo) e mostra l'immagine WebP statica del gadget selezionato se WebGL non è disponibile.

### I 7 Modelli 3D (`#gadget` e `#omaggi`)

I gadget sono divisi in due sezioni, ciascuna con il proprio stage 3D (`GadgetGallery`):

- **`#gadget`, 4 articoli solidali** (contributo indicato nel badge): `T-shirt`, `Felpa`, `Cappello`, `Libro`.
- **`#omaggi`, 3 omaggi gratuiti** (badge `Omaggio`, nota *"Spilla, penna e bracciale sono omaggi dell’Associazione: chiedili a Rossella."*): `Spilla`, `Penna`, `Bracciale`.

In ogni stage il modello selezionato è in primo piano (ruotabile trascinando con mouse o touch), mentre gli altri ruotano dolcemente negli slot orbitali circostanti (`HALO_SLOTS`, divisi per tipologia `solidale`/`gratuito` e con varianti desktop e mobile) e possono essere cliccati in 3D per portarli al centro. I gadget dell'altro gruppo sono nascosti e non cliccabili; il passaggio tra `#gadget` e `#omaggi` avviene in dissolvenza.

Per i gratuiti, che hanno forme molto diverse (la penna è sottile e lunga), ogni modello viene normalizzato in base al proprio bounding box (`normScales`) e gli slot laterali sono ingranditi (`kindHaloBoost`), così tutti e tre restano ben visibili. Se si sostituisce un modello e appare troppo grande o piccolo, intervenire su questi valori in `ImmersiveWorldCanvas.tsx`.

La selezione è gestita in `src/App.tsx` con due stati separati (`selectedSolidaleId`, `selectedOmaggioId`), che di default puntano al primo gadget di ciascun tipo nell'ordine del CMS.

**Contatti gadget**: per richiedere qualsiasi gadget c'è solo il pulsante *Chiama Rossella* (`tel:`). Non ci sono IBAN, bonifici o altri canali di pagamento sul sito: l'IBAN è stato rimosso anche dalla locandina *Natale solidale* (ritagliata; l'originale è in `originali/immagini-riferimento/natale-solidale-con-iban.webp`). Prima di caricare nuove locandine, verificare che non riportino dati bancari.

### Caricamento e Prestazioni

Il bundle iniziale contiene solo React, Router, Motion e i contenuti locali. Le parti pesanti si caricano a richiesta (`lazy()` + `Suspense`), con segnaposto della stessa dimensione per evitare salti di layout:

| Chunk | Caricato quando |
| --- | --- |
| `ImmersiveWorldCanvas` (Three.js + R3F + modelli) | subito dopo il primo render, dietro `CanvasErrorBoundary` |
| `img-sphere` (sfera eventi) | al render di `#eventi` |
| `gallery-animation` (galleria progetti) | al render di `#progetti` |
| `supabase` (client) | dentro `useCmsContent` con `import()` dinamico, dopo aver mostrato i contenuti locali |
| `AdminPage` | solo sulla rotta `/admin` |

Il chunk 3D supera i 500 kB (avviso di Vite atteso): è il principale margine di ottimizzazione futuro.

---

## 2. Struttura delle Cartelle

```text
.
├── README.md                         # Documentazione unica del progetto
├── index.html                        # Entry HTML, meta tag SEO/Open Graph e title
├── package.json                      # Dipendenze e script npm (Node 24)
├── tsconfig.json                     # Configurazione TypeScript strict
├── vite.config.ts                    # Configurazione Vite 8 + Tailwind v4 + alias @/
├── .github/workflows/deploy.yml      # Build e deploy su GitHub Pages a ogni push su main
│
├── src/
│   ├── main.tsx                      # Router React (/ e /admin) + import font locali
│   ├── App.tsx                       # Layout completo della landing (Header + 9 sezioni)
│   ├── styles.css                    # Design system, responsive breakpoints e stili CMS
│   ├── rainbow.ts                    # Gradienti e variabili CSS della palette arcobaleno
│   ├── admin/
│   │   └── AdminPage.tsx             # Pannello CMS protetto per Rossella (/admin)
│   ├── components/
│   │   ├── GadgetGallery.tsx         # Pannello gadget (usato da #gadget e #omaggi)
│   │   └── ui/
│   │       ├── dialog.tsx            # Wrapper accessibile Radix Dialog
│   │       ├── gallery-animation.tsx # Galleria espandibile dei progetti con modale
│   │       └── img-sphere.tsx        # Sfera 3D fotografica interattiva dell'archivio eventi
│   ├── content/
│   │   ├── index.ts                  # Tipi TypeScript, recapiti, loghi e fallback locali (nessun dato bancario)
│   │   └── useCmsContent.ts          # Hook di lettura live da Supabase con fallback locale
│   ├── lib/
│   │   ├── supabase.ts               # Client Supabase (env vars + fallback pubblico)
│   │   └── utils.ts                  # Utility classi CSS (clsx + tailwind-merge)
│   └── worldflight/
│       ├── ImmersiveWorldCanvas.tsx  # Scena 3D unificata (Pointcloud 9 atti + 7 gadget GLB)
│       ├── draco.ts                  # Singleton DRACOLoader con decoder in /media/draco/
│       ├── index.ts                  # Definizione delle 9 tappe (flightStops, StopId)
│       └── rainbow.ts                # Campionamento colore arcobaleno per le particelle 3D
│
├── public/
│   ├── robots.txt                    # Direttive motori di ricerca
│   ├── licenses/                     # Licenze OFL per Fraunces e Manrope
│   └── media/
│       ├── pittogramma.svg           # Pittogramma SVG: navbar flottante e favicon
│       ├── logo-orizzontale.svg      # Logo SVG desktop (Hero >= 768px)
│       ├── logo-verticale.svg        # Logo SVG mobile (Hero < 768px)
│       ├── marchio.webp              # Marchio raster usato in /admin
│       ├── ritratto-diana.webp       # Ritratto di Diana (#storia)
│       ├── winged-heart-line.webp    # Maschera sorgente per le particelle del Cuore Alato
│       ├── og-cover.jpg              # Cover Open Graph (logo + cuori alati)
│       ├── favicon-32.png            # Favicon PNG 32x32 (fallback)
│       ├── apple-touch-icon.png      # Icona per iOS / home screen
│       ├── silhouette.webp           # Segnaposto per le tappe di #eventi senza foto
│       ├── gadget/                   # 7 modelli .glb (Draco) + 7 anteprime .webp
│       ├── archivio/                 # Foto eventi/progetti (.webp, -thumb.webp, progetto-*.webp) + guida-midollo.pdf
│       └── draco/                    # Decoder Draco locale (.js / .wasm)
│
└── originali/                        # Sorgenti di lavoro e archivio storico (non pubblicati in dist/)
    ├── loghi-svg/                    # Sorgenti SVG originali (LogoOrizzontale, LogoVerticale, Pittogramma)
    ├── modelli-fbx/                  # Modelli 3D sorgente .fbx dei gadget
    ├── immagini-riferimento/         # Materiale di riferimento (Diana.png, Merch.png, ...) + locandine originali con IBAN
    └── archivio-v1/
        ├── code/                     # File sorgente della v1 sostituiti dal motore unificato
        └── media/                    # Asset 3D unicorno della v1 non più utilizzati
```

---

## 3. Pannello CMS di Rossella (`/admin`) e Supabase

### Accesso al Pannello

- Il pannello è raggiungibile direttamente all'indirizzo **`/admin`** (ad esempio `https://<tuo-dominio>/admin`).
- Il link pubblico al pannello è stato rimosso dal footer per mantenere la sezione `#contatti` minimale; Rossella può salvare `/admin` nei preferiti del browser.
- **Supabase in pausa**: il progetto è sul piano gratuito e viene messo in pausa dopo circa una settimana senza attività. In quel caso `/admin` non funziona e la landing mostra i contenuti di fallback. Per riattivarlo: dashboard Supabase → progetto *Associazione Gli Unicorni di Diana* → **Restore project** (qualche minuto).
- L'accesso è protetto tramite **Supabase Auth** (`signInWithPassword` con email e password, più il recupero password descritto sotto). Le modifiche in scrittura sulle tabelle e sullo storage sono consentite solo agli utenti autenticati secondo le policy RLS di Supabase.

### Password dimenticata?

Nella schermata di login c'è il link **Password dimenticata?**:

1. Rossella inserisce l'email e riceve un messaggio (la risposta è sempre la stessa, anche se l'email non esiste).
2. Il link nell'email riporta a `/admin` (`redirectTo: ${window.location.origin}/admin`) con `type=recovery` nell'URL, e il pannello mostra il form per scegliere la nuova password (minimo 8 caratteri, da ripetere due volte).
3. A salvataggio avvenuto può entrare con la nuova password.

**Configurazione richiesta nella dashboard Supabase** (una tantum):

- **Authentication > URL Configuration > Redirect URLs**: aggiungere `https://<dominio>/admin` e `http://localhost:5173/admin`. Senza, il link di recupero viene rifiutato.
- **Authentication > Emails > Reset Password**: sostituire il template in inglese con una versione italiana, mantenendo il segnaposto `{{ .ConfirmationURL }}`.
- **SMTP personalizzato** (consigliato): l'SMTP predefinito di Supabase ha limiti molto bassi sul numero di email e può non consegnare. Configurarne uno proprio in **Authentication > SMTP Settings**.

### Le 4 Schede del Pannello

1. **Nuovi Eventi (`upcoming_events`)**: permette di creare, ordinare (`sort_order`), mostrare/nascondere (`is_visible`), modificare o eliminare gli appuntamenti mostrati nella sezione `#nuovi-eventi`.
2. **Progetti in Evidenza (`projects`)**: gestisce le schede della galleria espandibile `#progetti` (titolo, badge, luogo, sintesi, dettaglio, foto e link).
3. **Gadget Solidali e Gratuiti (`gadgets`)**: consente di aggiornare i testi, i prezzi/contributi, la tipologia (`solidale` o `gratuito`), i badge (`Omaggio`), l'ordine e la visibilità dei gadget in `#gadget` (solidali) e `#omaggi` (gratuiti).
4. **Archivio Sfera Eventi (`archive_events`)**: gestisce le foto e i racconti delle tappe passate mostrati nella sfera 3D `#eventi`.

### Caricamento e Compressione Automatica delle Foto

Quando Rossella carica un'immagine da qualsiasi scheda in `/admin`:

1. Il browser esegue `compressImageToWebp()` (`src/admin/AdminPage.tsx`): ridimensiona l'immagine mantenendo le proporzioni fino a un massimo di **1400 px** sul lato lungo e la converte in **WebP** (qualità `0.84`) via HTML5 `<canvas>`.
2. Il file compresso viene caricato direttamente nel bucket pubblico **`media`** di **Supabase Storage** (`<cartella>/<slug>-<timestamp>.webp`).
3. L'URL pubblico restituito aggiorna immediatamente il campo immagine della scheda (ricordare poi di cliccare **Salva** sulla scheda per confermare su database).

### Tabelle Database Supabase

Il progetto utilizza 4 tabelle nello schema `public`, tutte con RLS attiva (lette in sola lettura pubblica tramite `useCmsContent.ts` filtrando `is_visible = true` e ordinando per `sort_order ASC`):

| Tabella | Sezione servita | Colonne principali |
| --- | --- | --- |
| `projects` | `#progetti` | `id`, `title`, `badge`, `place`, `summary`, `detail`, `image_src`, `cta_label`, `cta_url`, `sort_order`, `is_visible` |
| `upcoming_events` | `#nuovi-eventi` | `id`, `title`, `category`, `place`, `date_label`, `date_iso`, `summary`, `detail`, `image_src`, `cta_label`, `cta_url`, `sort_order`, `is_visible` |
| `gadgets` | `#gadget`, `#omaggi` | `id`, `label`, `item`, `kind` (`solidale` \| `gratuito`), `icon`, `category`, `price`, `badge`, `glb`, `src`, `alt`, `description`, `availability_note`, `sort_order`, `is_visible` |
| `archive_events` | `#eventi` | `id`, `title`, `category`, `place`, `date_label`, `date_iso`, `summary`, `description`, `source_label`, `url`, `src`, `full_src`, `alt`, `is_placeholder`, `sort_order`, `is_visible` |

### Fallback Locale Automatico

L'hook `useCmsContent()` (`src/content/useCmsContent.ts`) inizializza lo stato con i dati statici definiti in `src/content/index.ts` e avvia in background il fetch parallelo da Supabase. In caso di rete assente, credenziali mancanti o errore temporaneo del database, la landing resta completamente navigabile senza errori mostrando i contenuti di fallback integrati nel bundle.

---

## 4. Aggiornare Loghi, Modelli 3D e Asset

### Loghi SVG

I tre loghi vettoriali attivi risiedono in `public/media/`:

- `public/media/pittogramma.svg` — usato nella navbar flottante (`SiteHeader` in `src/App.tsx`) e come favicon in `index.html`.
- `public/media/logo-orizzontale.svg` — usato nell'Hero su desktop (`min-width: 768px`).
- `public/media/logo-verticale.svg` — usato nell'Hero su mobile (`max-width: 767px`).

Per sostituire un logo, sovrascrivi il relativo file in `public/media/` mantenendo lo stesso nome (e archivia una copia del sorgente in `originali/loghi-svg/`). I riferimenti centralizzati sono esposti anche in `brandLogos` dentro `src/content/index.ts`.

### Modelli 3D dei Gadget (`.glb` con compressione Draco)

I 7 modelli 3D si trovano in `public/media/gadget/` insieme alle rispettive anteprime fallback `.webp`:

- `t-shirt.glb`, `felpa.glb`, `cappello.glb`, `libro.glb`, `spilla.glb`, `penna.glb`, `bracciale.glb`

I sorgenti originali `.fbx` sono archiviati in `originali/modelli-fbx/`. Per aggiornare un modello:

1. Esporta il modello da Blender/strumento 3D in formato **glTF Binary (`.glb`)** centrato sull'origine, con materiali PBR leggeri e compressione **Draco** attiva.
2. Verifica che il peso resti contenuto (idealmente sotto 1–2 MB per modello) e sostituisci il file corrispondente in `public/media/gadget/`.
3. Aggiorna anche l'anteprima `.webp` omonima usata come fallback quando WebGL non è disponibile.
4. Il decoder Draco è servito in locale da `public/media/draco/` (configurato in `src/worldflight/draco.ts`), quindi non richiede CDN esterne.

### Foto Archivio e Documenti PDF

- **Tramite CMS (consigliato per nuovi contenuti)**: carica le foto direttamente da `/admin`; verranno compresse automaticamente in WebP e ospitate su Supabase Storage.
- **Asset statici locali**: le foto di fallback (`*.webp` e `*-thumb.webp`) e il pieghevole informativo `guida-midollo.pdf` si trovano in `public/media/archivio/`. Se sostituisci `guida-midollo.pdf`, mantieni lo stesso nome file per preservare il link nella sezione `#obiettivi`.

---

## 5. Sviluppo, Collaudo e Deploy su GitHub Pages

### Requisiti e Comandi

È richiesto **Node.js 24** (`engines.node: "24.x"` in `package.json`).

```sh
# 0. Una tantum: il repo sta su un disco esterno exFAT che altera i permessi dei file
#    (i file di sistema macOS "._*" sono già esclusi in .gitignore)
git config core.fileMode false

# 1. Installa le dipendenze con lockfile esatto
npm ci

# 2. Avvia il server di sviluppo Vite con HMR
npm run dev

# 3. Verifica i tipi TypeScript (0 errori richiesti)
npm run check

# 4. Esegui typecheck + build di produzione in dist/
npm run build

# 5. Anteprima locale della build di produzione
npm run preview
```

### Variabili d'Ambiente

Il file `.env.example` non è nel repository (`.env*` è in `.gitignore`). Per sovrascrivere il progetto Supabase in sviluppo locale crea a mano `.env.local`:

```env
VITE_SUPABASE_URL=https://znysaibhcbwteapsiaot.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<chiave-pubblica-supabase>
# Opzionale: dominio pubblico, usato da vite.config.ts per canonical, og:url e sitemap
VITE_SITE_URL=https://<tuo-dominio>
```

In produzione le variabili Supabase sono **Repository variables** di GitHub (*Settings → Secrets and variables → Actions → Variables*): `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. `VITE_BASE` e `VITE_SITE_URL` sono già impostate nel workflow `.github/workflows/deploy.yml`. In locale `VITE_BASE` vale `/` di default. `src/lib/supabase.ts` supporta sia `VITE_SUPABASE_PUBLISHABLE_KEY` sia la legacy `VITE_SUPABASE_ANON_KEY`, con fallback integrato verso il progetto Supabase di produzione. Se `VITE_SITE_URL` manca, canonical/og:url/sitemap non vengono valorizzati.

### Collaudo Rapido Pre-Rilascio

Prima di promuovere una release in produzione:

1. Esegui `npm run check && npm run build` e conferma uscita con codice `0`.
2. Apri `npm run preview` e verifica:
   - **Desktop (`>= 1024px`)**: navbar flottante centrata con solo pittogramma, logo orizzontale in Hero, transizione fluida delle 9 formazioni 3D allo scroll, interazione drag sui gadget 3D di `#gadget` e `#omaggi`, sfera eventi cliccabile.
   - **Mobile (`~390px`)**: logo verticale in Hero, nessuna barra di scorrimento orizzontale indesiderata, pulsanti di chiamata diretta (`tel:+393382974641`) funzionanti.
   - **Sezione Contatti (`#contatti`)**: presenza dei soli 3 pulsanti (Telefono, Instagram, Facebook). Nessun riferimento a IBAN o bonifici in tutto il sito.
   - **Pannello `/admin`**: caricamento corretto della rotta SPA, login, flusso *Password dimenticata?*, visualizzazione delle 4 schede e salvataggio su Supabase.

### Deploy su GitHub Pages e Rollback

Il workflow `.github/workflows/deploy.yml` si avvia a ogni push su `main` (o a mano da **Actions → Run workflow**) e:

- esegue `npm ci` e `npm run build` con `VITE_BASE=/associazione-gli-unicorni-di-diana/` e `VITE_SITE_URL=https://alessandro-bottone-design.github.io/associazione-gli-unicorni-di-diana`, più le due variabili Supabase lette dalle Repository variables;
- copia `dist/index.html` in `dist/404.html` (fallback SPA: così `/admin` risponde anche al ricaricamento diretto) e crea `dist/.nojekyll`;
- pubblica `dist/` con `actions/deploy-pages`.

**Una tantum**: nel repository `associazione-gli-unicorni-di-diana` vai in **Settings → Pages** e imposta **Source: GitHub Actions**, poi crea le due Repository variables Supabase.

**Deploy**: push su `main` = produzione. Non esistono anteprime per gli altri branch.

**Limiti**: GitHub Pages non permette header HTTP personalizzati (security headers, `Cache-Control`). La cache dei media è quella di default di Pages; il tag `<meta name="referrer">` in `index.html` copre solo la policy referrer.

**Rollback**: apri la scheda **Actions**, scegli l'ultima esecuzione riuscita precedente e clicca **Re-run all jobs**, oppure esegui `git revert` del commit problematico e fai push su `main`.

**Dominio personalizzato**: configuralo in **Settings → Pages → Custom domain**, poi imposta `VITE_BASE=/` e `VITE_SITE_URL=https://<tuo-dominio>` nel workflow.

---

## 6. Stato Attuale e Punti Aperti

**Versione online** (18/12/2026, commit `620fa55`):

- 9 sezioni, con *Nuovi eventi* prima di *Dove ci siamo incontrati*.
- Hero con solo il logo grande e i Cuori Alati 3D (nessun unicorno 3D, nessun ritratto in Hero).
- Progetti in evidenza: scuole, Disneyland Paris, cucina delle mamme.
- Gadget solidali (`#gadget`) e gratuiti (`#omaggi`) in sezioni separate, contatto solo con Rossella.
- Nessun IBAN sul sito.
- CMS `/admin` con recupero password.

**Punti aperti:**

1. **Recupero password**: completare la configurazione Supabase descritta nella sezione 3 (Redirect URL di produzione, template email in italiano, SMTP personalizzato) e provare il flusso con l'email di Rossella.
2. **Foto mancanti** in `#eventi`: *Incontro al liceo Labriola* e *La cucina delle mamme* usano ancora la silhouette (per la cucina è disponibile `progetto-cucina.webp`). Si aggiornano da `/admin` → *Archivio Sfera Eventi*.
3. **Dominio personalizzato**: se l’Associazione ne ha uno, collegarlo da Settings → Pages di GitHub e impostare `VITE_BASE=/` e `VITE_SITE_URL` nel workflow.
4. **Altri pulsanti verso Rossella** fuori dai gadget (*Chiama Rossella* in `#obiettivi`, *Sostieni il viaggio con Rossella* nella scheda Disneyland): lasciati di proposito, da confermare con l’Associazione.
5. **Dati legali** (codice fiscale, privacy policy): non presenti sul sito, da valutare con l’Associazione.
