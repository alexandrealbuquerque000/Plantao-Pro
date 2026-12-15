export type LabDisplayMode = 'lean' | 'complete' | 'abnormal';
export type LabSeparator = ' | ' | ' / ' | ' ; ';

export interface LabParserOptions {
  mode: LabDisplayMode;
  showDifferential: boolean;
  separator: LabSeparator;
  overrideDate?: string;
}

export interface PdfTextItemInput {
  str: string;
  x: number;
  y: number;
  width?: number;
}

interface LabMarkerDef {
  key: string;
  abbr: string;
  category: 'hb' | 'ht' | 'index' | 'leuco_total' | 'plq' | 'renal' | 'hepato' | 'inflam' | 'coag' | 'cardio' | 'metab' | 'sero';
  patterns: RegExp[];
  unitPercent?: boolean;
  isTextValue?: boolean;
  leanIncluded: boolean;
  normalRange?: [number, number];
  /** Optional scale multiplier when lab reports in thousands (e.g. mil/mm³ or x10^3) */
  allowThousandsScale?: boolean;
  /** Unidade canônica exibida quando o laudo não informa a unidade. */
  unit?: string;
  /** Unidades alternativas aceitas -> fator para converter à unidade canônica (só p/ faixa). */
  altUnits?: Record<string, number>;
  /** Faixa de plausibilidade ampla: fora dela, sinaliza [CONFERIR] em vez de confiar. */
  plausibility?: [number, number];
}

interface DiffMarkerDef {
  key: string;
  abbr: string;
  patterns: RegExp[];
}

interface ParsedMarkerValue {
  key: string;
  abbr: string;
  category: LabMarkerDef['category'];
  formattedValue: string;
  numericValue: number | null;
  leanIncluded: boolean;
  abnormal: boolean;
}

interface ParsedDateSection {
  dateLabel: string; // DD/MM or --/--
  sortKey: number;
  markers: Map<string, ParsedMarkerValue>;
  diff: Map<string, string>; // abbr -> e.g. "6%"
  gaso: {
    type: 'GASO ART' | 'GASO VEN' | 'GASO';
    values: Array<{ abbr: string; value: string; abnormal: boolean }>;
  } | null;
  eas: Array<{ abbr: string; value: string; abnormal: boolean }>;
}

