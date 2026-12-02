# Medicine Tracker

Aplicație web pentru inventarul de medicamente, programul zilnic și istoricul administrărilor. Interfața este în engleză și se adaptează la desktop și telefon. Proiectul folosește React, TypeScript și Vite, iar datele sunt stocate în browser prin `localStorage`.

## Rulare în Visual Studio Code

Ai nevoie de Node.js 24, npm și Git. Deschide folderul `medicine-tracker` în VS Code și rulează comenzile în terminalul integrat PowerShell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Vite afișează în terminal adresa aplicației. Comenzile cu `npm.cmd` funcționează în PowerShell și când scriptul `npm.ps1` este blocat.

## Funcționalități

- **Overview** afișează progresul zilnic, statisticile, calendarul săptămânal și medicamentele care expiră curând.
- **Today’s Plan** grupează dozele după oră și permite marcarea sau anularea unei administrări din ziua curentă.
- **Inventory** permite adăugarea, editarea, ștergerea, căutarea și filtrarea după expirare. În formular se pot adăuga mai multe ore de administrare zilnică. Un medicament poate avea și stoc zero.
- **Progress** afișează aderența săptămânală și istoricul. Calculul include zilele trecute și ziua curentă. Ștergerea unui medicament păstrează administrările deja înregistrate.

La prima utilizare vei vedea date demonstrative. Opțiunea **Remove sample data** le elimină, inclusiv istoricul asociat, și păstrează intrările adăugate sau editate de tine. Stocul se actualizează manual în inventar. Statusul „Expiring soon” acoperă intervalul de la 0 la 30 de zile inclusiv.

## Structură

- `src/pages/` conține cele patru pagini, iar `src/components/` conține componentele de navigare, formularele și elementele dashboardului.
- `src/types/` definește modelele `Medicine`, `Schedule` și `IntakeRecord`.
- `src/hooks/`, `src/services/` și `src/utils/` gestionează starea, persistența, datele și regulile de calcul.
- `tests/unit/` și `tests/integration/` conțin testele de logică și testele pentru interacțiunile din aplicație.

## Verificare locală

```powershell
npm.cmd run lint
npm.cmd run test:unit
npm.cmd run test:integration
npm.cmd run build
npm.cmd run preview
```

Cele cinci teste unitare obligatorii acoperă statutul expirării, cantitatea, procentul administrărilor, căutarea și filtrarea programului după dată. Cele cinci teste de integrare obligatorii verifică adăugarea, editarea, ștergerea, marcarea unei administrări și restaurarea datelor. Mai sunt verificate păstrarea istoricului și ștergerea datelor demonstrative.

## GitHub Actions și GitHub Pages

Workflow-ul `.github/workflows/ci-cd.yml` instalează dependențele din lockfile, rulează lintul, testele și build-ul la pull request-urile către `main` și la push pe `main`. Publicarea pornește după ce trec verificările, la push sau la rularea manuală de pe `main`. Ca să activezi găzduirea pentru repository, selectează **GitHub Actions** la **Settings → Pages → Build and deployment → Source**.

Vite folosește căi relative pentru fișierele din build. Navigarea folosește `HashRouter`, astfel încât rutele de forma `/#/inventory` să funcționeze și la reîncărcare pe GitHub Pages. [Documentația Vite pentru publicare](https://vite.dev/guide/static-deploy.html#github-pages) · [Documentația GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
