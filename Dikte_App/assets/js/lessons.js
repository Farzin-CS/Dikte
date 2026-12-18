// Built-in lessons for German and English dictation.
// Each lesson has sentences to dictate (s) and its key words (w) with the
// Persian meaning (fa). German words carry their article (a) and plural (p).
// lv: 1 easy, 2 medium, 3 hard.

export const LANGS = {
  de: { name: 'آلمانی', native: 'Deutsch', voice: 'de' },
  en: { name: 'انگلیسی', native: 'English', voice: 'en' },
};
export const LEVELS = { 1: 'آسان', 2: 'متوسط', 3: 'سخت' };
export const ART_NAME = { der: 'مذکر', die: 'مؤنث', das: 'خنثی' };

const n = (a, w, p, fa) => ({ a, w, p, fa });
const e = (w, fa) => ({ w, fa });

export const LESSONS = [
  /* ---------- German ---------- */
  { id: 'de1', lang: 'de', lv: 1, t: 'خودم را معرفی می‌کنم', s: [
    'Ich heiße Sara und komme aus dem Iran.',
    'Ich wohne seit einem Jahr in Berlin.',
    'Meine Familie lebt noch in Teheran.',
    'Ich lerne jeden Tag Deutsch.',
  ], w: [
    n('der', 'Name', 'die Namen', 'نام'),
    n('die', 'Familie', 'die Familien', 'خانواده'),
    n('das', 'Jahr', 'die Jahre', 'سال'),
    n('der', 'Tag', 'die Tage', 'روز'),
    n('die', 'Stadt', 'die Städte', 'شهر'),
    n('das', 'Land', 'die Länder', 'کشور'),
    n('die', 'Sprache', 'die Sprachen', 'زبان'),
    n('der', 'Freund', 'die Freunde', 'دوست'),
  ] },
  { id: 'de2', lang: 'de', lv: 1, t: 'در خانه', s: [
    'Die Küche ist klein, aber sehr hell.',
    'Das Fenster im Wohnzimmer ist offen.',
    'Der Tisch steht neben dem Bett.',
    'Mein Bruder schläft noch im Schlafzimmer.',
  ], w: [
    n('die', 'Küche', 'die Küchen', 'آشپزخانه'),
    n('das', 'Fenster', 'die Fenster', 'پنجره'),
    n('der', 'Tisch', 'die Tische', 'میز'),
    n('das', 'Bett', 'die Betten', 'تخت‌خواب'),
    n('das', 'Wohnzimmer', 'die Wohnzimmer', 'اتاق نشیمن'),
    n('der', 'Stuhl', 'die Stühle', 'صندلی'),
    n('die', 'Tür', 'die Türen', 'در'),
    n('der', 'Schlüssel', 'die Schlüssel', 'کلید'),
  ] },
  { id: 'de3', lang: 'de', lv: 1, t: 'خرید', s: [
    'Wir kaufen heute Brot, Käse und Äpfel.',
    'Die Milch kostet einen Euro.',
    'Der Supermarkt ist am Sonntag geschlossen.',
    'Ich brauche eine große Tasche.',
  ], w: [
    n('das', 'Brot', 'die Brote', 'نان'),
    n('der', 'Käse', 'die Käse', 'پنیر'),
    n('der', 'Apfel', 'die Äpfel', 'سیب'),
    n('die', 'Milch', '', 'شیر (نوشیدنی)'),
    n('der', 'Supermarkt', 'die Supermärkte', 'سوپرمارکت'),
    n('die', 'Tasche', 'die Taschen', 'کیف، ساک'),
    n('das', 'Geld', '', 'پول'),
    n('die', 'Flasche', 'die Flaschen', 'بطری'),
  ] },
  { id: 'de4', lang: 'de', lv: 2, t: 'روز کاری', s: [
    'Ich stehe jeden Morgen um sieben Uhr auf.',
    'Nach dem Frühstück fahre ich mit dem Bus zur Arbeit.',
    'Meine Kollegin heißt Julia und ist sehr freundlich.',
    'Am Abend bin ich oft müde.',
  ], w: [
    n('der', 'Morgen', 'die Morgen', 'صبح'),
    n('das', 'Frühstück', 'die Frühstücke', 'صبحانه'),
    n('der', 'Bus', 'die Busse', 'اتوبوس'),
    n('die', 'Arbeit', 'die Arbeiten', 'کار'),
    n('die', 'Kollegin', 'die Kolleginnen', 'همکار (زن)'),
    n('der', 'Abend', 'die Abende', 'عصر، شب'),
    n('die', 'Uhr', 'die Uhren', 'ساعت'),
    n('die', 'Woche', 'die Wochen', 'هفته'),
  ] },
  { id: 'de5', lang: 'de', lv: 2, t: 'سفر با قطار', s: [
    'Der Zug nach München fährt um neun Uhr ab.',
    'Wir müssen die Fahrkarten am Automaten kaufen.',
    'Das Gepäck ist schwer, deshalb nehmen wir ein Taxi.',
    'Die Reise dauert ungefähr vier Stunden.',
  ], w: [
    n('der', 'Zug', 'die Züge', 'قطار'),
    n('die', 'Fahrkarte', 'die Fahrkarten', 'بلیت'),
    n('das', 'Gepäck', '', 'بار، چمدان‌ها'),
    n('die', 'Reise', 'die Reisen', 'سفر'),
    n('die', 'Stunde', 'die Stunden', 'ساعت (مدت زمان)'),
    n('der', 'Bahnhof', 'die Bahnhöfe', 'ایستگاه قطار'),
    n('das', 'Taxi', 'die Taxis', 'تاکسی'),
    n('die', 'Straße', 'die Straßen', 'خیابان'),
  ] },
  { id: 'de6', lang: 'de', lv: 3, t: 'دانشگاه', s: [
    'Die Prüfung findet nächste Woche in der Universität statt.',
    'Ich muss noch viele Übungen wiederholen.',
    'Die Professorin erklärt die Aufgaben immer sehr genau.',
    'Nach dem Studium möchte ich in Deutschland arbeiten.',
  ], w: [
    n('die', 'Prüfung', 'die Prüfungen', 'امتحان'),
    n('die', 'Universität', 'die Universitäten', 'دانشگاه'),
    n('die', 'Übung', 'die Übungen', 'تمرین'),
    n('die', 'Aufgabe', 'die Aufgaben', 'تکلیف، تمرین'),
    n('das', 'Studium', 'die Studien', 'تحصیل در دانشگاه'),
    n('die', 'Bibliothek', 'die Bibliotheken', 'کتابخانه'),
    n('das', 'Wörterbuch', 'die Wörterbücher', 'فرهنگ لغت'),
    n('das', 'Mädchen', 'die Mädchen', 'دختر'),
  ] },
  { id: 'de7', lang: 'de', lv: 3, t: 'سلامتی و دکتر', s: [
    'Seit gestern habe ich Kopfschmerzen und Fieber.',
    'Ich rufe heute Morgen die Arztpraxis an.',
    'Die Ärztin schreibt mir ein Rezept für die Apotheke.',
    'Gesundheit ist wichtiger als Geld.',
  ], w: [
    n('der', 'Kopf', 'die Köpfe', 'سر'),
    n('das', 'Fieber', '', 'تب'),
    n('die', 'Ärztin', 'die Ärztinnen', 'پزشک (زن)'),
    n('der', 'Arzt', 'die Ärzte', 'پزشک (مرد)'),
    n('das', 'Rezept', 'die Rezepte', 'نسخه پزشک'),
    n('die', 'Apotheke', 'die Apotheken', 'داروخانه'),
    n('die', 'Gesundheit', '', 'سلامتی'),
    n('der', 'Termin', 'die Termine', 'وقت ملاقات'),
  ] },

  /* ---------- English ---------- */
  { id: 'en1', lang: 'en', lv: 1, t: 'خودم را معرفی می‌کنم', s: [
    'My name is Ali and I live in Tehran.',
    'I have one brother and two sisters.',
    'We often visit our grandparents on Fridays.',
    'My favorite color is blue.',
  ], w: [
    e('brother', 'برادر'), e('sister', 'خواهر'), e('grandparents', 'پدربزرگ و مادربزرگ'), e('favorite', 'مورد علاقه'),
    e('color', 'رنگ'), e('neighbor', 'همسایه'), e('family', 'خانواده'), e('friend', 'دوست'),
  ] },
  { id: 'en2', lang: 'en', lv: 1, t: 'یک روز معمولی', s: [
    'I wake up early and drink a cup of tea.',
    'Then I walk to school with my friend.',
    'In the afternoon we play football in the park.',
    "I usually go to bed at eleven o'clock.",
  ], w: [
    e('early', 'زود'), e('cup', 'فنجان'), e('school', 'مدرسه'), e('afternoon', 'بعدازظهر'),
    e('usually', 'معمولاً'), e('tomorrow', 'فردا'), e('breakfast', 'صبحانه'), e('weather', 'آب‌وهوا'),
  ] },
  { id: 'en3', lang: 'en', lv: 2, t: 'حرف‌های بی‌صدا', s: [
    "I know the answer, but I can't write it.",
    'She climbed the hill and took a photo of the castle.',
    'Listen carefully to the whole sentence.',
    'He cut the bread with a sharp knife.',
  ], w: [
    e('know', 'دانستن'), e('answer', 'جواب'), e('write', 'نوشتن'), e('climb', 'بالا رفتن'),
    e('castle', 'قلعه'), e('listen', 'گوش دادن'), e('whole', 'کامل، همه'), e('knife', 'چاقو'),
  ] },
  { id: 'en4', lang: 'en', lv: 2, t: 'سفر', s: [
    'Our flight to London was delayed by two hours.',
    'We stayed in a small hotel near the station.',
    'The receptionist gave us a map of the city.',
    'I bought a souvenir for my mother.',
  ], w: [
    e('flight', 'پرواز'), e('delayed', 'با تأخیر'), e('hotel', 'هتل'), e('station', 'ایستگاه'),
    e('receptionist', 'مسئول پذیرش'), e('souvenir', 'سوغاتی'), e('luggage', 'بار، چمدان‌ها'), e('journey', 'سفر'),
  ] },
  { id: 'en5', lang: 'en', lv: 3, t: 'کلمه‌های دردسرساز', s: [
    'It is necessary to receive the letter before Wednesday.',
    'I believe the government will change the rule.',
    'We definitely need more information about the environment.',
    'Her business was successful in February.',
  ], w: [
    e('necessary', 'لازم'), e('receive', 'دریافت کردن'), e('Wednesday', 'چهارشنبه'), e('believe', 'باور داشتن'),
    e('government', 'دولت'), e('definitely', 'قطعاً'), e('environment', 'محیط زیست'), e('business', 'کسب‌وکار'),
  ] },
];

// Every word of one language, each with a stable key for the review boxes.
export function wordsOf(lang, lessonId) {
  const out = [];
  for (const l of LESSONS) {
    if (l.lang !== lang || (lessonId && l.id !== lessonId)) continue;
    for (const w of l.w) {
      const full = w.a ? w.a + ' ' + w.w : w.w;
      const re = new RegExp('(^|[^a-zäöüß])' + w.w + '(e|n|en|s|ed|er)?([^a-zäöüß]|$)', 'i');
      const ex = l.s.find((s) => re.test(s)) || '';
      out.push({ ...w, full, key: lang + ':' + full, lesson: l.id, ex });
    }
  }
  return out;
}
