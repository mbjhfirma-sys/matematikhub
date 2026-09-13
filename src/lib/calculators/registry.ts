export const CALCULATORS = [
  {
    slug: "pythagorean",
    titleDa: "Pythagoras' sætning",
    descriptionDa: "Find en manglende side i en retvinklet trekant.",
  },
  {
    slug: "percentage",
    titleDa: "Procentregning",
    descriptionDa: "Beregn procentdel, andel eller ændring i procent.",
  },
  {
    slug: "equation-solver",
    titleDa: "Ligningsløser",
    descriptionDa: "Løs lineære ligninger og andengradsligninger.",
  },
  {
    slug: "fraction",
    titleDa: "Brøkregning",
    descriptionDa: "Læg sammen, træk fra, gang og divider brøker.",
  },
  {
    slug: "geometry",
    titleDa: "Trekantsberegner",
    descriptionDa: "Find den tredje vinkel og klassificér trekanten.",
  },
  {
    slug: "area-volume",
    titleDa: "Areal og rumfang",
    descriptionDa: "Beregn areal og rumfang for almindelige figurer.",
  },
  {
    slug: "statistics",
    titleDa: "Statistik",
    descriptionDa: "Middelværdi, median, typetal, variationsbredde og spredning.",
  },
  {
    slug: "unit-converter",
    titleDa: "Enhedsomregner",
    descriptionDa: "Omregn længde, vægt, rumfang og temperatur.",
  },
  {
    slug: "graphing",
    titleDa: "Graftegner",
    descriptionDa: "Tegn og udforsk grafen for en funktion.",
  },
] as const;

export type CalculatorSlug = (typeof CALCULATORS)[number]["slug"];
