# Lagspill Bot 🤖

Basert på navikt/helsesjekk-bot

# Hva er det?

Dette er en Slack-bot som gjør det enklere å spille lagspill med teamet ditt, vi bruker den til timeguesser. Gjør det enkelt å starte et spill, motta påmeldinger gjennom slack, og dele inn i tilfeldige lag. Meld inn scores og se statistikk over tid.

## Jeg fant noe feil!

Ta kontakt på #helsesjekk-bot på NAV-IT slacken!

# Jeg vil utvikle på den!

### Førstegangsoppsett

Dette oppsettet forutsetter at du har følgende programvare installert:

-   Node.js
-   `pnpm`

Det anbefales å bruke [mise](https://mise.jdx.dev/getting-started.html) for å håndtere `pnpm` og `node`.
Alternativt kan du installere pnpm manuelt: https://pnpm.io/installation

### Sett opp GitHub token

> **OBS:** Dette steget er nødvendig for å kunne installere avhengigheter fra Navikt Github Package Registry.
> Hvis noe feiler med `unauthorized` eller `403`, sjekk at du har et gyldig token og oppsett.

Du finner bruksanvisning for oppsett av GitHub token her:
[AAP Sysdoc - Frontend](https://aap-sysdoc.ansatt.nav.no/teknisk/frontend)

Du skal nå kunne kjøre `pnpm install` for å installere avhengighetene.

### Oppdatere avhengigheter

Vanlig installasjon bruker `pnpm-lock.yaml` uten å endre den. Når du har endret avhengigheter i `package.json`,
oppdaterer du låsefilen med:

```bash
pnpm install --no-frozen-lockfile
```

### Linting og formatering

Prosjektet bruker [Biome](https://biomejs.dev) til linting og formatering. Skru gjerne på Biome-utvidelsen i din IDE.

```bash
pnpm lint        # sjekker uten å endre filer, som i CI
pnpm lint:write  # retter det som kan rettes automatisk
```

For at pre-commit hooks skal kjøre, må du sette opp lefthook med følgende kommando (trengs bare én gang):

```bash
pnpm exec lefthook install
```

### Utvikle selve botten:

1. Først så trenger du ditt helt eget slack workspace du har admin tilgang til.
2. Deretter kan du opprette en ny bot i Slack, bruk slack-manifest.yml i dette repoet til å kickstarte alle permissions du trenger.
3. Opprett en `.env`-fil på rot i repoet, og legg til følgende:

   ```env
   NAIS_DATABASE_LAGSPILL_BOT_LAGSPILL_BOT_URL="postgresql://postgres:postgres@localhost:5432/postgres"
   SLACK_SIGNING_SECRET=<secret>
   SLACK_BOT_TOKEN=<secret>
   SLACK_APP_TOKEN=<secret>
   ```
4. Start opp en lokal postgres-database:

   ```bash
   pnpm dev:db
   ```
5. Kjør Drizzle-migreringene mot databasen:

   ```bash
   pnpm drizzle:migrate
   ```
6. Endelig kan vi starte development-serveren:

   ```bash
   pnpm dev
   ```
7. Gjør en curl request mot `/api/internal/is_ready` for å starte slack-integrasjonen.

   ```bash
   curl -X GET http://localhost:3000/api/internal/is_ready
   ```

Utviklingsflyten vil være å interaktere med slack botten gjennom ditt private slack workspace. F.eks. ved å legge botten til som en integrasjon på en testkanal, kjøre /lagspill i den kanalen.
