# Projectai

**La forma més absurda amb la què havies planificat un projecte. I funciona!**

Projectai és una aplicació web de productivitat visual per donar forma als projectes sense haver de muntar una eina enorme ni perseguir informació entre pestanyes. Reuneix tasques, documents, fitxers, enllaços i historial en un mateix espai: transparent, una mica gelatinós i sorprenentment pràctic.

L’espai de treball comença buit de debò. No hi ha projectes de demostració ni tasques inventades: crea el que necessites i organitza-ho al teu ritme. Projectai està pensat per a ús personal al navegador; les dades es desen localment i no hi ha comptes ni sincronització amb un servidor.

## Què hi pots fer

### Organitzar projectes a la teva manera

- Crea projectes amb descripció, prioritat, data límit i color.
- Agrupa’ls en carpetes personalitzables i mou-los arrossegant-los.
- Filtra per carpeta o estat —actiu, en pausa o completat— i cerca per títol, descripció, tasques, fitxers i documents.
- Consulta el progrés calculat a partir de les tasques completades.

### Treballar dins de cada projecte

Cada projecte té un estudi propi amb dues maneres de veure la feina: un tauler clar i una vista en galàxia. Al tauler, les tasques es mouen entre **Per fer**, **En curs** i **Fet**. Es poden afegir, reanomenar, reordenar, completar o eliminar.

L’estudi també inclou:

- **Documents i notes:** edició en directe, desament automàtic i una vista prèvia bàsica de Markdown.
- **Fitxers visibles:** arrossega o selecciona arxius, consulta previsualitzacions compatibles i reordena’ls. Els fitxers petits es poden conservar dins les dades locals del projecte.
- **Enllaços i registre:** guarda adreces web i anota avenços.
- **Control de versions:** crea instantànies del projecte, posa’ls una etiqueta i restaura’n una d’anterior.
- **Temporitzador de focus:** un temporitzador de 25 minuts integrat a l’estudi.
- **Exportació:** descarrega cada projecte en format Markdown o JSON.

### Fusionar projectes

Selecciona dos projectes o més per crear-ne un de combinat. La fusió pot agrupar-ne les tasques, els fitxers, els documents, els enllaços i el registre, i permet decidir si vols conservar els projectes originals.

### Accions ràpides en llenguatge natural

**La Gelatina IA** interpreta ordres senzilles per afegir tasques, actualitzar l’estat o la prioritat, crear documents i desar versions. També ofereix accions directes per crear un projecte, generar tasques en blanc o ordenar el tauler.

Aquestes funcions s’executen amb un motor local basat en regles; no són una conversa amb un model d’IA ni necessiten una clau d’API en l’experiència actual. Les tasques generades sense instruccions explícites són caselles en blanc, no contingut inventat.

### Una aplicació que s’adapta al teu espai

- Tria entre diversos fons i quatre nivells de transparència.
- Instal·la Projectai com a PWA en navegadors compatibles.
- La interfície és en català i s’adapta a pantalles petites i grans.
- Hi ha petits detalls humorístics i easter eggs amagats, perquè planificar tampoc no ha de ser tan seriós.

## Començar

### Requisits

- Node.js compatible amb les versions actuals de Vite 8.
- npm.

### Instal·lar i executar en desenvolupament

```bash
git clone https://github.com/mehillana/projectai.git
cd projectai
npm install
npm run dev
```

Obre l’adreça que indiqui el servidor; per defecte és `http://localhost:3000`.

### Compilar i executar

```bash
npm run build
npm start
```

En producció, el servidor Express publica els fitxers compilats de `dist/`. Per comprovar els tipus TypeScript i compilar:

```bash
npm run lint
npm run build
```

No cal configurar cap variable d’entorn per executar localment les funcions descrites en aquest README. El fitxer `.env.example` documenta variables d’entorn de l’entorn d’AI Studio.

## Dades i privacitat

Projectai desa l’estat de l’espai de treball a `localStorage` del navegador, sota la clau `projectai_workspace_v2`. Les dades no se sincronitzen entre navegadors o dispositius i es poden perdre si esborres les dades del lloc o del navegador. Exporta els projectes que vulguis conservar.

Els fitxers grans poden no cabre al límit d’emmagatzematge del navegador: les previsualitzacions i les dades incrustades es limiten durant la importació, però la capacitat disponible depèn del navegador. L’exportació és per projecte; no és una còpia de seguretat de tot l’espai.

## Tecnologies

- **Interfície:** React 19 i TypeScript.
- **Desenvolupament i compilació:** Vite 8 amb els connectors de React i Tailwind CSS 4.
- **Servidor:** Express i `tsx` per servir Vite en desenvolupament i els recursos compilats en producció.
- **Interfície visual:** Tailwind CSS, Motion i Lucide React.
- **Emmagatzematge:** `localStorage` del navegador.
- **PWA:** Web App Manifest i Service Worker.

## Estructura del codi

```text
.
├── public/                 Manifest, icones i Service Worker de la PWA
├── src/
│   ├── assets/images/      Fons visuals
│   ├── components/         Landing, tauler, estudi i components d’interfície
│   ├── utils/              Estat, regles de negoci i motor de llenguatge natural
│   ├── App.tsx             Estat i flux principal de l’aplicació
│   ├── main.tsx            Punt d’entrada de React i registre del Service Worker
│   └── index.css           Estils globals
├── server.ts               Servidor Express i integració amb Vite
├── vite.config.ts          Configuració de Vite, React i Tailwind
└── package.json            Dependències i ordres npm
```

El punt d’entrada `src/main.tsx` munta `App` i registra el Service Worker. `src/App.tsx` coordina la navegació, els filtres i l’estat compartit; les operacions de dades i els models viuen a `src/utils/projectaiStore.ts`. Els components de `src/components/` presenten la landing, la llista de projectes i l’estudi. L’estat es desa al navegador quan canvia, mentre que `src/utils/gelatinNaturalEngine.ts` converteix les ordres senzilles en accions sobre aquest estat.

## Llicència

Projectai es distribueix sota la llicència MIT. Consulta [`LICENSE`](./LICENSE) per veure’n les condicions.
