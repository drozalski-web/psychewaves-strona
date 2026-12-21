import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const artykuly = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/artykuly' }),
  schema: z.object({
    tytul: z.string(),
    zajawka: z.string(),
    kategoria: z.string(),
    // dla kogo: publikacje są dla dorosłych
    odbiorca: z.enum(['dorosli']).default('dorosli'),
    data: z.coerce.date(),
    czasCzytania: z.number(),
    // id tematu z src/data/tematy.yml; po publikacji temat znika z „W przygotowaniu”
    temat: z.string().optional(),
    // szkic: true = artykuł NIE pojawia się na żywej stronie (tylko w podglądzie)
    szkic: z.boolean().default(true),
    zrodlaDoWeryfikacji: z.boolean().default(false),
    zrodla: z.array(z.string()).default([]),
    // data ostatniej aktualizacji treści (pokazywana w nagłówku i w ramce „Jak powstał ten tekst”)
    aktualizacja: z.coerce.date().optional(),
    // warstwy: true = długi artykuł z rozwijanymi sekcjami, spisem treści, paskiem postępu i słowniczkiem w dymkach
    warstwy: z.boolean().default(false),
    // szybkieWyjscie: true = przycisk „Wyjdź szybko” (tematy wrażliwe, np. chemseks)
    szybkieWyjscie: z.boolean().default(false),
    // ramka „Jak powstał ten tekst”: kto recenzował (puste = brak recenzji zewnętrznej)
    recenzja: z.string().optional(),
    // karta na liście Publikacji: okładka „fala” (tematy kliniczne) albo „placebo” (mity, krytyczne czytanie nauki)
    okladka: z.enum(['fala', 'placebo']).default('fala'),
    // mina Placebo na okładce (plik w public/placebo/); nigdy przy tematach o kryzysie
    mina: z.enum(['h1-deadpan', 'h2-sceptyk', 'h3-usmiech', 'h4-zdziwienie']).default('h2-sceptyk'),
    // poziom pewności na karcie, np. „wiemy / badania sugerują”; puste = plakietki nie ma
    pewnosc: z.string().optional(),
  }),
});

export const collections = { artykuly };
