// Produkty Linii Placebo (materiały w /sklep/).
// status: 'dostepne' (do pobrania lub kupienia) albo 'wkrotce'. Cen nie podajemy, dopóki produkt nie jest gotowy.
// dodano: data wejścia do sklepu (RRRR-MM-DD), potrzebna dla produktów dostępnych: „najnowszy” = najpóźniejsza data.
export type Produkt = {
  grupa: 'dorosli';
  rodzaj: 'karta' | 'gadzet' | 'materialy';
  id: string;
  nazwa: string;
  typ: string;
  opis: string;
  status: 'dostepne' | 'wkrotce';
  darmowy?: boolean;
  href?: string;
  dodano?: string;
  obraz?: string;
};

export const produkty: Produkt[] = [
  { grupa: 'dorosli', rodzaj: 'materialy', id: 'checklista', nazwa: 'Skąd to wiemy? Checklista czytania badań', typ: 'Dla studentów i dorosłych · PDF', opis: 'Siedem pytań, które warto zadać każdej tezie z psychologii: kto badał, na kim, z jaką próbą, z grupą kontrolną czy bez, co z tego wynika, a co nie.', status: 'wkrotce' },
  { grupa: 'dorosli', rodzaj: 'materialy', id: 'poziomy', nazwa: 'Plansza „Poziomy pewności”', typ: 'Plakat · PDF', opis: 'Wiemy, badania sugerują, hipoteza: jak to rozróżniać i skąd Psyche Waves je bierze. Do notatek, pokoju studenta, gabinetu.', status: 'wkrotce' },
  { grupa: 'dorosli', rodzaj: 'materialy', id: 'mity-eeg', nazwa: 'Karty „Mit czy fakt: EEG”', typ: 'Zestaw kart · PDF', opis: 'Co mierzy EEG, a czego nie powie. Z krótkimi uzasadnieniami i źródłami.', status: 'wkrotce' },
];

export const grupy = [
  { id: 'dorosli', nazwa: 'Dla dorosłych i studentów', opis: 'Placebo jako przewodnik po dowodach: materiały do krytycznego czytania psychologii.' },
] as const;