const LAB_MARKERS: LabMarkerDef[] = [
  // Hemograma
  {
    key: 'hb',
    abbr: 'HB',
    category: 'hb',
    patterns: [/\bhemoglobina(?!\s+(?:glicada|corpuscular))(?:\s+total)?\b/i, /\bhb\b/i],
    leanIncluded: true,
    normalRange: [12.0, 17.5],
  },
  {
    key: 'ht',
    abbr: 'HT',
    category: 'ht',
    patterns: [/\bhemat[oó]crito\b/i, /\bhtc?\b/i],
    unitPercent: true,
    leanIncluded: true,
    normalRange: [36.0, 52.0],
  },
  {
    key: 'vcm',
    abbr: 'VCM',
    category: 'index',
    patterns: [/\bv\.?c\.?m\.?\b/i, /\bvolume\s+corpuscular\s+m[eé]dio\b/i],
    leanIncluded: false,
    normalRange: [80.0, 100.0],
  },
  {
    key: 'hcm',
    abbr: 'HCM',
    category: 'index',
    patterns: [/\bh\.?c\.?m\.?\b/i, /\bhemoglobina\s+corpuscular\s+m[eé]dia\b/i],
    leanIncluded: false,
    normalRange: [27.0, 33.0],
  },
  {
    key: 'chcm',
    abbr: 'CHCM',
    category: 'index',
    patterns: [/\bc\.?h\.?c\.?m\.?\b/i],
    leanIncluded: false,
    normalRange: [31.5, 36.0],
  },
  {
    key: 'rdw',
    abbr: 'RDW',
    category: 'index',
    patterns: [/\br\.?d\.?w\.?(?:\s*-\s*cv)?\b/i, /\bamp(?:litude)?\s+de\s+dist(?:ribui[çc][aã]o)?\s+eritroc/i],
    unitPercent: true,
    leanIncluded: false,
    normalRange: [11.0, 14.5],
  },
  {
    key: 'leuco',
    abbr: 'LEUCO',
    category: 'leuco_total',
    patterns: [
      /\bleuc[oó]citos(?:\s+totais|\s+globais)?\b/i,
      /\bcontagem\s+de\s+leuc[oó]citos\b/i,
      /\bglobais?\s+brancos\b/i,
      /\bwbc\b/i,
    ],
    leanIncluded: true,
    normalRange: [4000, 11000],
    allowThousandsScale: true,
  },
  {
    key: 'plq',
    abbr: 'PLQ',
    category: 'plq',
    patterns: [/\bplaquetas(?:\s+totais)?\b/i, /\bcontagem\s+de\s+plaquetas\b/i, /\bplt\b/i],
    leanIncluded: true,
    normalRange: [150000, 450000],
    allowThousandsScale: true,
  },

  // Renal & Eletrólitos
  {
    key: 'cr',
    abbr: 'CR',
    category: 'renal',
    patterns: [/\bcreatinina(?:\s+s[eé]rica)?\b/i],
    leanIncluded: true,
    normalRange: [0.5, 1.2],
  },
  {
    key: 'ur',
    abbr: 'UR',
    category: 'renal',
    patterns: [/\bur[eé]ia(?:\s+s[eé]rica)?\b/i],
    leanIncluded: true,
    normalRange: [10, 45],
  },
  {
    key: 'na',
    abbr: 'NA',
    category: 'renal',
    patterns: [/\bs[oó]dio(?:\s+s[eé]rico)?\b/i, /\bna\+?\b/i],
    leanIncluded: true,
    normalRange: [135, 145],
  },
  {
    key: 'k',
    abbr: 'K',
    category: 'renal',
    patterns: [/\bpot[aá]ssio(?:\s+s[eé]rico)?\b/i, /\bk\+?\b/i],
    leanIncluded: true,
    normalRange: [3.5, 5.1],
  },
  {
    key: 'cai',
    abbr: 'CAI',
    category: 'renal',
    patterns: [/\bc[aá]lcio\s+i[oô]nico\b/i, /\bca\+\+\b/i],
    leanIncluded: true,
    normalRange: [1.12, 1.32],
  },
  {
    key: 'ca',
    abbr: 'CA',
    category: 'renal',
    patterns: [/\bc[aá]lcio(?!\s+i[oô]nico)(?:\s+total|\s+s[eé]rico)?\b/i],
    leanIncluded: true,
    normalRange: [8.5, 10.5],
  },
  {
    key: 'mg',
    abbr: 'MG',
    category: 'renal',
    patterns: [/\bmagn[eé]sio(?:\s+s[eé]rico)?\b/i],
    leanIncluded: true,
    normalRange: [1.6, 2.6],
  },
  {
    key: 'p',
    abbr: 'P',
    category: 'renal',
    patterns: [/\bf[oó]sforo(?:\s+s[eé]rico|\s+inorg[aâ]nico)?\b/i],
    leanIncluded: true,
    normalRange: [2.5, 4.5],
  },
  {
    key: 'cl',
    abbr: 'CL',
    category: 'renal',
    patterns: [/\bcloro(?:\s+s[eé]rico)?\b/i, /\bcloreto\b/i],
    leanIncluded: true,
    normalRange: [98, 107],
  },

  // Hepatograma & Pâncreas
  {
    key: 'tgo',
    abbr: 'TGO',
    category: 'hepato',
    patterns: [/\btgo\b/i, /\bast\b/i, /\baspartato\s+aminotransferase\b/i, /\btransaminase\s+oxalac[eé]tica\b/i],
    leanIncluded: true,
    normalRange: [0, 40],
  },
  {
    key: 'tgp',
    abbr: 'TGP',
    category: 'hepato',
    patterns: [/\btgp\b/i, /\balt\b/i, /\balanina\s+aminotransferase\b/i, /\btransaminase\s+pir[uú]vica\b/i],
    leanIncluded: true,
    normalRange: [0, 41],
  },
  {
    key: 'bt',
    abbr: 'BT',
    category: 'hepato',
    patterns: [/\bbilirrubina\s+total\b/i, /\bbt\b/i],
    leanIncluded: true,
    normalRange: [0.2, 1.2],
  },
  {
    key: 'bd',
    abbr: 'BD',
    category: 'hepato',
    patterns: [/\bbilirrubina\s+direta\b/i, /\bbd\b/i],
    leanIncluded: true,
    normalRange: [0, 0.3],
  },
  {
    key: 'bi',
    abbr: 'BI',
    category: 'hepato',
    patterns: [/\bbilirrubina\s+indireta\b/i, /\bbi\b/i],
    leanIncluded: true,
    normalRange: [0, 0.9],
  },
  {
    key: 'fa',
    abbr: 'FA',
    category: 'hepato',
    patterns: [/\bfosfatase\s+alcalina\b/i],
    leanIncluded: true,
    normalRange: [35, 130],
  },
  {
    key: 'ggt',
    abbr: 'GGT',
    category: 'hepato',
    patterns: [/\bgama\s*-?\s*gt\b/i, /\bgama\s+glutamil\s+transferase\b/i, /\bggt\b/i],
    leanIncluded: true,
    normalRange: [0, 60],
  },
  {
    key: 'alb',
    abbr: 'ALB',
    category: 'hepato',
    patterns: [/\balbumina(?:\s+s[eé]rica)?\b/i],
    leanIncluded: true,
    normalRange: [3.5, 5.2],
  },
  {
    key: 'pt',
    abbr: 'PT',
    category: 'hepato',
    patterns: [/\bprote[ií]nas?\s+totais\b/i],
    leanIncluded: false,
    normalRange: [6.0, 8.3],
  },
  {
    key: 'amil',
    abbr: 'AMIL',
    category: 'hepato',
    patterns: [/\bamilase(?:\s+s[eé]rica)?\b/i],
    leanIncluded: true,
    normalRange: [28, 100],
  },
  {
    key: 'lip',
    abbr: 'LIP',
    category: 'hepato',
    patterns: [/\blipase(?:\s+s[eé]rica)?\b/i],
    leanIncluded: true,
    normalRange: [0, 67],
  },
  {
    key: 'ldh',
    abbr: 'LDH',
    category: 'hepato',
    patterns: [/\bldh\b/i, /\bdhl\b/i, /\bdesidrogenase\s+l[aá]tica\b/i, /\blactato\s+desidrogenase\b/i],
    leanIncluded: true,
    normalRange: [120, 246],
  },

  // Inflamatórios, Coagulação & Cardíacos
  {
    key: 'pcr',
    abbr: 'PCR',
    category: 'inflam',
    patterns: [/\bprote[ií]na\s+c\s+reativa\b/i, /\bpcr(?:\s+ultra\s*sens[ií]vel)?\b/i],
    leanIncluded: true,
    normalRange: [0, 5.0],
  },
  {
    key: 'vhs',
    abbr: 'VHS',
    category: 'inflam',
    patterns: [/\bvhs\b/i, /\bvelocidade\s+de\s+hemossedimenta[çc][aã]o\b/i],
    leanIncluded: true,
    normalRange: [0, 20],
  },
  {
    key: 'procal',
    abbr: 'PROCAL',
    category: 'inflam',
    patterns: [/\bprocalcitonina\b/i],
    leanIncluded: true,
    normalRange: [0, 0.5],
  },
  {
    key: 'ferrit',
    abbr: 'FERRIT',
    category: 'inflam',
    patterns: [/\bferritina(?:\s+s[eé]rica)?\b/i],
    leanIncluded: true,
    normalRange: [15, 300],
  },
  {
    key: 'ddim',
    abbr: 'D-DIM',
    category: 'coag',
    patterns: [/\bd[ií]meros?\s*-?\s*d\b/i, /\bd\s*-?\s*d[ií]mero\b/i],
    leanIncluded: true,
    normalRange: [0, 500],
  },
  {
    key: 'inr',
    abbr: 'INR',
    category: 'coag',
    patterns: [/\binr\b/i, /\brni\b/i],
    leanIncluded: true,
    normalRange: [0.8, 1.2],
  },
  {
    key: 'tp',
    abbr: 'TP',
    category: 'coag',
    patterns: [/\batividade\s+de\s+protrombina\b/i, /\btempo\s+de\s+protrombina\b/i, /\btap\b/i],
    leanIncluded: true,
    normalRange: [70, 120],
  },
  {
    key: 'ttpa',
    abbr: 'TTPA',
    category: 'coag',
    patterns: [/\bttpa\b/i, /\bkttp\b/i, /\btempo\s+de\s+tromboplastina\s+parcial(?:\s+ativada)?\b/i],
    leanIncluded: true,
    normalRange: [0.8, 1.25],
  },
  {
    key: 'trop',
    abbr: 'TROP',
    category: 'cardio',
    patterns: [/\btroponina(?:\s+[it]|(?:\s+ultra\s*sens[ií]vel))?\b/i],
    leanIncluded: true,
    normalRange: [0, 14],
  },
  {
    key: 'ckmb',
    abbr: 'CKMB',
    category: 'cardio',
    patterns: [/\bck\s*-?\s*mb\b/i, /\bcreatinofosfoquinase\s+mb\b/i],
    leanIncluded: true,
    normalRange: [0, 25],
  },
  {
    key: 'ck',
    abbr: 'CK',
    category: 'cardio',
    patterns: [/\bcreatinofosfoquinase(?:\s+total)?\b/i, /\bcpk\b/i, /\bck\s+total\b/i],
    leanIncluded: true,
    normalRange: [25, 200],
  },
  {
    key: 'ntprobnp',
    abbr: 'NT-PROBNP',
    category: 'cardio',
    patterns: [/\bnt\s*-?\s*pro\s*-?\s*bnp\b/i],
    leanIncluded: true,
    normalRange: [0, 300],
  },
  {
    key: 'bnp',
    abbr: 'BNP',
    category: 'cardio',
    patterns: [/\bbnp\b/i, /\bpept[ií]deo\s+natriur[eé]tico\b/i],
    leanIncluded: true,
    normalRange: [0, 100],
  },
  {
    key: 'lact',
    abbr: 'LACT',
    category: 'cardio',
    patterns: [/\blactato(?:\s+arterial|\s+venoso|\s+s[eé]rico)?\b/i, /\b[aá]cido\s+l[aá]tico\b/i],
    leanIncluded: true,
    normalRange: [0.5, 2.0],
  },

  // Metabólico & Hormonal
  {
    key: 'glic',
    abbr: 'GLIC',
    category: 'metab',
    patterns: [/\bglicemia(?:\s+de\s+jejum|\s+capilar|\s+plasm[aá]tica)?\b/i, /\bglicose\b/i],
    leanIncluded: true,
    normalRange: [70, 99],
  },
  {
    key: 'hba1c',
    abbr: 'HBA1C',
    category: 'metab',
    patterns: [/\bhemoglobina\s+glicada\b/i, /\bhba1c\b/i, /\ba1c\b/i],
    unitPercent: true,
    leanIncluded: true,
    normalRange: [4.0, 5.7],
  },
  {
    key: 'tsh',
    abbr: 'TSH',
    category: 'metab',
    patterns: [/\btsh\b/i, /\bhorm[oô]nio\s+tireoestimulante\b/i],
    leanIncluded: true,
    normalRange: [0.4, 4.5],
  },
  {
    key: 't4l',
    abbr: 'T4L',
    category: 'metab',
    patterns: [/\bt4\s+livre\b/i, /\bt4l\b/i],
    leanIncluded: true,
    normalRange: [0.7, 1.8],
  },
  {
    key: 'acurico',
    abbr: 'AC URICO',
    category: 'metab',
    patterns: [/\b[aá]cido\s+[uú]rico\b/i],
    leanIncluded: false,
    normalRange: [2.5, 7.0],
  },
  {
    key: 'coltot',
    abbr: 'COL TOT',
    category: 'metab',
    patterns: [/\bcolesterol\s+total\b/i],
    leanIncluded: false,
    normalRange: [0, 190],
  },
  {
    key: 'hdl',
    abbr: 'HDL',
    category: 'metab',
    patterns: [/\b(?:colesterol\s+)?hdl\b/i],
    leanIncluded: false,
    normalRange: [40, 200],
  },
  {
    key: 'ldl',
    abbr: 'LDL',
    category: 'metab',
    patterns: [/\b(?:colesterol\s+)?ldl\b/i],
    leanIncluded: false,
    normalRange: [0, 130],
  },
  {
    key: 'trig',
    abbr: 'TRIG',
    category: 'metab',
    patterns: [/\btriglic[eé]rides\b/i, /\btriglicer[ií]deos\b/i],
    leanIncluded: false,
    normalRange: [0, 150],
  },


  // Hematologia adicional, ferro, vitaminas, hormônios e urina quantitativa
  { key: 'erit', abbr: 'ERIT', category: 'index', patterns: [/\beritr[oó]citos\b/i, /\bhem[aá]cias\b/i, /\brbc\b/i], leanIncluded: false, normalRange: [4.0, 5.9] },
  { key: 'vpm', abbr: 'VPM', category: 'index', patterns: [/\bvpm\b/i, /\bmpv\b/i, /\bvolume\s+plaquet[aá]rio\s+m[eé]dio\b/i], leanIncluded: false, normalRange: [7.0, 12.0] },
  { key: 'retic', abbr: 'RETIC', category: 'index', patterns: [/\breticul[oó]citos\b/i], unitPercent: true, leanIncluded: false, normalRange: [0.5, 2.5] },
  { key: 'fibrin', abbr: 'FIBRIN', category: 'coag', patterns: [/\bfibrinog[eê]nio\b/i], leanIncluded: true, normalRange: [200, 400] },
  { key: 'bicarbonato', abbr: 'BICARB', category: 'renal', patterns: [/\bbicarbonato(?:\s+s[eé]rico|\s+venoso)?\b/i], leanIncluded: true, normalRange: [22, 29] },
  { key: 'ferro', abbr: 'FERRO', category: 'inflam', patterns: [/\bferro\s+s[eé]rico\b/i, /\bdosagem\s+de\s+ferro\b/i], leanIncluded: false, normalRange: [50, 170] },
  { key: 'ctlf', abbr: 'CTLF', category: 'inflam', patterns: [/\bctlf\b/i, /\btibc\b/i, /\bcapacidade\s+total\s+de\s+liga[çc][aã]o\s+do\s+ferro\b/i], leanIncluded: false, normalRange: [250, 450] },
  { key: 'ist', abbr: 'IST', category: 'inflam', patterns: [/\bist\b/i, /\bsatura[çc][aã]o\s+(?:da\s+)?transferrina\b/i, /\b[ií]ndice\s+de\s+satura[çc][aã]o\b/i], unitPercent: true, leanIncluded: false, normalRange: [20, 50] },
  { key: 'vitd', abbr: 'VIT D', category: 'metab', patterns: [/\bvitamina\s*d(?:\s*25\s*-?\s*oh)?\b/i, /\b25\s*-?\s*oh\s*-?\s*vitamina\s*d\b/i, /\b25\s*-?\s*hidroxivitamina\s*d\b/i], leanIncluded: false, normalRange: [20, 100] },
  { key: 'b12', abbr: 'B12', category: 'metab', patterns: [/\bvitamina\s*b\s*12\b/i, /\bb12\b/i, /\bcianocobalamina\b/i], leanIncluded: false, normalRange: [200, 900] },
  { key: 'folato', abbr: 'FOLATO', category: 'metab', patterns: [/\b[aá]cido\s+f[oó]lico\b/i, /\bfolato(?:\s+s[eé]rico)?\b/i], leanIncluded: false, normalRange: [3, 20] },
  { key: 'cortisol', abbr: 'CORTISOL', category: 'metab', patterns: [/\bcortisol(?:\s+s[eé]rico|\s+basal)?\b/i], leanIncluded: false, normalRange: [5, 25] },
  { key: 'psa', abbr: 'PSA', category: 'metab', patterns: [/\bpsa(?:\s+total)?\b/i, /\bant[ií]geno\s+prost[aá]tico\b/i], leanIncluded: false, normalRange: [0, 4.0] },
  { key: 't3l', abbr: 'T3L', category: 'metab', patterns: [/\bt3\s+livre\b/i, /\bt3l\b/i], leanIncluded: false, normalRange: [2.0, 4.4] },
  { key: 'glob', abbr: 'GLOB', category: 'hepato', patterns: [/\bglobulinas?\b/i], leanIncluded: false, normalRange: [2.0, 3.5] },
  { key: 'vldl', abbr: 'VLDL', category: 'metab', patterns: [/\b(?:colesterol\s+)?vldl\b/i], leanIncluded: false, normalRange: [0, 40] },
  { key: 'prot24h', abbr: 'PROT 24H', category: 'renal', patterns: [/\bprotein[uú]ria\s*(?:de\s*)?24\s*h(?:oras)?\b/i, /\bprote[ií]nas?\s+(?:urin[aá]rias?\s+)?(?:de\s+)?24\s*h(?:oras)?\b/i], leanIncluded: true, normalRange: [0, 300] },
  { key: 'rpc', abbr: 'REL PROT/CREAT', category: 'renal', patterns: [/\brela[çc][aã]o\s+prote[ií]na\s*[/\-]\s*creatinina\b/i, /\bprote[ií]na\s*[/\-]\s*creatinina\s+urin[aá]ria\b/i], leanIncluded: true, normalRange: [0, 0.3] },

  // Microbiologia & Sorologias
  {
    key: 'uroc',
    abbr: 'UROC',
    category: 'sero',
    patterns: [/\burocultura\b/i, /\bcultura\s+de\s+urina\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'hemoc',
    abbr: 'HEMOC',
    category: 'sero',
    patterns: [/\bhemocultura\b/i, /\bcultura\s+de\s+sangue\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'bhcg',
    abbr: 'BHCG',
    category: 'sero',
    patterns: [/\bbeta\s*-?\s*hcg\b/i, /\bbhcg\b/i, /\bgonadotrofina\s+cori[oô]nica\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'vdrl',
    abbr: 'VDRL',
    category: 'sero',
    patterns: [/\bvdrl\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'hiv',
    abbr: 'HIV',
    category: 'sero',
    patterns: [/\bhiv(?:\s*1\s*[e\/]\s*2|\s+ant[ií]geno\/anticorpo)?\b/i, /\banti\s*-?\s*hiv\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'hbsag',
    abbr: 'HBSAG',
    category: 'sero',
    patterns: [/\bhbsag\b/i, /\bant[ií]geno\s+aust[r]?[aá]lia\b/i, /\bhepatite\s+b\s*-?\s*hbsag\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'antihcv',
    abbr: 'ANTI-HCV',
    category: 'sero',
    patterns: [/\banti\s*-?\s*hcv\b/i, /\bhepatite\s+c\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'toxoigg',
    abbr: 'TOXO IGG',
    category: 'sero',
    patterns: [/\btoxoplasmose\s+igg\b/i, /\btoxo\s+igg\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'toxoigm',
    abbr: 'TOXO IGM',
    category: 'sero',
    patterns: [/\btoxoplasmose\s+igm\b/i, /\btoxo\s+igm\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'cmvigg',
    abbr: 'CMV IGG',
    category: 'sero',
    patterns: [/\bcitomegalov[ií]rus\s+igg\b/i, /\bcmv\s+igg\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'cmvigm',
    abbr: 'CMV IGM',
    category: 'sero',
    patterns: [/\bcitomegalov[ií]rus\s+igm\b/i, /\bcmv\s+igm\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'rubigg',
    abbr: 'RUBEOLA IGG',
    category: 'sero',
    patterns: [/\brub[eé]ola\s+igg\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  {
    key: 'rubigm',
    abbr: 'RUBEOLA IGM',
    category: 'sero',
    patterns: [/\brub[eé]ola\s+igm\b/i],
    isTextValue: true,
    leanIncluded: true,
  },
  { key: 'antihbs', abbr: 'ANTI-HBS', category: 'sero', patterns: [/\banti\s*-?\s*hbs\b/i], isTextValue: true, leanIncluded: true },
  { key: 'antihbc', abbr: 'ANTI-HBC', category: 'sero', patterns: [/\banti\s*-?\s*hbc(?:\s+total|\s+igm)?\b/i], isTextValue: true, leanIncluded: true },
  { key: 'sifilis', abbr: 'SIFILIS', category: 'sero', patterns: [/\bs[ií]filis(?:\s+teste\s+trepon[eê]mico)?\b/i, /\bteste\s+trepon[eê]mico\b/i, /\bfta\s*-?\s*abs\b/i], isTextValue: true, leanIncluded: true },
  { key: 'tipagem', abbr: 'TIPAGEM', category: 'sero', patterns: [/\btipagem\s+sangu[ií]nea\b/i, /\bgrupo\s+sangu[ií]neo\b/i, /\bfator\s+rh\b/i], isTextValue: true, leanIncluded: true },
  { key: 'coombs', abbr: 'COOMBS IND', category: 'sero', patterns: [/\bcoombs\s+indireto\b/i, /\bteste\s+de\s+coombs\s+indireto\b/i], isTextValue: true, leanIncluded: true },
  { key: 'dengue', abbr: 'DENGUE NS1', category: 'sero', patterns: [/\bdengue\s*(?:ns1|ant[ií]geno)?\b/i], isTextValue: true, leanIncluded: true },
  { key: 'gbs', abbr: 'GBS', category: 'sero', patterns: [/\b(?:cultura\s+(?:para\s+)?)?estreptococo\s+(?:do\s+)?grupo\s+b\b/i, /\bstreptococcus\s+agalactiae\b/i, /\bgbs\b/i], isTextValue: true, leanIncluded: true },
];

// Differential leukocyte order enforced in output
const DIFF_ORDER: DiffMarkerDef[] = [
  { key: 'mielo', abbr: 'MIELO', patterns: [/\bmiel[oó]citos\b/i] },
  { key: 'metamielo', abbr: 'METAMIELO', patterns: [/\bmetamiel[oó]citos\b/i] },
  { key: 'bast', abbr: 'BAST', patterns: [/\bbastonetes\b/i, /\bbast[oõ]es\b/i] },
  { key: 'seg', abbr: 'SEG', patterns: [/\b(?:neutr[oó]filos\s+)?segmentados\b/i, /\bneutr[oó]filos(?:\s+totais)?\b/i] },
  { key: 'linf', abbr: 'LINF', patterns: [/\blinf[oó]citos(?!\s+at[ií]picos)(?:\s+t[ií]picos)?\b/i] },
  { key: 'atip', abbr: 'LINF ATIP', patterns: [/\blinf[oó]citos\s+at[ií]picos\b/i] },
  { key: 'mon', abbr: 'MON', patterns: [/\bmon[oó]citos\b/i] },
  { key: 'eos', abbr: 'EOS', patterns: [/\beosin[oó]filos\b/i] },
  { key: 'baso', abbr: 'BASO', patterns: [/\bbas[oó]filos\b/i] },
];


/**
 * Unidades por analito (v1.4.0): a unidade informada no laudo é preservada;
 * sem unidade no laudo, entra a canônica brasileira. Unidades alternativas
 * conhecidas são convertidas SÓ para julgar a faixa de referência — o valor
 * exibido nunca é recalculado, para não inventar número que o laboratório
 * não emitiu. Unidade fora da lista gera [CONFERIR], nunca chute.
 */
const MARKER_UNITS: Record<
  string,
  { unit?: string; altUnits?: Record<string, number>; plausibility?: [number, number] }
> = {
  hb: { unit: 'G/DL', altUnits: { 'G/L': 0.1 }, plausibility: [2, 25] },
  ht: { unit: '%', altUnits: { 'L/L': 100 }, plausibility: [5, 75] },
  erit: { unit: 'MILHOES/MM3', altUnits: { 'X10^6/UL': 1, 'X10^12/L': 1, '/MM3': 1 }, plausibility: [1, 9] },
  vcm: { unit: 'FL', plausibility: [40, 160] },
  hcm: { unit: 'PG', plausibility: [10, 60] },
  chcm: { unit: 'G/DL', altUnits: { 'G/L': 0.1 }, plausibility: [20, 45] },
  rdw: { unit: '%', plausibility: [5, 35] },
  vpm: { unit: 'FL', plausibility: [3, 25] },
  retic: { unit: '%', plausibility: [0, 30] },
  leuco: { unit: '/MM3', altUnits: { '/UL': 1, '/L': 0.000001 }, plausibility: [50, 500000] },
  plq: { unit: '/MM3', altUnits: { '/UL': 1, '/L': 0.000001 }, plausibility: [1000, 2000000] },
  cr: { unit: 'MG/DL', altUnits: { 'UMOL/L': 1 / 88.4, 'MMOL/L': 11.31 }, plausibility: [0.1, 25] },
  ur: { unit: 'MG/DL', altUnits: { 'MMOL/L': 6.006, 'MG/L': 0.1 }, plausibility: [2, 400] },
  na: { unit: 'MEQ/L', altUnits: { 'MMOL/L': 1 }, plausibility: [90, 190] },
  k: { unit: 'MEQ/L', altUnits: { 'MMOL/L': 1 }, plausibility: [1.5, 10] },
  cai: { unit: 'MMOL/L', altUnits: { 'MG/DL': 0.25, 'MEQ/L': 0.5 }, plausibility: [0.4, 2.5] },
  ca: { unit: 'MG/DL', altUnits: { 'MMOL/L': 4.008, 'MEQ/L': 2.004 }, plausibility: [4, 18] },
  mg: { unit: 'MG/DL', altUnits: { 'MMOL/L': 2.43, 'MEQ/L': 1.215 }, plausibility: [0.3, 10] },
  p: { unit: 'MG/DL', altUnits: { 'MMOL/L': 3.097 }, plausibility: [0.5, 15] },
  cl: { unit: 'MEQ/L', altUnits: { 'MMOL/L': 1 }, plausibility: [60, 160] },
  bicarbonato: { unit: 'MEQ/L', altUnits: { 'MMOL/L': 1 }, plausibility: [2, 60] },
  tgo: { unit: 'U/L', altUnits: { 'UI/L': 1 }, plausibility: [1, 20000] },
  tgp: { unit: 'U/L', altUnits: { 'UI/L': 1 }, plausibility: [1, 20000] },
  bt: { unit: 'MG/DL', altUnits: { 'UMOL/L': 0.0585 }, plausibility: [0, 60] },
  bd: { unit: 'MG/DL', altUnits: { 'UMOL/L': 0.0585 }, plausibility: [0, 60] },
  bi: { unit: 'MG/DL', altUnits: { 'UMOL/L': 0.0585 }, plausibility: [0, 60] },
  fa: { unit: 'U/L', altUnits: { 'UI/L': 1 }, plausibility: [5, 5000] },
  ggt: { unit: 'U/L', altUnits: { 'UI/L': 1 }, plausibility: [1, 5000] },
  alb: { unit: 'G/DL', altUnits: { 'G/L': 0.1 }, plausibility: [0.5, 8] },
  pt: { unit: 'G/DL', altUnits: { 'G/L': 0.1 }, plausibility: [2, 12] },
  glob: { unit: 'G/DL', altUnits: { 'G/L': 0.1 }, plausibility: [0.5, 8] },
  amil: { unit: 'U/L', altUnits: { 'UI/L': 1 }, plausibility: [1, 10000] },
  lip: { unit: 'U/L', altUnits: { 'UI/L': 1 }, plausibility: [1, 10000] },
  ldh: { unit: 'U/L', altUnits: { 'UI/L': 1 }, plausibility: [20, 20000] },
  pcr: { unit: 'MG/L', altUnits: { 'MG/DL': 10 }, plausibility: [0, 1000] },
  vhs: { unit: 'MM/H', altUnits: { MM: 1 }, plausibility: [0, 200] },
  procal: { unit: 'NG/ML', altUnits: { 'UG/L': 1 }, plausibility: [0, 1000] },
  ferrit: { unit: 'NG/ML', altUnits: { 'UG/L': 1 }, plausibility: [0, 100000] },
  ferro: { unit: 'UG/DL', altUnits: { 'UMOL/L': 5.59 }, plausibility: [2, 500] },
  ctlf: { unit: 'UG/DL', altUnits: { 'UMOL/L': 5.59 }, plausibility: [50, 1000] },
  ist: { unit: '%', plausibility: [0, 100] },
  ddim: { unit: 'NG/ML', altUnits: { 'UG/ML': 1000, 'MG/L': 1000, 'NG/L': 0.001, 'UG/L': 1 }, plausibility: [0, 200000] },
  inr: { plausibility: [0.5, 15] },
  tp: { unit: '%', plausibility: [1, 200] },
  ttpa: { plausibility: [0.3, 300] },
  fibrin: { unit: 'MG/DL', altUnits: { 'G/L': 100 }, plausibility: [20, 2000] },
  trop: { unit: 'NG/L', altUnits: { 'NG/ML': 1000, 'PG/ML': 1, 'UG/L': 1000 }, plausibility: [0, 1000000] },
  ckmb: { unit: 'U/L', altUnits: { 'UI/L': 1, 'NG/ML': 1 }, plausibility: [0, 2000] },
  ck: { unit: 'U/L', altUnits: { 'UI/L': 1 }, plausibility: [5, 200000] },
  ntprobnp: { unit: 'PG/ML', altUnits: { 'NG/L': 1 }, plausibility: [0, 500000] },
  bnp: { unit: 'PG/ML', altUnits: { 'NG/L': 1 }, plausibility: [0, 100000] },
  lact: { unit: 'MMOL/L', altUnits: { 'MG/DL': 0.111 }, plausibility: [0.1, 40] },
  glic: { unit: 'MG/DL', altUnits: { 'MMOL/L': 18.016 }, plausibility: [10, 2000] },
  hba1c: { unit: '%', plausibility: [2, 25] },
  tsh: { unit: 'MUI/L', altUnits: { 'UUI/ML': 1, 'UIU/ML': 1 }, plausibility: [0, 500] },
  t4l: { unit: 'NG/DL', altUnits: { 'PMOL/L': 0.0777 }, plausibility: [0.1, 15] },
  t3l: { unit: 'PG/ML', altUnits: { 'PMOL/L': 0.651 }, plausibility: [0.2, 30] },
  acurico: { unit: 'MG/DL', altUnits: { 'UMOL/L': 0.0168 }, plausibility: [0.5, 25] },
  coltot: { unit: 'MG/DL', altUnits: { 'MMOL/L': 38.67 }, plausibility: [40, 1500] },
  hdl: { unit: 'MG/DL', altUnits: { 'MMOL/L': 38.67 }, plausibility: [5, 300] },
  ldl: { unit: 'MG/DL', altUnits: { 'MMOL/L': 38.67 }, plausibility: [5, 1000] },
  vldl: { unit: 'MG/DL', altUnits: { 'MMOL/L': 38.67 }, plausibility: [2, 500] },
  trig: { unit: 'MG/DL', altUnits: { 'MMOL/L': 88.57 }, plausibility: [10, 10000] },
  vitd: { unit: 'NG/ML', altUnits: { 'NMOL/L': 0.4 }, plausibility: [2, 300] },
  b12: { unit: 'PG/ML', altUnits: { 'NG/L': 1, 'PMOL/L': 1.355 }, plausibility: [20, 10000] },
  folato: { unit: 'NG/ML', altUnits: { 'NMOL/L': 0.441 }, plausibility: [0.5, 100] },
  cortisol: { unit: 'UG/DL', altUnits: { 'NMOL/L': 0.0362 }, plausibility: [0.2, 200] },
  psa: { unit: 'NG/ML', plausibility: [0, 10000] },
  prot24h: { unit: 'MG/24H', altUnits: { 'G/24H': 1000, 'MG/DIA': 1 }, plausibility: [0, 30000] },
  rpc: { plausibility: [0, 30] },
};
for (const def of LAB_MARKERS) {
  const info = MARKER_UNITS[def.key];
  if (info) {
    def.unit = info.unit;
    def.altUnits = info.altUnits;
    def.plausibility = info.plausibility;
  }
}

/** Normaliza unidade para exibição/comparação: maiúsculas, sem espaços, ASCII. */
function normalizeUnit(raw: string): string {
  return raw
    .trim()
    .replace(/[µμΜ]/g, 'U')
    .toUpperCase()
    .replace(/³/g, '3')
    .replace(/²/g, '2')
    .replace(/\s+/g, '')
    .replace('MILHÕES', 'MILHOES')
    .replace('MILHOES', 'MILHOES');
}

const UNIT_TOKEN_RE =
  /^(milh[oõ]es\s*\/\s*mm[³3]|mil\s*\/\s*mm[³3]|x\s*10\s*\^?\s*[³3]\s*\/\s*[µu]l|x\s*10\s*\^?\s*[⁶6]\s*\/\s*[µu]l|x\s*10\s*\^?\s*12\s*\/\s*l|g\s*\/\s*dl|g\s*\/\s*l|mg\s*\/\s*dl|mg\s*\/\s*l|mg\s*\/\s*24\s*h|mg\s*\/\s*dia|g\s*\/\s*24\s*h|[µu]g\s*\/\s*dl|[µu]g\s*\/\s*l|[µu]g\s*\/\s*ml|ng\s*\/\s*ml|ng\s*\/\s*l|ng\s*\/\s*dl|pg\s*\/\s*ml|mmol\s*\/\s*l|[µu]mol\s*\/\s*l|nmol\s*\/\s*l|pmol\s*\/\s*l|meq\s*\/\s*l|ui\s*\/\s*l|u\s*\/\s*l|mui\s*\/\s*l|[µu]ui\s*\/\s*ml|mm\s*\/\s*h|mmhg|fl|pg|%|\/\s*mm[³3]|\/\s*[µu]l|\/\s*l|l\s*\/\s*l|seg(?:undos?)?|s(?![a-zà-ÿ]))(?![a-zà-ÿ])/i;

/**
 * Corrige confusões clássicas de OCR dentro de números (83.OOO -> 83.000,
 * l4.200 -> 14.200, O,8 -> 0,8) sem tocar em palavras do texto.
 */
function normalizeOcrNumbers(text: string): string {
  let out = text;
  // Letra O dentro de número: 83.OOO -> 83.000, 1O,5 -> 10,5 (repetir
  // porque cada troca destrava a seguinte).
  for (let i = 0; i < 4; i++) {
    const before = out;
    out = out.replace(/(\d)[Oo](?=[\dOo.,])/g, '$10');
    out = out.replace(/([.,])[Oo](?=[\dOo])/g, '$10');
    out = out.replace(/(\d)[Oo](?=\s*(?:\/|%|mg|g\/|mil|x\s*10))/gi, '$10');
    if (out === before) break;
  }
  // l/I no início de número: l4.200, I1,4
  out = out.replace(/(?<![A-Za-zÀ-ÿ])[lI](?=\d+[.,]\d)/g, '1');
  out = out.replace(/(?<![A-Za-zÀ-ÿ0-9])[Oo](?=[.,]\d)/g, '0');
  return out;
}

/**
 * Reconstructs reading order from PDF.js text items sorted top-to-bottom (Y descending)
 * and left-to-right (X ascending) within a vertical tolerance.
 */
export function reconstructPdfLinesFromItems(
  items: PdfTextItemInput[],
  yTolerance = 4
): string[] {
  const cleaned = items
    .map((it) => ({
      str: it.str.replace(/\u00a0/g, ' ').trim(),
      x: Number(it.x) || 0,
      y: Number(it.y) || 0,
      width: Number(it.width) || 0,
    }))
    .filter((it) => it.str.length > 0);

  if (cleaned.length === 0) return [];

  // Sort top-to-bottom (PDF coordinates: larger Y = higher up)
  cleaned.sort((a, b) => b.y - a.y || a.x - b.x);

  const lines: Array<{ y: number; tokens: typeof cleaned }> = [];
  for (const item of cleaned) {
    const existing = lines.find((ln) => Math.abs(ln.y - item.y) <= yTolerance);
    if (existing) {
      existing.tokens.push(item);
    } else {
      lines.push({ y: item.y, tokens: [item] });
    }
  }

  return lines.map((ln) => {
    ln.tokens.sort((a, b) => a.x - b.x);
    // Salto grande entre colunas vira " | ": separa rótulo, resultado e
    // referência em tabelas de laboratório sem colar os números.
    let out = '';
    for (let i = 0; i < ln.tokens.length; i++) {
      const tok = ln.tokens[i];
      if (i === 0) {
        out = tok.str;
        continue;
      }
      const prev = ln.tokens[i - 1];
      const prevEnd = prev.x + (prev.width || prev.str.length * 5);
      out += tok.x - prevEnd > 24 ? ` | ${tok.str}` : ` ${tok.str}`;
    }
    return out.replace(/\s+/g, ' ').trim();
  });
}

function normalizeZeroNumberString(raw: string): string {
  const trimmed = raw.trim();
  // Match 0,0 / 0,00 / 0.0 / 0.00
  if (/^0+(?:[.,]0+)?$/.test(trimmed)) return '0';
  return trimmed;
}

function parsePtNumeric(raw: string): number | null {
  let s = raw.trim().replace(/\s+/g, '');
  if (!s) return null;
  // Distinguish Brazilian thousands dot (e.g. 14.200, 312.000) vs decimal dot (e.g. 1.45)
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else {
    s = s.replace(',', '.');
  }
  const num = Number(s);
  return Number.isFinite(num) ? num : null;
}

function formatPtThousands(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function stripReferenceNoise(text: string): string {
  return (
    text
      // Remove parenthetical reference ranges: (VR: 12,0 - 16,0), (Ref: ...), (Valor de Referencia...)
      .replace(/\(\s*(?:v\.?\s*r\.?|ref(?:er[eê]ncia)?|val(?:or(?:es)?)?\s+de\s+ref(?:er[eê]ncia)?)\s*[:.]?[^)]*\)/gi, ' ')
      // Remove inline VR: ... up to newline or next capitalized exam label
      .replace(/\b(?:v\.?\s*r\.?|valor(?:es)?\s+de\s+refer[eê]ncia|refer[eê]ncia)\s*[:.]\s*(?:[<>=≤≥]?\s*\d+[.,]?\d*(?:\s*(?:-|a|até)\s*\d+[.,]?\d*)?|n[aã]o\s+reagente|negativo|ausente)(?:\s*[a-zA-Z%/³²^\d.]*)?/gi, ' ')
      // Remove analytical method lines / clauses
      .replace(/\b(?:m[eé]todo|metodologia|material)\s*[:.]\s*[^\n|;]{2,60}/gi, ' ')
      // Remove digital signature / biochemist noise
      .replace(/\b(?:assinado\s+eletronicamente|respons[aá]vel\s+t[eé]cnico|bioqu[ií]mic[oa]|crf|crbm|crm)\b[^\n]*/gi, ' ')
  );
}

function extractDateFromHeaderSnippet(text: string): { label: string; sortKey: number } | null {
  const priorityMatch = text.match(
    /(?:data\s+(?:da\s+|de\s+)?coleta|coleta(?:do)?\s*(?:em)?|data\s+(?:da\s+|de\s+)?libera[çc][aã]o|libera[çc][aã]o|data\s+do\s+exame|data)\s*[:.\-]?\s*(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/i
  );
  if (priorityMatch) {
    const dd = priorityMatch[1].padStart(2, '0');
    const mm = priorityMatch[2].padStart(2, '0');
    const yyyy = priorityMatch[3] ? Number(priorityMatch[3].length === 2 ? `20${priorityMatch[3]}` : priorityMatch[3]) : 2026;
    const d = Number(dd);
    const m = Number(mm);
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12) {
      return {
        label: `${dd}/${mm}`,
        sortKey: yyyy * 10000 + m * 100 + d,
      };
    }
  }

  const genericMatch = text.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/);
  if (genericMatch) {
    const dd = genericMatch[1].padStart(2, '0');
    const mm = genericMatch[2].padStart(2, '0');
    const yyyy = Number(genericMatch[3].length === 2 ? `20${genericMatch[3]}` : genericMatch[3]);
    const d = Number(dd);
    const m = Number(mm);
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12) {
      return {
        label: `${dd}/${mm}`,
        sortKey: yyyy * 10000 + m * 100 + d,
      };
    }
  }

  return null;
}

function splitSectionsByDate(raw: string): Array<{ dateLabel: string; sortKey: number; chunk: string }> {
  const dateHeaderRegex = /(?:data\s+(?:da\s+|de\s+)?coleta|coleta(?:do)?\s*(?:em)?|data\s+(?:da\s+|de\s+)?libera[çc][aã]o|data\s+do\s+exame)\s*[:.\-]?\s*\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?/gi;
  const matches = [...raw.matchAll(dateHeaderRegex)];

  if (matches.length <= 1) {
    const singleDate = extractDateFromHeaderSnippet(raw);
    return [
      {
        dateLabel: singleDate?.label ?? '--/--',
        sortKey: singleDate?.sortKey ?? 0,
        chunk: raw,
      },
    ];
  }

  const sections: Array<{ dateLabel: string; sortKey: number; chunk: string }> = [];
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index ?? 0;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? raw.length) : raw.length;
    const chunk = raw.slice(start, end);
    const parsedDate = extractDateFromHeaderSnippet(matches[i][0]);
    sections.push({
      dateLabel: parsedDate?.label ?? '--/--',
      sortKey: parsedDate?.sortKey ?? i,
      chunk,
    });
  }

  // Also preserve any preamble before first date header if it holds exam results
  const firstStart = matches[0].index ?? 0;
  if (firstStart > 20) {
    const preamble = raw.slice(0, firstStart);
    if (/\b(?:hemoglobina|creatinina|s[oó]dio|leuc[oó]citos|pcr|ph)\b/i.test(preamble)) {
      sections[0].chunk = `${preamble}\n${sections[0].chunk}`;
    }
  }

  return sections;
}

function normalizeQualitativeResult(raw: string): { formatted: string; abnormal: boolean } | null {
  const upper = raw.trim().toUpperCase().slice(0, 40);
  if (!upper) return null;
  const terms: Array<{ re: RegExp; formatted: string; abnormal: boolean }> = [
    { re: /\bN[AÃ]O\s+REAGENTE\b/, formatted: 'NR', abnormal: false },
    { re: /\bN[AÃ]O\s+DETECTAD[OA]\b/, formatted: 'NAO DETECTADO', abnormal: false },
    { re: /\bREAGENTE\b/, formatted: 'REAGENTE', abnormal: true },
    { re: /\bDETECTAD[OA]\b/, formatted: 'DETECTADO', abnormal: true },
    { re: /\bINDETERMINAD[OA]\b/, formatted: 'INDET', abnormal: true },
    { re: /\bPOSITIV[OA]\b/, formatted: 'POS', abnormal: true },
    { re: /\bNEGATIV[OA]\b/, formatted: 'NEG', abnormal: false },
    { re: /\bAUSENTE\b/, formatted: 'AUSENTE', abnormal: false },
    { re: /\bPRESENTE\b/, formatted: 'PRESENTE', abnormal: true },
    { re: /\bTRA[ÇC]OS\b/, formatted: 'TRACOS', abnormal: true },
    { re: /\bSEM\s+CRESCIMENTO\b|\bFLORA\s+NORMAL\b/, formatted: 'NEG', abnormal: false },
    { re: /\bNUMEROS[OA]S\b/, formatted: 'NUMEROSAS', abnormal: true },
    { re: /\bMODERAD[OA]S\b/, formatted: 'MODERADAS', abnormal: true },
    { re: /\bRAR[OA]S\b/, formatted: 'RARAS', abnormal: false },
    { re: /\bPOUC[OA]S\b/, formatted: 'POUCAS', abnormal: false },
  ];
  let best: { index: number; len: number; formatted: string; abnormal: boolean } | null = null;
  for (const term of terms) {
    const m = upper.match(term.re);
    if (!m || m.index === undefined) continue;
    // Só o início da janela conta: o termo do item seguinte não pode vazar.
    if (m.index > 18) continue;
    if (
      !best ||
      m.index < best.index ||
      (m.index === best.index && m[0].length > best.len)
    ) {
      best = { index: m.index, len: m[0].length, formatted: term.formatted, abnormal: term.abnormal };
    }
  }
  return best ? { formatted: best.formatted, abnormal: best.abnormal } : null;
}

function findNextRegexIndex(text: string, fromIndex: number, allRegexes: RegExp[]): number {
  let minIdx = text.length;
  const sub = text.slice(fromIndex);
  for (const re of allRegexes) {
    const globalRe = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
    let m: RegExpExecArray | null;
    while ((m = globalRe.exec(sub)) !== null) {
      if (m.index === 0) continue;
      // "Hemoglobina (Hb): 11,4" — a sigla entre parênteses é do próprio
      // exame, não o início do próximo; sem isto a janela era cortada.
      if (sub[m.index - 1] === '(') continue;
      if (fromIndex + m.index < minIdx) minIdx = fromIndex + m.index;
      break;
    }
  }
  return minIdx;
}

function extractGasometryBlock(chunk: string): ParsedDateSection['gaso'] {
  const isGaso = /\bgasometria\b|\b(?:ph\b[\s:=]+\d[.,]\d{2}[\s\S]{0,160}\bpco2\b)/i.test(chunk);
  if (!isGaso) return null;

  const gasoMatch = chunk.match(/\bgasometria(?:\s+(arterial|venosa))?\b/i);
  let gasoType: 'GASO ART' | 'GASO VEN' | 'GASO' = 'GASO';
  if (gasoMatch?.[1]) {
    gasoType = /arterial/i.test(gasoMatch[1]) ? 'GASO ART' : 'GASO VEN';
  } else if (/\barterial\b/i.test(chunk)) {
    gasoType = 'GASO ART';
  } else if (/\bvenos[ao]\b/i.test(chunk)) {
    gasoType = 'GASO VEN';
  }

  const startIdx = gasoMatch?.index ?? Math.max(0, chunk.search(/\bph\b[\s:=]+\d[.,]\d{2}/i));
  const sub = chunk.slice(startIdx, startIdx + 700);

  const gasoFields: Array<{ abbr: string; re: RegExp; suffix?: string; range?: [number, number] }> = [
    { abbr: 'PH', re: /\bp\s*h\b[\s:=|]*(\d[.,]\d{1,3})/i, range: [7.35, 7.45] },
    { abbr: 'PCO2', re: /\bp\s*co2\b[\s:=|]*(\d{1,3}(?:[.,]\d+)?)/i, suffix: ' MMHG', range: [35, 45] },
    { abbr: 'PO2', re: /\bp\s*o2\b[\s:=|]*(\d{1,3}(?:[.,]\d+)?)/i, suffix: ' MMHG', range: [75, 105] },
    { abbr: 'HCO3', re: /\bhco3-?\b[\s:=|]*(\d{1,2}(?:[.,]\d+)?)/i, suffix: ' MEQ/L', range: [22, 26] },
    { abbr: 'BE', re: /\b(?:be|excess[o]?\s+de\s+base)\b[\s:=|]*([+\-]?\d{1,2}(?:[.,]\d+)?)/i, suffix: ' MEQ/L', range: [-2, 2] },
    { abbr: 'SAT', re: /\b(?:sat(?:ura[çc][aã]o)?(?:\s*o2)?|so2)\b[\s:=|]*(\d{1,3}(?:[.,]\d+)?)\s*%?/i, suffix: '%', range: [94, 100] },
    { abbr: 'LACT', re: /\blactato\b[\s:=|]*(\d{1,2}(?:[.,]\d+)?)/i, suffix: ' MMOL/L', range: [0.5, 2.0] },
    // Eletrólitos/glicose/Hb que vêm na própria gasometria não podem sumir
    // quando o bloco da gaso é retirado da varredura bioquímica geral.
    { abbr: 'NA', re: /\b(?:s[oó]dio|na\+?)\b[\s:=|]*(\d{2,3}(?:[.,]\d+)?)/i, suffix: ' MEQ/L', range: [135, 145] },
    { abbr: 'K', re: /\b(?:pot[aá]ssio|k\+?)\b[\s:=|]*(\d(?:[.,]\d+)?)/i, suffix: ' MEQ/L', range: [3.5, 5.1] },
    { abbr: 'CAI', re: /\b(?:c[aá]lcio\s+i[oô]nico|ca\+\+)\b[\s:=|]*(\d(?:[.,]\d+)?)/i, suffix: ' MMOL/L', range: [1.12, 1.32] },
    { abbr: 'GLIC', re: /\b(?:glicose|glicemia)\b[\s:=|]*(\d{2,3}(?:[.,]\d+)?)/i, suffix: ' MG/DL', range: [70, 140] },
    { abbr: 'HB', re: /\b(?:hemoglobina|hb)\b[\s:=|]*(\d{1,2}(?:[.,]\d+)?)/i, suffix: ' G/DL', range: [12, 17.5] },
  ];

  const values: Array<{ abbr: string; value: string; abnormal: boolean }> = [];
  for (const field of gasoFields) {
    const m = sub.match(field.re);
    if (m) {
      const cleaned = normalizeZeroNumberString(m[1]).replace('.', ',');
      const num = parsePtNumeric(cleaned);
      const abnormal =
        num !== null && field.range ? num < field.range[0] || num > field.range[1] : false;
      values.push({
        abbr: field.abbr,
        value: `${cleaned}${field.suffix ?? ''}`,
        abnormal,
      });
    }
  }

  return values.length >= 2 ? { type: gasoType, values } : null;
}

function extractEasBlock(chunk: string): ParsedDateSection['eas'] {
  const easMatch = chunk.match(/\b(?:urina\s*(?:tipo\s*1|i|rotina)|e\.?a\.?s\.?|sum[aá]rio\s+de\s+urina|parcial\s+de\s+urina)\b/i);
  if (!easMatch || easMatch.index === undefined) return [];

  const sub = chunk.slice(easMatch.index, easMatch.index + 950);
  const items: Array<{ abbr: string; value: string; abnormal: boolean }> = [];

  const dens = sub.match(/\bdensidade\b[\s:=]*([1][.,]?\d{3})/i);
  if (dens) {
    const val = dens[1].replace(/[.,]/g, '');
    const n = Number(val);
    items.push({ abbr: 'DENS', value: val, abnormal: n < 1005 || n > 1030 });
  }

  const ph = sub.match(/\bp\s*h\b[\s:=]*(\d(?:[.,]\d)?)/i);
  if (ph) {
    const val = normalizeZeroNumberString(ph[1]);
    items.push({ abbr: 'PH', value: val, abnormal: false });
  }

  const leuco = sub.match(/\bleuc[oó]citos(?:\s+urin[aá]rios)?\b[\s:=]*([^\n|;]{1,35})/i);
  if (leuco) {
    const qual = normalizeQualitativeResult(leuco[1]);
    if (qual) {
      items.push({ abbr: 'LEUCO', value: qual.formatted, abnormal: qual.abnormal });
    } else {
      const numM = leuco[1].match(/(\d+(?:[.,]\d+)?(?:\s*(?:mil|\/(?:campo|ml|ul)))?)/i);
      if (numM) {
        const cleanVal = normalizeZeroNumberString(numM[1]).toUpperCase();
        const num = parsePtNumeric(numM[1]);
        items.push({ abbr: 'LEUCO', value: cleanVal, abnormal: num !== null && num > 10000 });
      }
    }
  }

  const hem = sub.match(/\b(?:hem[aá]cias|eritr[oó]citos|sangue)\b[\s:=]*([^\n|;]{1,35})/i);
  if (hem) {
    const qual = normalizeQualitativeResult(hem[1]);
    if (qual) {
      items.push({ abbr: 'HEM', value: qual.formatted, abnormal: qual.abnormal });
    } else {
      const numM = hem[1].match(/(\d+(?:[.,]\d+)?(?:\s*(?:mil|\/(?:campo|ml|ul)))?)/i);
      if (numM) {
        const cleanVal = normalizeZeroNumberString(numM[1]).toUpperCase();
        const num = parsePtNumeric(numM[1]);
        items.push({ abbr: 'HEM', value: cleanVal, abnormal: num !== null && num > 10000 });
      }
    }
  }

  const nit = sub.match(/\bnitrito\b[\s:=]*([^\n|;]{1,25})/i);
  if (nit) {
    const qual = normalizeQualitativeResult(nit[1]);
    if (qual) items.push({ abbr: 'NIT', value: qual.formatted, abnormal: qual.abnormal });
  }

  const prot = sub.match(/\bprote[ií]nas?\b[\s:=]*([^\n|;]{1,25})/i);
  if (prot) {
    const qual = normalizeQualitativeResult(prot[1]);
    const cruzes = prot[1].match(/^\s*(\+{1,4}|\d\s*\+)/);
    if (cruzes)
      items.push({ abbr: 'PROT', value: cruzes[1].replace(/\s+/g, ''), abnormal: true });
    else if (qual) items.push({ abbr: 'PROT', value: qual.formatted, abnormal: qual.abnormal });
  }

  const cet = sub.match(/\bcorpos\s+cet[oô]nicos\b[\s:=]*([^\n|;]{1,25})/i);
  if (cet) {
    const qual = normalizeQualitativeResult(cet[1]);
    if (qual) items.push({ abbr: 'CET', value: qual.formatted, abnormal: qual.abnormal });
  }

  // Itens que antes eram omitidos do EAS: glicose, bilirrubina,
  // urobilinogênio, bactérias, células epiteliais, cilindros e cristais.
  const extras: Array<{ abbr: string; re: RegExp }> = [
    { abbr: 'GLIC', re: /\bglicose\b[\s:=]*([^\n|;]{1,25})/i },
    { abbr: 'BILI', re: /\bbilirrubina\b[\s:=]*([^\n|;]{1,25})/i },
    { abbr: 'UROBIL', re: /\burobilinog[eê]nio\b[\s:=]*([^\n|;]{1,25})/i },
    { abbr: 'BACT', re: /\bbact[eé]rias\b[\s:=]*([^\n|;]{1,35})/i },
    { abbr: 'CEL EPIT', re: /\bc[eé]lulas\s+epiteliais\b[\s:=]*([^\n|;]{1,35})/i },
    { abbr: 'CILIND', re: /\bcilindros\b[\s:=]*([^\n|;]{1,35})/i },
    { abbr: 'CRISTAIS', re: /\bcristais\b[\s:=]*([^\n|;]{1,35})/i },
  ];
  for (const extra of extras) {
    const m = sub.match(extra.re);
    if (!m) continue;
    const qual = normalizeQualitativeResult(m[1]);
    if (qual) {
      items.push({ abbr: extra.abbr, value: qual.formatted, abnormal: qual.abnormal });
      continue;
    }
    const cruzes = m[1].match(/(\+{1,4}|\d\s*\+)/);
    if (cruzes) {
      items.push({ abbr: extra.abbr, value: cruzes[1].replace(/\s+/g, ''), abnormal: true });
      continue;
    }
    const numM = m[1].match(/(\d+(?:[.,]\d+)?(?:\s*\/(?:campo|ml|ul))?)/i);
    if (numM) {
      items.push({
        abbr: extra.abbr,
        value: normalizeZeroNumberString(numM[1]).toUpperCase(),
        abnormal: false,
      });
    }
  }

  return items;
}

function detectAndFormatImagingReport(raw: string, overrideDate?: string): string | null {
  const imagingKeywords = /\b(tomografia(?:\s+computadorizada)?|raio\s*-?\s*x|radiografia|ultrassonografia|ecografia|ecodoppler|ecocardiograma|resson[aâ]ncia\s+magn[eé]tica|eletrocardiograma|laudo\s+radiol[oó]gico|impress[aã]o\s+diagn[oó]stica)\b/i;
  const isLab = /\b(hemoglobina|hemat[oó]crito|leuc[oó]citos|creatinina|ureia|ur[eé]ia|plaquetas|gasometria)\b/i.test(raw);
  if (!imagingKeywords.test(raw) || isLab) return null;

  const dateObj = extractDateFromHeaderSnippet(raw);
  const dateLabel = overrideDate?.trim() || dateObj?.label || '--/--';

  let modality = 'IMAGEM';
  if (/\btomografia/i.test(raw)) modality = 'TC';
  else if (/\bresson[aâ]ncia/i.test(raw)) modality = 'RM';
  else if (/\braio\s*-?\s*x|\bradiografia/i.test(raw)) modality = 'RX';
  else if (/\becocardiograma/i.test(raw)) modality = 'ECO';
  else if (/\beletrocardiograma/i.test(raw)) modality = 'ECG';
  else if (/\bultrassonografia|\becografia|\becodoppler/i.test(raw)) modality = 'USG';

  let region = '';
  const regionMatch = raw.match(
    /(?:tomografia(?:\s+computadorizada)?|resson[aâ]ncia(?:\s+magn[eé]tica)?|raio\s*-?\s*x|radiografia|ultrassonografia|ecografia|ecodoppler|ecocardiograma)\s+(?:d[aeo]s?\s+)?([a-zA-ZÀ-ÿ\s]{3,32}?)(?:\n|:|\.|com\s+contraste|sem\s+contraste|$)/i
  );
  if (regionMatch?.[1]) {
    region = regionMatch[1]
      .trim()
      .replace(/\s+(?:realizada|solicitada|em)\b.*/i, '')
      .toUpperCase();
  }

  // Prefer Conclusão / Impressão Diagnóstica / Opinião; otherwise condense Achados
  const conclMatch = raw.match(
    /(?:conclus[aã]o|impress[aã]o(?:\s+diagn[oó]stica)?|opini[aã]o|s[ií]ntese)\s*[:.\-\n]+\s*([\s\S]{5,600}?)(?:\n\s*(?:assinado|dr\.|dra\.|crm|nota|m[eé]dico)\b|$)/i
  );

  let bodyText = '';
  if (conclMatch?.[1]) {
    bodyText = conclMatch[1];
  } else {
    bodyText = raw
      .replace(/^[\s\S]*?(?:achados|an[aá]lise|descri[çc][aã]o|relat[oó]rio|t[eé]cnica)\s*[:.\-\n]+/i, '')
      .replace(/\b(?:assinado|paciente|prontu[aá]rio|solicitante|crm|data\s+do\s+exame|t[eé]cnica)\b[^\n]*/gi, '');
  }

  const condensed = bodyText
    .replace(/\r?\n+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[.\-:\s]+|[.\-:\s]+$/g, '')
    .trim()
    .toUpperCase();

  if (!condensed) return null;
  const header = region ? `${modality} ${region}` : modality;
  return `${header} (${dateLabel}): ${condensed}`;
}

export function transcribeExamText(
  rawInput: string,
  options: LabParserOptions
): {
  formatted: string;
  detectedDates: string[];
  hasMissingDate: boolean;
  kind: 'lab' | 'imaging' | 'empty';
  /** Valores duvidosos/ambíguos: sinalizados, nunca chutados. */
  warnings: string[];
  /** Itens com cara de exame que não foram reconhecidos (não omitir em silêncio). */
  unrecognized: string[];
} {
  const raw = normalizeOcrNumbers(rawInput.trim());
  if (!raw) {
    return {
      formatted: '', detectedDates: [], hasMissingDate: false, kind: 'empty',
      warnings: [], unrecognized: [],
    };
  }

  // First check descriptive imaging report
  const imaging = detectAndFormatImagingReport(raw, options.overrideDate);
  if (imaging) {
    const dateMatch = imaging.match(/\((\d{2}\/\d{2}|--\/--)\)/);
    const label = dateMatch?.[1] ?? '--/--';
    return {
      formatted: imaging.toUpperCase(),
      detectedDates: [label],
      hasMissingDate: label === '--/--',
      kind: 'imaging',
      warnings: [],
      unrecognized: [],
    };
  }

  const warnings: string[] = [];
  const unrecognized: string[] = [];
  const rawSections = splitSectionsByDate(raw);
  const groupedByDate = new Map<string, ParsedDateSection>();

  const allMarkerRegexes = [
    ...LAB_MARKERS.flatMap((m) => m.patterns),
    ...DIFF_ORDER.flatMap((d) => d.patterns),
  ];

  for (const sec of rawSections) {
    const effectiveDate = options.overrideDate?.trim() || sec.dateLabel;
    const cleaned = stripReferenceNoise(sec.chunk);

    let bucket = groupedByDate.get(effectiveDate);
    if (!bucket) {
      bucket = {
        dateLabel: effectiveDate,
        sortKey: sec.sortKey,
        markers: new Map(),
        diff: new Map(),
        gaso: null,
        eas: [],
      };
      groupedByDate.set(effectiveDate, bucket);
    }

    // 1. Parse Gasometry block if present
    const gaso = extractGasometryBlock(cleaned);
    if (gaso) {
      bucket.gaso = gaso;
    }

    // 2. Parse EAS block if present
    const eas = extractEasBlock(cleaned);
    if (eas.length > 0) {
      bucket.eas = eas;
    }

    // Strip EAS / Gasometry sections when scanning general blood biochemistry to avoid pH/Leuco collisions
    const bloodChunk = cleaned
      .replace(/\b(?:urina\s*(?:tipo\s*1|i|rotina)|e\.?a\.?s\.?|sum[aá]rio\s+de\s+urina)[\s\S]{0,950}/gi, ' ')
      .replace(/\bgasometria(?:\s+(?:arterial|venosa))?[\s\S]{0,500}/gi, ' ');

    // 3. Marcadores padrão. TODAS as ocorrências de cada padrão são
    // tentadas (antes só a primeira: "Hemoglobina glicada" no topo fazia
    // a hemoglobina de verdade sumir do texto).
    for (const def of LAB_MARKERS) {
      if (bucket.markers.has(def.key)) continue;

      for (const pat of def.patterns) {
        if (bucket.markers.has(def.key)) break;
        const globalPat = new RegExp(pat.source, pat.flags.includes('g') ? pat.flags : `${pat.flags}g`);
        let match: RegExpExecArray | null;
        while ((match = globalPat.exec(bloodChunk)) !== null) {
          if (bucket.markers.has(def.key)) break;
          const valStart = match.index + match[0].length;
          const nextBoundary = findNextRegexIndex(bloodChunk, valStart, allMarkerRegexes);
          let windowText = bloodChunk.slice(valStart, Math.min(valStart + 110, nextBoundary));

          // Unidade entre parênteses logo após o rótulo: "Creatinina (mg/dL) 1,45",
          // "Plaquetas (/mm³): 83.000", "Hemoglobina (Hb): 11,4".
          let parenUnit = '';
          const parenMatch = windowText.match(/^\s*\(([^)]{1,24})\)\s*[:=|]?\s*/);
          if (parenMatch) {
            const inner = parenMatch[1].trim();
            if (UNIT_TOKEN_RE.test(inner)) parenUnit = normalizeUnit(inner);
            windowText = windowText.slice(parenMatch[0].length);
          }
          // Separadores e palavra "resultado" antes do valor.
          windowText = windowText.replace(/^[\s:=|–—-]+/, '').replace(/^resultado\s*[:.]?\s*/i, '');
          // Faixa de referência ANTES do resultado em tabela:
          // "Hemoglobina 12,0 - 16,0 11,4" -> o valor é 11,4, não 12,0.
          const rangeFirst = windowText.match(
            /^[<>]?\s*\d+(?:[.,]\d+)?\s*(?:-|–|a|até)\s*\d+(?:[.,]\d+)?\s+(?=[<>]?\s*\d)/
          );
          if (rangeFirst) windowText = windowText.slice(rangeFirst[0].length);

          if (def.isTextValue) {
            // Tipagem sanguínea: "O positivo", "AB+", "A negativo".
            if (def.key === 'tipagem') {
              const tipo = windowText.match(/\b(AB|A|B|O)\s*(POSITIVO|NEGATIVO|\+|-)/i);
              if (tipo) {
                const rh = /pos|\+/i.test(tipo[2]) ? 'POS' : 'NEG';
                bucket.markers.set(def.key, {
                  key: def.key, abbr: def.abbr, category: def.category,
                  formattedValue: `${tipo[1].toUpperCase()} ${rh}`,
                  numericValue: null, leanIncluded: def.leanIncluded, abnormal: false,
                });
                break;
              }
            }
            // Titulação (VDRL 1:64) não pode virar "1".
            const titulo = windowText.match(/\b1\s*:\s*(\d{1,4})\b/);
            if (titulo && (def.key === 'vdrl' || def.key === 'sifilis')) {
              bucket.markers.set(def.key, {
                key: def.key, abbr: def.abbr, category: def.category,
                formattedValue: `1:${titulo[1]}`,
                numericValue: null, leanIncluded: def.leanIncluded, abnormal: true,
              });
              break;
            }
            const qual = normalizeQualitativeResult(windowText);
            if (qual) {
              bucket.markers.set(def.key, {
                key: def.key, abbr: def.abbr, category: def.category,
                formattedValue: qual.formatted,
                numericValue: null, leanIncluded: def.leanIncluded, abnormal: qual.abnormal,
              });
              break;
            }
            const numText = windowText.match(/^([<>]?\s*(?:\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+\.\d+|\d+(?:,\d+)?))/);
            if (numText) {
              const rest = windowText.slice(numText[0].length).trimStart();
              const unitMatch = rest.match(UNIT_TOKEN_RE);
              const unit = unitMatch ? ` ${normalizeUnit(unitMatch[0])}` : '';
              const val = normalizeZeroNumberString(numText[1].replace(/\s+/g, ''));
              bucket.markers.set(def.key, {
                key: def.key, abbr: def.abbr, category: def.category,
                formattedValue: `${val}${unit}`.toUpperCase(),
                numericValue: parsePtNumeric(val),
                leanIncluded: def.leanIncluded, abnormal: false,
              });
              break;
            }
            continue;
          }

          // Valor numérico: o token é consumido INTEIRO. O regex antigo
          // parava em 3 dígitos e transformava 83000 em 830 (plaquetas!) e
          // 14200 em 142 (leucócitos). Milhar com ponto/espaço, decimal com
          // vírgula ou ponto são aceitos; exibição sempre em padrão pt-BR.
          const numMatch = windowText.match(
            /^([<>]?\s*(?:\d{1,3}(?:[.\s]\d{3})+(?:,\d+)?|\d+\.\d+|\d+(?:,\d+)?))/
          );
          if (!numMatch) continue;

          let rawNum = normalizeZeroNumberString(numMatch[1].replace(/\s+/g, ''));
          if (/^\d{1,3}\.\d{3}$/.test(rawNum) && def.plausibility) {
            const comoMilhar = parsePtNumeric(rawNum);
            const decimal = Number(
              `${rawNum.split('.')[0]}.${rawNum.split('.')[1]}`
            );
            const milharPlausivel =
              comoMilhar !== null &&
              comoMilhar >= def.plausibility[0] &&
              comoMilhar <= def.plausibility[1];
            const decimalPlausivel =
              decimal >= def.plausibility[0] && decimal <= def.plausibility[1];
            if (!milharPlausivel && decimalPlausivel) {
              rawNum = rawNum.replace('.', ',');
            }
          }
          const restAfterNum = windowText.slice(numMatch[0].length).trimStart();
          const unitMatch = restAfterNum.match(UNIT_TOKEN_RE);
          const reportedUnit = unitMatch ? normalizeUnit(unitMatch[0]) : parenUnit;
          let num = parsePtNumeric(rawNum);
          if (num === null) continue;

          const markerWarnings: string[] = [];
          let displayUnit = reportedUnit || def.unit || '';
          let canonicalNum = num;

          // Escala em milhares: "83 mil/mm³", "83 x10³/µL", "14,2 mil/mm³".
          const isThousandsUnit =
            reportedUnit.startsWith('MIL/') || /^X10\^?3/.test(reportedUnit);
          if (def.allowThousandsScale && isThousandsUnit && num < 1000) {
            num = num * 1000;
            canonicalNum = num;
            rawNum = formatPtThousands(num);
            displayUnit = def.unit || '/MM3';
          } else if (def.allowThousandsScale && num >= 1000) {
            rawNum = formatPtThousands(num);
            if (!reportedUnit || reportedUnit === '/UL') displayUnit = def.unit || '/MM3';
          } else if (reportedUnit && def.unit && reportedUnit !== def.unit) {
            const factor = def.altUnits?.[reportedUnit];
            if (factor !== undefined) {
              canonicalNum = num * factor;
            } else if (!(def.unitPercent && reportedUnit === '%')) {
              markerWarnings.push(
                `${def.abbr}: unidade "${reportedUnit}" fora do padrão esperado (${def.unit}); confira o laudo.`
              );
            }
          }

          // Decimal com ponto de laboratório/OCR vira vírgula: 1.45 -> 1,45.
          if (/^\d+\.\d{1,2}$/.test(rawNum)) rawNum = rawNum.replace('.', ',');
          if (rawNum.includes('.') && rawNum.includes(',')) {
            // 1.234,5 já está no padrão; mantém.
          }

          // Ambiguidades que NUNCA são chutadas: sinaliza [CONFERIR].
          if (def.key === 'plq' && canonicalNum < 1000) {
            markerWarnings.push(
              `PLQ ${rawNum}: valor baixo demais para /mm3; confira se o laudo é em mil/mm3 (ex.: 83 = 83.000).`
            );
          }
          if (def.key === 'leuco' && canonicalNum < 100) {
            markerWarnings.push(
              `LEUCO ${rawNum}: confira se o laudo é em mil/mm3 (ex.: 14,2 = 14.200).`
            );
          }
          if (def.key === 'ht' && canonicalNum < 1.5 && reportedUnit !== 'L/L') {
            markerWarnings.push(`HT ${rawNum}: confira se é fração (0,34 = 34%).`);
          }
          if (
            (def.key === 'ttpa' || def.key === 'tp') &&
            reportedUnit.startsWith('S') === false &&
            ((def.key === 'ttpa' && num > 5) || (def.key === 'tp' && num < 30))
          ) {
            markerWarnings.push(
              `${def.abbr} ${rawNum}: confira a unidade (segundos x %/relação) no laudo.`
            );
          }
          if (
            markerWarnings.length === 0 &&
            def.plausibility &&
            (canonicalNum < def.plausibility[0] || canonicalNum > def.plausibility[1])
          ) {
            markerWarnings.push(
              `${def.abbr} ${rawNum}${displayUnit ? ` ${displayUnit}` : ''}: fora da faixa plausível; confira o valor no laudo.`
            );
          }

          const abnormal =
            def.normalRange && !(def.key === 'ttpa' && num > 5) && !(def.key === 'tp' && num < 30)
              ? canonicalNum < def.normalRange[0] || canonicalNum > def.normalRange[1]
              : markerWarnings.length > 0;

          const unitSuffix =
            displayUnit === '%' ? '%' : displayUnit ? ` ${displayUnit}` : '';
          const conferir = markerWarnings.length > 0 ? ' [CONFERIR]' : '';
          warnings.push(...markerWarnings);

          bucket.markers.set(def.key, {
            key: def.key,
            abbr: def.abbr,
            category: def.category,
            formattedValue: `${rawNum}${unitSuffix}${conferir}`.toUpperCase(),
            numericValue: canonicalNum,
            leanIncluded: def.leanIncluded,
            abnormal,
          });
          break;
        }
      }
    }

    // 4. Diferencial leucocitário: só % (absoluto /mm³ é omitido por
    // regra). Linfócitos atípicos são lidos antes de linfócitos para não
    // trocar os valores; diferencial só em absoluto gera aviso, não some.
    const diffParseOrder = [...DIFF_ORDER].sort((a, b) =>
      a.key === 'atip' ? -1 : b.key === 'atip' ? 1 : 0
    );
    for (const diffDef of diffParseOrder) {
      if (bucket.diff.has(diffDef.abbr)) continue;
      for (const pat of diffDef.patterns) {
        if (bucket.diff.has(diffDef.abbr)) break;
        const globalPat = new RegExp(pat.source, pat.flags.includes('g') ? pat.flags : `${pat.flags}g`);
        let match: RegExpExecArray | null;
        while ((match = globalPat.exec(bloodChunk)) !== null) {
          const valStart = match.index + match[0].length;
          const nextBoundary = findNextRegexIndex(bloodChunk, valStart, allMarkerRegexes);
          const windowText = bloodChunk.slice(valStart, Math.min(valStart + 90, nextBoundary));
          const pctMatch = windowText.match(/(\d+(?:[.,]\d+)?)\s*%/);
          if (pctMatch) {
            const normalizedPct = normalizeZeroNumberString(pctMatch[1]);
            bucket.diff.set(diffDef.abbr, `${normalizedPct}%`);
            break;
          }
          if (/^\s*[:=|]?\s*\d/.test(windowText)) {
            warnings.push(
              `${diffDef.abbr}: diferencial só em valor absoluto no laudo; percentual não transcrito, confira.`
            );
            break;
          }
        }
      }
    }

    // 5. Itens com cara de exame que nenhum marcador reconheceu: nunca
    // omitir em silêncio — vão para a lista de conferência da tela.
    for (const line of cleaned.split('\n')) {
      const cand = line.match(
        /^\s*([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9 /().-]{2,45}?)\s*[:=]\s*([<>]?\s*\d[\d.,]*|positivo|negativo|reagente|n[aã]o reagente|ausente|presente|indeterminado)/i
      );
      if (!cand) continue;
      const label = cand[1].trim();
      if (label.split(/\s+/).length > 6) continue;
      if (
        /^(data|hora|paciente|idade|sexo|m[eé]dico|solicitante|conv[eê]nio|unidade|material|m[eé]todo|metodologia|refer[eê]ncia|valor|resultado|exame|coleta|libera[çc][aã]o|p[aá]gina|laborat[oó]rio|assinatura|observa[çc][aã]o|nota|conclus[aã]o|t[eé]cnica|prontu[aá]rio|registro|nome|endere[çc]o|telefone|cpf|rg|nascimento|atendimento|pedido|protocolo|densidade|nitrito|aspecto|cor|odor|volume|dep[oó]sito|ph|glicose|bilirrubina|urobilinog[eê]nio|bact[eé]rias|c[eé]lulas|cilindros|cristais|muco|leveduras)/i.test(
          label
        )
      ) {
        continue;
      }
      const known =
        LAB_MARKERS.some((m) => m.patterns.some((re) => re.test(label))) ||
        DIFF_ORDER.some((d) => d.patterns.some((re) => re.test(label))) ||
        /\b(gasometria|pco2|po2|hco3|sat|be|hemograma|bioqu[ií]mica|urina|eas)\b/i.test(label);
      if (!known && !unrecognized.includes(label.toUpperCase())) {
        unrecognized.push(label.toUpperCase());
      }
    }
  }

  const orderedSections = Array.from(groupedByDate.values()).sort(
    (a, b) => a.sortKey - b.sortKey
  );

  const outputLines: string[] = [];
  const detectedDates: string[] = [];

  for (const sec of orderedSections) {
    detectedDates.push(sec.dateLabel);

    const parts: string[] = [];
    for (const def of LAB_MARKERS) {
      const m = sec.markers.get(def.key);
      if (!m) continue;

      if (options.mode === 'abnormal' && !m.abnormal) {
        // Still allow LEUCO if differential fractions have abnormal shift (e.g. BAST > 5%)? Keep strictly abnormal rule, or check BAST
        if (def.key === 'leuco') {
          const bast = sec.diff.get('BAST');
          const bastVal = bast ? parsePtNumeric(bast.replace('%', '')) : null;
          if (bastVal === null || bastVal <= 5) continue;
        } else {
          continue;
        }
      } else if (options.mode === 'lean' && !m.leanIncluded && !m.abnormal) {
        continue;
      }

      if (def.key === 'leuco' && options.showDifferential && sec.diff.size > 0) {
        const diffEntries: string[] = [];
        for (const diffDef of DIFF_ORDER) {
          const pct = sec.diff.get(diffDef.abbr);
          if (pct !== undefined) {
            diffEntries.push(`${diffDef.abbr} ${pct}`);
          }
        }
        parts.push(`LEUCO ${m.formattedValue} (${diffEntries.join(' / ')})`);
      } else {
        parts.push(`${m.abbr} ${m.formattedValue}`);
      }
    }

    if (parts.length > 0) {
      outputLines.push(`LAB (${sec.dateLabel}): ${parts.join(options.separator)}`);
    }

    if (sec.gaso && sec.gaso.values.length > 0) {
      const gasoFiltered =
        options.mode === 'abnormal'
          ? sec.gaso.values.filter((v) => v.abnormal)
          : sec.gaso.values;
      if (gasoFiltered.length > 0) {
        outputLines.push(
          `${sec.gaso.type} (${sec.dateLabel}): ${gasoFiltered
            .map((v) => `${v.abbr} ${v.value}`)
            .join(options.separator)}`
        );
      }
    }

    if (sec.eas.length > 0) {
      const easFiltered =
        options.mode === 'abnormal'
          ? sec.eas.filter((v) => v.abnormal)
          : sec.eas;
      if (easFiltered.length > 0) {
        outputLines.push(
          `EAS (${sec.dateLabel}): ${easFiltered
            .map((v) => `${v.abbr} ${v.value}`)
            .join(options.separator)}`
        );
      }
    }
  }

  return {
    formatted: outputLines.join('\n').toUpperCase(),
    detectedDates: outputLines.length > 0 ? detectedDates : [],
    hasMissingDate: outputLines.length > 0 && detectedDates.includes('--/--'),
    kind: outputLines.length > 0 ? 'lab' : 'empty',
    warnings: [...new Set(warnings)],
    unrecognized: unrecognized.slice(0, 12),
  };
}

export function getTodayDayMonth(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

export function buildLabBookmarkletHref(appOriginUrl: string): string {
  const cleanOrigin = appOriginUrl.replace(/#.*$/, '');
  const code = `(function(){var t=(window.getSelection&&window.getSelection().toString().trim())||(document.body&&document.body.innerText?document.body.innerText.trim():'');if(!t||t.length<10){alert('Selecione o texto do exame (Ctrl+A) e tente novamente.');return;}window.open('${cleanOrigin}#lab_import='+encodeURIComponent(t.slice(0,12000)),'_blank');})();`;
  return `javascript:${code}`;
}

export const CALIBRATION_LAB_SAMPLE = `Data da Coleta: 13/12/2026 07:42
HEMOGRAMA COMPLETO
Hemoglobina: 11,4 g/dL (VR: 12,0 - 16,0)
Hematócrito: 34,2 % (VR: 36,0 - 46,0)
VCM: 86,0 fL (VR: 80,0 - 100,0)
Leucócitos: 14.200 /mm³ (VR: 4.000 - 11.000)
Bastonetes: 6% 852 /mm³
Segmentados: 78% 11.076 /mm³
Eosinófilos: 0,0% 0 /mm³
Basófilos: 0,0% 0 /mm³
Linfócitos: 11% 1.562 /mm³
Monócitos: 5% 710 /mm³
Plaquetas: 312.000 /mm³ (VR: 150.000 - 450.000)

BIOQUÍMICA
Creatinina: 1,45 mg/dL (VR: 0,6 - 1,1)
Ureia: 58 mg/dL (VR: 10 - 45)
Sódio: 138 mEq/L (VR: 135 - 145)
Potássio: 4,9 mEq/L (VR: 3,5 - 5,1)
Proteína C Reativa: 84,5 mg/L (VR: < 5,0)`;
