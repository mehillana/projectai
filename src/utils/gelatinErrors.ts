export interface GelatinErrorSpec {
  code: number;
  title: string;
  headline: string;
  excuses: string[];
  actionHint: string;
  hidden?: boolean;
}

export const GELATIN_ERRORS: Record<number, GelatinErrorSpec> = {
  400: {
    code: 400,
    title: 'Petició deformada',
    headline: 'Això ens ha arribat tan aixafat que no ho sabem ni llegir.',
    excuses: [
      'Algú ha enviat una petició sense respectar les lleis de la física gelatinosa.',
      'El formulari ha relliscat abans d’entrar al motlle.',
    ],
    actionHint: 'Tornar a intentar',
  },
  401: {
    code: 401,
    title: 'Sense carnet del club de gelatina',
    headline: 'No sabem qui ets, però tens cara de voler organitzar coses.',
    excuses: [
      'El porter transparent demana la contrasenya secreta del dilluns.',
      'No portaves el distintiu brillant posat.',
    ],
    actionHint: 'Tornar a l’espai',
    hidden: true,
  },
  402: {
    code: 402,
    title: 'Pagament requerit en somriures',
    headline: 'La tarifa actual és de 0 €, però acceptem dos clics alegres.',
    excuses: [
      'La caixa registradora de vidre només accepta bon humor.',
      'Has intentat comprar productivitat sense deixar propina emocional.',
    ],
    actionHint: 'Tornar gratis',
    hidden: true,
  },
  403: {
    code: 403,
    title: 'Accés vetat pel porter de gelatina',
    headline: 'Aquí no hi pots entrar sense permís especial (o postres).',
    excuses: [
      'El guarda del vidre transparent diu que aquesta porta està tancada amb clau.',
      'Zonas exclusives per a gelatines certificades.',
    ],
    actionHint: 'Sortir d’aquí',
  },
  404: {
    code: 404,
    title: 'Pàgina liquada',
    headline: 'Ups. Aquí només hi queda un bassal de gelatina transparent.',
    excuses: [
      'Aquesta pàgina ha marxat a prendre un cafè amb el teu temps lliure.',
      'Algú ha arrossegat aquesta ruta fins a una carpeta que ja no existeix.',
      'Potser era una obra mestra... o potser s’ha fos pel camí.',
    ],
    actionHint: 'Tornar abans que s’endureixi',
  },
  406: {
    code: 406,
    title: 'Format massa sòlid',
    headline: 'Ens has demanat una cosa rígida dins una web completament gelatinosa.',
    excuses: [
      'Només acceptem idees flexibles i una mica elàstiques.',
      'Un full d’Excel ha intentat colar-se i l’hem rebutjat.',
    ],
    actionHint: 'Tornar al vidre',
    hidden: true,
  },
  408: {
    code: 408,
    title: 'Temps esgotat mirant el sostre',
    headline: 'Ens hem quedat hipnotitzats mirant com rebotava una gota.',
    excuses: [
      'El temps ha passat volant mentre decidies quin títol posar.',
      'La connexió s’ha entretingut fent turisme.',
    ],
    actionHint: 'Tornar-ho a provar',
  },
  409: {
    code: 409,
    title: 'Conflicte de gelatines',
    headline: 'Dues idees han xocat a l’òrbita i han fet «bloop».',
    excuses: [
      'Prova de fusionar els projectes abans que s’enfadin.',
      'Massa protagonistes dins la mateixa carpeta.',
    ],
    actionHint: 'Resoldre conflicte',
    hidden: true,
  },
  410: {
    code: 410,
    title: 'Evaporat per sempre',
    headline: 'Això abans existia, però ja s’ha convertit en vapor d’aigua.',
    excuses: [
      'Ni la màquina del temps v1.0 recorda què hi havia aquí.',
      'Ha fugit cap a una altra galàxia en blanc.',
    ],
    actionHint: 'Tornar a casa',
    hidden: true,
  },
  413: {
    code: 413,
    title: 'Massa pesant per surar',
    headline: 'Aquest fitxer pesa tant que enfonsa tota la gelatina.',
    excuses: [
      'Has intentat pujar la pel·lícula sencera de la teva vida.',
      'Redueix una mica el pes abans de posar-ho en òrbita.',
    ],
    actionHint: 'Tornar enrere',
    hidden: true,
  },
  418: {
    code: 418,
    title: 'Soc una tetera de gelatina',
    headline: 'Ens has demanat cafè, però som literalment gelatina transparent dins una tetera.',
    excuses: [
      'Protocol RFC 2324 aplicat amb zero serietat però màxim estil.',
      'No podem bullir aigua sense desfer el nostre propi disseny.',
      'Intentar fer espresso amb vidre líquid no acaba bé per a ningú.',
    ],
    actionHint: 'Tornar a l’espai',
  },
  420: {
    code: 420,
    title: 'Calma’t una mica',
    headline: 'Respira fondo. La gelatina necessita pausar entre rebot i rebot.',
    excuses: [
      'Has tocat tantes coses alhora que el CSS demana vacances.',
      'Nivell d’entusiasme per sobre del llindar legal.',
    ],
    actionHint: 'Respirar i tornar',
    hidden: true,
  },
  429: {
    code: 429,
    title: 'Sobredosi de clics i cafeïna',
    headline: 'Epa, frena! Has premut tants botons que la gelatina tremolava massa.',
    excuses: [
      'Massa productivitat junta en tan poc temps: el sistema necessita pausa.',
      'Els satèl·lits demanen 5 segons de silenci còsmic.',
    ],
    actionHint: 'Tornar més tard',
  },
  451: {
    code: 451,
    title: 'Censurat pel gat de l’oficina',
    headline: 'Un gat ha caminat per sobre el teclat i ha bloquejat aquesta pàgina.',
    excuses: [
      'Error 451 legalment aprovat pel comitè felí de Projectai.',
      'No li agradava la tipografia d’aquest document.',
    ],
    actionHint: 'Negociar amb el gat',
    hidden: true,
  },
  500: {
    code: 500,
    title: 'La gelatina s’ha escampat pel terra',
    headline: 'Alguna peça interna ha relliscat sense posar el senyal de terra mullat.',
    excuses: [
      'Un bit rebel ha decidit passar a estat líquid sense avisar.',
      'No ets tu, som nosaltres recollint trossets de vidre imaginari.',
    ],
    actionHint: 'Tornar a l’inici',
  },
  502: {
    code: 502,
    title: 'Passarel·la relliscosa',
    headline: 'Algú ha retornat una pàgina sencera quan només demanàvem un bloc net.',
    excuses: [
      'El túnel entre dues galàxies s’ha omplert de boira gelatinosa.',
      'Ens hem perdut entre miralls transparents.',
    ],
    actionHint: 'Tornar a intentar',
  },
  503: {
    code: 503,
    title: 'Migdiada d’emergència',
    headline: 'El sistema està recuperant l’elasticitat reglamentària.',
    excuses: [
      'Tothom està organitzant el seu caos a la mateixa hora.',
      'Tornem a estar operatius quan deixi de tremolar la taula.',
    ],
    actionHint: 'Tornar a l’espai',
  },
  507: {
    code: 507,
    title: 'Nevera de gelatina plena',
    headline: 'No hi cap ni un post-it transparent més dins aquest motlle.',
    excuses: [
      'Cal fer espai o fusionar dos projectes perquè càpiga tot.',
      'Sobrecàrrega de bones idees detectada.',
    ],
    actionHint: 'Fer lloc',
    hidden: true,
  },
  999: {
    code: 999,
    title: 'Anomalia còsmica impossible',
    headline: 'Enhorabona: has desbloquejat l’error que tècnicament no hauria d’existir.',
    excuses: [
      'Això passa quan prems massa llocs sospitosos d’una web humorística.',
      'Física quàntica del dilluns certificada.',
    ],
    actionHint: 'Tornar a la realitat',
    hidden: true,
  },
};

export const SHOWCASE_ERROR_CODES = [404, 418, 429, 500, 503] as const;
export const HIDDEN_ERROR_CODES = [401, 402, 406, 409, 410, 413, 420, 451, 507, 999] as const;

export function getGelatinErrorSpec(code: number): GelatinErrorSpec {
  return (
    GELATIN_ERRORS[code] ?? {
      code,
      title: 'Anomalia transparent no classificada',
      headline: `Ha aparegut un error ${code} sortit del no-res.`,
      excuses: [
        'Ni nosaltres sabíem que aquest número d’error podia passar avui.',
        'La física del vidre líquid té racons misteriosos.',
      ],
      actionHint: 'Tornar enrere',
    }
  );
}
