/**
 * Порядковые числительные словами для озвучки стихов (пункт 4 владельца):
 * TTS читает «Стих первый…», а не «3.», чтобы номер не смешивался с цифрами текста.
 * Диапазон 1..999 покрывает все главы Писания (Пс. 118 = 176 стихов).
 */
const RU_UNIT_ORD = [
  '',
  'первый',
  'второй',
  'третий',
  'четвёртый',
  'пятый',
  'шестой',
  'седьмой',
  'восьмой',
  'девятый',
];
const RU_TEEN_ORD = [
  'десятый',
  'одиннадцатый',
  'двенадцатый',
  'тринадцатый',
  'четырнадцатый',
  'пятнадцатый',
  'шестнадцатый',
  'семнадцатый',
  'восемнадцатый',
  'девятнадцатый',
];
const RU_TENS_ORD = [
  '',
  '',
  'двадцатый',
  'тридцатый',
  'сороковой',
  'пятидесятый',
  'шестидесятый',
  'семидесятый',
  'восьмидесятый',
  'девяностый',
];
const RU_HUND_ORD = [
  '',
  'сотый',
  'двухсотый',
  'трёхсотый',
  'четырёхсотый',
  'пятисотый',
  'шестисотый',
  'семисотый',
  'восьмисотый',
  'девятисотый',
];
const RU_UNIT_CARD = [
  '',
  'один',
  'два',
  'три',
  'четыре',
  'пять',
  'шесть',
  'семь',
  'восемь',
  'девять',
];
const RU_TENS_CARD = [
  '',
  '',
  'двадцать',
  'тридцать',
  'сорок',
  'пятьдесят',
  'шестьдесят',
  'семьдесят',
  'восемьдесят',
  'девяносто',
];
const RU_HUND_CARD = [
  '',
  'сто',
  'двести',
  'триста',
  'четыреста',
  'пятьсот',
  'шестьсот',
  'семьсот',
  'восемьсот',
  'девятьсот',
];

export function ordinalRu(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 999) return String(n);
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (rest === 0) return RU_HUND_ORD[h];
  const t = Math.floor(rest / 10);
  const u = rest % 10;
  const parts: string[] = [];
  if (h > 0) parts.push(RU_HUND_CARD[h]);
  if (rest >= 10 && rest <= 19) parts.push(RU_TEEN_ORD[rest - 10]);
  else {
    if (t > 0) parts.push(u > 0 ? RU_TENS_CARD[t] : RU_TENS_ORD[t]);
    if (u > 0) parts.push(RU_UNIT_ORD[u]);
  }
  return parts.join(' ');
}

const EN_UNIT_ORD = [
  '',
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
  'ninth',
];
const EN_TEEN_ORD = [
  'tenth',
  'eleventh',
  'twelfth',
  'thirteenth',
  'fourteenth',
  'fifteenth',
  'sixteenth',
  'seventeenth',
  'eighteenth',
  'nineteenth',
];
const EN_TENS_ORD = [
  '',
  '',
  'twentieth',
  'thirtieth',
  'fortieth',
  'fiftieth',
  'sixtieth',
  'seventieth',
  'eightieth',
  'ninetieth',
];
const EN_HUND_ORD = [
  '',
  'one hundredth',
  'two hundredth',
  'three hundredth',
  'four hundredth',
  'five hundredth',
  'six hundredth',
  'seven hundredth',
  'eight hundredth',
  'nine hundredth',
];
const EN_UNIT_CARD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const EN_TENS_CARD = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
];
const EN_HUND_CARD = [
  '',
  'one hundred',
  'two hundred',
  'three hundred',
  'four hundred',
  'five hundred',
  'six hundred',
  'seven hundred',
  'eight hundred',
  'nine hundred',
];

export function ordinalEn(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 999) return String(n);
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (rest === 0) return EN_HUND_ORD[h];
  const t = Math.floor(rest / 10);
  const u = rest % 10;
  const head = h > 0 ? [EN_HUND_CARD[h]] : [];
  if (rest >= 10 && rest <= 19) return [...head, EN_TEEN_ORD[rest - 10]].join(' ');
  if (t > 0 && u > 0) return [...head, `${EN_TENS_CARD[t]}-${EN_UNIT_ORD[u]}`].join(' ');
  if (t > 0) return [...head, EN_TENS_ORD[t]].join(' ');
  return [...head, EN_UNIT_ORD[u]].join(' ');
}
