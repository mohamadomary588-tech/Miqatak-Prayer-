export const TASBIH_PRESETS = [
  {
    id: "subhanallah",
    arabic: "سُبْحَانَ اللَّهِ",
    transliteration: "SubhanAllah",
    meaning: {
      en: "Glory and perfection belong to Allah.",
      ar: "تنزيه الله تعالى عن كل نقص.",
    },
    defaultTarget: 33,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "alhamdulillah",
    arabic: "الْحَمْدُ لِلَّهِ",
    transliteration: "Alhamdulillah",
    meaning: {
      en: "All praise and gratitude belong to Allah.",
      ar: "الثناء والشكر الكامل لله تعالى.",
    },
    defaultTarget: 33,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "allahuakbar",
    arabic: "اللَّهُ أَكْبَرُ",
    transliteration: "Allahu Akbar",
    meaning: {
      en: "Allah is greater than everything.",
      ar: "الله أعظم وأجلّ من كل شيء.",
    },
    defaultTarget: 34,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "tahlil",
    arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ",
    transliteration: "La ilaha illAllahu wahdahu la sharika lah",
    meaning: {
      en: "None has the right to be worshipped except Allah alone, without partner.",
      ar: "إفراد الله تعالى بالعبودية والوحدانية.",
    },
    defaultTarget: 100,
    source: { en: "Sahih al-Bukhari & Muslim", ar: "متفق عليه" },
  },
  {
    id: "istighfar",
    arabic: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
    transliteration: "Astaghfirullaha al-Azim wa atubu ilayh",
    meaning: {
      en: "I seek forgiveness from Allah the Almighty and turn back to Him.",
      ar: "طلب المغفرة والإنابة إلى الله تعالى.",
    },
    defaultTarget: 100,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "salawat",
    arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    transliteration: "Allahumma salli wa sallim ala nabiyyina Muhammad",
    meaning: {
      en: "O Allah, send blessings and peace upon our Prophet Muhammad.",
      ar: "الصلاة والسلام على النبي محمد صلى الله عليه وسلم.",
    },
    defaultTarget: 10,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
];

export const ADHKAR_CATEGORIES = [
  { id: "afterPrayer", labelKey: "tasbihPage.adhkar.categories.afterPrayer" },
  { id: "morning", labelKey: "tasbihPage.adhkar.categories.morning" },
  { id: "evening", labelKey: "tasbihPage.adhkar.categories.evening" },
  { id: "sleep", labelKey: "tasbihPage.adhkar.categories.sleep" },
];

export const ADHKAR_ITEMS = [
  // After Obligatory Prayer
  {
    id: "after-istighfar",
    category: "afterPrayer",
    arabic: "أَسْتَغْفِرُ اللَّهَ",
    transliteration: "Astaghfirullah",
    meaning: {
      en: "Recited three times immediately upon finishing obligatory prayer to ask Allah for forgiveness.",
      ar: "يُقال ثلاثًا فور السلام من الصلاة المكتوبة.",
    },
    target: 3,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "after-subhanallah",
    category: "afterPrayer",
    arabic: "سُبْحَانَ اللَّهِ",
    transliteration: "SubhanAllah",
    meaning: {
      en: "Glorifying Allah thirty-three times following each obligatory prayer.",
      ar: "التسبيح ثلاثًا وثلاثين مرة دبر كل صلاة مكتوبة.",
    },
    target: 33,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "after-alhamdulillah",
    category: "afterPrayer",
    arabic: "الْحَمْدُ لِلَّهِ",
    transliteration: "Alhamdulillah",
    meaning: {
      en: "Praising Allah thirty-three times following each obligatory prayer.",
      ar: "التحميد ثلاثًا وثلاثين مرة دبر كل صلاة مكتوبة.",
    },
    target: 33,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "after-allahuakbar",
    category: "afterPrayer",
    arabic: "اللَّهُ أَكْبَرُ",
    transliteration: "Allahu Akbar",
    meaning: {
      en: "Magnifying Allah thirty-three times, completing the ninety-nine remembrances before the closing Tahlil.",
      ar: "التكبير ثلاثًا وثلاثين مرة، ثم تمام المئة بالتهليل.",
    },
    target: 33,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },

  // Morning Adhkar
  {
    id: "morning-tasbih",
    category: "morning",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahi wa bihamdih",
    meaning: {
      en: "Morning glorification pairing Allah’s transcendence with heartfelt praise.",
      ar: "من أذكار الصباح المأثورة مئة مرة.",
    },
    target: 100,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "morning-rida",
    category: "morning",
    arabic:
      "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ نَبِيًّا",
    transliteration:
      "Raditu billahi rabban, wa bil-Islami dinan, wa bi-Muhammadin nabiyya",
    meaning: {
      en: "Affirming contentment with Allah as Lord, Islam as faith, and Muhammad as Prophet.",
      ar: "إقرار بالرضا بالله ربًّا وبالإسلام دينًا وبمحمد نبيًّا ثلاث مرات صباحًا.",
    },
    target: 3,
    source: { en: "Sunan Abi Dawud", ar: "سنن أبي داود" },
  },
  {
    id: "morning-hasbi",
    category: "morning",
    arabic:
      "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
    transliteration:
      "HasbiyAllahu la ilaha illa Huwa, alayhi tawakkaltu wa Huwa Rabbul-Arshil-Azim",
    meaning: {
      en: "Placing complete reliance on Allah alone, Lord of the Mighty Throne, seven times in the morning.",
      ar: "التوكل الكامل على الله سبع مرات في الصباح.",
    },
    target: 7,
    source: { en: "Sunan Abi Dawud", ar: "سنن أبي داود" },
  },

  // Evening Adhkar
  {
    id: "evening-tasbih",
    category: "evening",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahi wa bihamdih",
    meaning: {
      en: "Evening glorification and praise of Allah, closing the day with remembrance.",
      ar: "من أذكار المساء المأثورة مئة مرة.",
    },
    target: 100,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "evening-protection",
    category: "evening",
    arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    transliteration: "A’udhu bi-kalimatillahi at-tammati min sharri ma khalaq",
    meaning: {
      en: "Seeking protection through Allah’s perfect words from any harm in creation.",
      ar: "التحصّن بكلمات الله التامات ثلاث مرات في المساء.",
    },
    target: 3,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "evening-hawqala",
    category: "evening",
    arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    transliteration: "La hawla wa la quwwata illa billah",
    meaning: {
      en: "Acknowledging that all strength and capacity to change come solely from Allah.",
      ar: "كنز من كنوز الجنة وذكر عظيم للاستعانة بالله.",
    },
    target: 10,
    source: { en: "Sahih al-Bukhari & Muslim", ar: "متفق عليه" },
  },

  // Before Sleep
  {
    id: "sleep-fatimah-subhan",
    category: "sleep",
    arabic: "سُبْحَانَ اللَّهِ",
    transliteration: "SubhanAllah",
    meaning: {
      en: "First part of the bedtime remembrance taught to Fatimah (may Allah be pleased with her).",
      ar: "التسبيح ثلاثًا وثلاثين مرة عند النوم.",
    },
    target: 33,
    source: { en: "Sahih al-Bukhari & Muslim", ar: "متفق عليه" },
  },
  {
    id: "sleep-fatimah-hamd",
    category: "sleep",
    arabic: "الْحَمْدُ لِلَّهِ",
    transliteration: "Alhamdulillah",
    meaning: {
      en: "Second part of the bedtime remembrance, expressing gratitude before rest.",
      ar: "التحميد ثلاثًا وثلاثين مرة عند النوم.",
    },
    target: 33,
    source: { en: "Sahih al-Bukhari & Muslim", ar: "متفق عليه" },
  },
  {
    id: "sleep-fatimah-takbir",
    category: "sleep",
    arabic: "اللَّهُ أَكْبَرُ",
    transliteration: "Allahu Akbar",
    meaning: {
      en: "Concluding thirty-four magnifications before sleep, completing one hundred.",
      ar: "التكبير أربعًا وثلاثين مرة عند النوم تمام المئة.",
    },
    target: 34,
    source: { en: "Sahih al-Bukhari & Muslim", ar: "متفق عليه" },
  },
];
