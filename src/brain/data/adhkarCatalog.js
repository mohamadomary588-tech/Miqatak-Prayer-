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
    id: "after-allahumma-anta-salam",
    category: "afterPrayer",
    arabic:
      "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    transliteration: "Allahumma Antas-Salamu wa minkas-salam, tabarakta ya Dhal-Jalali wal-Ikram",
    meaning: {
      en: "Recited once right after the three Istighfar, affirming Allah as the Source of Peace and blessing the Possessor of Majesty and Honor.",
      ar: "يُقال مرة واحدة عقب الاستغفار ثلاثًا بعد السلام من الفريضة.",
    },
    target: 1,
    source: { en: "Sahih Muslim", ar: "صحيح مسلم" },
  },
  {
    id: "after-la-mania",
    category: "afterPrayer",
    arabic:
      "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ",
    transliteration: "La ilaha illAllahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ala kulli shay'in qadir, Allahumma la mani'a lima a'tayt, wa la mu'tiya lima mana't, wa la yanfa'u dhal-jaddi minkal-jadd",
    meaning: {
      en: "Declaring Allah’s sole right to worship and absolute decree—none can withhold what He grants, none can grant what He withholds, and worldly status benefits no one against Him.",
      ar: "التهليل والإقرار بأن الأمر والمنع والعطاء بيد الله وحده، ولا ينفع ذا الغنى والجاه غناه دون طاعة الله.",
    },
    target: 1,
    source: { en: "Sahih al-Bukhari & Muslim", ar: "متفق عليه" },
  },
  {
    id: "after-la-hawla-tahlil",
    category: "afterPrayer",
    arabic:
      "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ، وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَٰهَ إِلَّا اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ",
    transliteration: "La ilaha illAllahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ala kulli shay'in qadir, la hawla wa la quwwata illa billah, la ilaha illAllah, wa la na'budu illa iyyah, lahun-ni'matu wa lahul-fadlu wa lahuth-thana'ul-hasan, la ilaha illAllahu mukhlisina lahud-dina wa law karihal-kafirun",
    meaning: {
      en: "Affirming total reliance on Allah’s power, attributing every blessing, favor, and worthy praise to Him, and dedicating worship sincerely to Him alone.",
      ar: "التهليل والحوقلة والاعتراف لله وحده بالنعمة والفضل والثناء الحسن وإخلاص الدين له.",
    },
    target: 1,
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
  {
    id: "after-surah-ikhlas",
    category: "afterPrayer",
    arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ",
    transliteration: "qul huwa l-lahu aḥadun, al-lahu l-ṣamadu, lam yalid walam yūlad, walam yakun lahu kufuwan aḥadun",
    meaning: {
      en: "Surah Al-Ikhlas affirming Allah’s absolute oneness and self-sufficiency—recited once after every obligatory prayer, and three times after Fajr and Maghrib.",
      ar: "سورة الإخلاص — تُقرأ مرة بعد كل صلاة مكتوبة، وثلاث مرات بعد الفجر والمغرب.",
    },
    target: 1,
    source: {
      en: "Quran 112:1–4 · Sunan Abi Dawud (Sahih)",
      ar: "سورة الإخلاص (١–٤) · سنن أبي داود (صحيح)",
    },
  },
  {
    id: "after-surah-falaq",
    category: "afterPrayer",
    arabic: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ",
    transliteration: "qul aʿūdhu birabbi l-falaqi, min sharri mā khalaqa, wamin sharri ghāsiqin idhā waqaba, wamin sharri l-nafāthāti fī l-ʿuqadi, wamin sharri ḥāsidin idhā ḥasada",
    meaning: {
      en: "Surah Al-Falaq seeking refuge in the Lord of daybreak—recited once after every obligatory prayer, and three times after Fajr and Maghrib.",
      ar: "سورة الفلق — تُقرأ مرة بعد كل صلاة مكتوبة، وثلاث مرات بعد الفجر والمغرب.",
    },
    target: 1,
    source: {
      en: "Quran 113:1–5 · Sunan Abi Dawud (Sahih)",
      ar: "سورة الفلق (١–٥) · سنن أبي داود (صحيح)",
    },
  },
  {
    id: "after-surah-nas",
    category: "afterPrayer",
    arabic: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ",
    transliteration: "qul aʿūdhu birabbi l-nāsi, maliki l-nāsi, ilāhi l-nāsi, min sharri l-waswāsi l-khanāsi, alladhī yuwaswisu fī ṣudūri l-nāsi, mina l-jinati wal-nāsi",
    meaning: {
      en: "Surah An-Nas seeking refuge in the Lord, Sovereign, and God of humanity—recited once after every obligatory prayer, and three times after Fajr and Maghrib.",
      ar: "سورة الناس — تُقرأ مرة بعد كل صلاة مكتوبة، وثلاث مرات بعد الفجر والمغرب.",
    },
    target: 1,
    source: {
      en: "Quran 114:1–6 · Sunan Abi Dawud (Sahih)",
      ar: "سورة الناس (١–٦) · سنن أبي داود (صحيح)",
    },
  },
  {
    id: "after-ayat-kursi",
    category: "afterPrayer",
    arabic: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    transliteration: "al-lahu lā ilāha illā huwa l-ḥayu l-qayūmu lā takhudhuhu sinatun walā nawmun lahu mā fī l-samāwāti wamā fī l-arḍi man dhā alladhī yashfaʿu ʿindahu illā bi-idh'nihi yaʿlamu mā bayna aydīhim wamā khalfahum walā yuḥīṭūna bishayin min ʿil'mihi illā bimā shāa wasiʿa kur'siyyuhu l-samāwāti wal-arḍa walā yaūduhu ḥif'ẓuhumā wahuwa l-ʿaliyu l-ʿaẓīmu",
    meaning: {
      en: "Ayat al-Kursi (Al-Baqarah 2:255), the greatest verse of the Quran—recited once following every obligatory prayer.",
      ar: "آية الكرسي (البقرة: ٢٥٥) — تُقرأ مرة واحدة دبر كل صلاة مكتوبة.",
    },
    target: 1,
    source: {
      en: "Quran 2:255 · al-Nasa'i al-Kubra (Sahih)",
      ar: "البقرة: ٢٥٥ · السنن الكبرى للنسائي (صحيح)",
    },
  },
  {
    id: "after-tahlil-yuhyi-yumit",
    category: "afterPrayer",
    arabic:
      "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration: "La ilaha illAllahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, yuhyi wa yumitu wa Huwa ala kulli shay'in qadir",
    meaning: {
      en: "Affirming Allah’s sole sovereignty, praise, and power over life and death—recited ten times specifically after Fajr and Maghrib prayers.",
      ar: "التهليل والإقرار بأن الإحياء والإماتة بيد الله وحده — يُقال عشر مرات بعد صلاتي الفجر والمغرب.",
    },
    target: 10,
    source: {
      en: "Jami' at-Tirmidhi & Ahmad (Grading discussed; Fajr & Maghrib)",
      ar: "سنن الترمذي وأحمد (مختلف في إسناده؛ بعد الفجر والمغرب)",
    },
  },
  {
    id: "after-ilman-nafian",
    category: "afterPrayer",
    arabic:
      "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    transliteration: "Allahumma inni as'aluka ilman nafi'an, wa rizqan tayyiban, wa amalan mutaqabbalan",
    meaning: {
      en: "Asking Allah for beneficial knowledge, lawful and wholesome provision, and accepted deeds—recited once after finishing the Fajr prayer.",
      ar: "سؤال الله العلم النافع والرزق الطيب والعمل المتقبل — يُقال مرة واحدة بعد السلام من صلاة الفجر.",
    },
    target: 1,
    source: {
      en: "Sunan Ibn Majah (After Fajr; graded Hasan/Sahih by several scholars)",
      ar: "سنن ابن ماجه (بعد الفجر؛ صحّحه وحسّنه جمع من أهل العلم)",
    },
  },

  // Morning Adhkar
  // --- Expanded Morning Adhkar (Net-New Additions; Existing: morning-tasbih, morning-rida, morning-hasbi) ---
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
    id: "morning-kufr-faqr",
    category: "morning",
    arabic:
      "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَٰهَ إِلَّا أَنْتَ",
    transliteration:
      "Allahumma inni a'udhu bika minal-kufri wal-faqr, Allahumma inni a'udhu bika min adhabil-qabr, la ilaha illa Anta",

    meaning: {
      en: "Seeking Allah’s protection three times each morning from disbelief, poverty, and the torment of the grave while affirming His oneness.",
      ar: "الاستعاذة بالله ثلاث مرات صباحًا من الكفر والفقر وعذاب القبر مع إقرار التوحيد.",
    },
    target: 3,
    source: {
      en: "Sunan Abi Dawud & al-Nasa'i (Graded Hasan)",
      ar: "سنن أبي داود والنسائي (حسّنه جمع من أهل العلم)",
    },
  },
  {
    id: "morning-kalimat-tammat",
    category: "morning",
    arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    transliteration: "A'udhu bi-kalimatillahit-tammati min sharri ma khalaq",

    meaning: {
      en: "Seeking refuge three times in Allah’s complete words from the harm of all He created (primarily narrated for evening and travel stops, and often recited in the morning as well).",
      ar: "الاستعاذة بكلمات الله التامات ثلاث مرات من شر المخلوقات (وردت أصلاً للمساء والنزول في منزل، ويذكرها كثيرون صباحًا أيضًا).",
    },
    target: 3,
    source: {
      en: "Sahih Muslim (Evening-primary context)",
      ar: "صحيح مسلم (أصلها في المساء والنزول)",
    },
  },
  {
    id: "morning-afw-afiyah",
    category: "morning",
    arabic:
      "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
    transliteration:
      "Allahumma inni as'alukal-afwa wal-afiyata fid-dunya wal-akhirah, Allahumma inni as'alukal-afwa wal-afiyata fi dini wa dunyaya wa ahli wa mali, Allahummastur awrati wa amin raw'ati, Allahummahfazni min bayni yadayya wa min khalfi wa an yamini wa an shimali wa min fawqi, wa a'udhu bi-azamatika an ughtala min tahti",

    meaning: {
      en: "Comprehensive morning supplication asking Allah for pardon and wellbeing in religion, worldly affairs, family, and wealth, along with calm and protection from every direction.",
      ar: "دعاء جامع لطلب العفو والعافية في الدين والدنيا والأهل والمال والستر والأمن والحفظ من كل الجهات.",
    },
    target: 1,
    source: {
      en: "Sunan Abi Dawud & Ibn Majah (Sahih)",
      ar: "سنن أبي داود وابن ماجه (صحيح)",
    },
  },
  {
    id: "morning-alim-ghayb",
    category: "morning",
    arabic:
      "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ",
    transliteration:
      "Allahumma alimal-ghaybi wash-shahadati fatiras-samawati wal-ard, rabba kulli shay'in wa malikah, ashhadu an la ilaha illa Anta, a'udhu bika min sharri nafsi wa min sharrish-shaytani wa shirkih, wa an aqtarifa ala nafsi su'an aw ajurrahu ila muslim",

    meaning: {
      en: "Addressing the Knower of the unseen and seen, Creator of the heavens and earth, and seeking protection from one’s own evil, Shaytan’s misguidance, and harming oneself or any Muslim.",
      ar: "التوسل بعالم الغيب والشهادة فاطر السماوات والأرض والاستعاذة من شر النفس والشيطان ومن أذى النفس أو أي مسلم.",
    },
    target: 1,
    source: {
      en: "Sunan Abi Dawud & al-Tirmidhi (Sahih)",
      ar: "سنن أبي داود والترمذي (صحيح)",
    },
  },
  {
    id: "morning-bismillah-la-yadurr",
    category: "morning",
    arabic:
      "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ",
    transliteration:
      "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-Alim",

    meaning: {
      en: "Invoking Allah’s Name three times each morning so nothing on earth or in the heavens can bring harm, trusting in the All-Hearing, All-Knowing.",
      ar: "التحصن باسم الله ثلاث مرات صباحًا لئلا يضر شيء في الأرض ولا في السماء، توكلاً على السميع العليم.",
    },
    target: 3,
    source: {
      en: "Sunan Abi Dawud & al-Tirmidhi (Sahih)",
      ar: "سنن أبي داود والترمذي (صحيح)",
    },
  },
  {
    id: "morning-subhanallah-adad",
    category: "morning",
    arabic:
      "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ",
    transliteration:
      "SubhanAllahi wa bihamdih, adada khalqih, wa rida nafsih, wa zinata arshih, wa midada kalimatih",

    meaning: {
      en: "Multiplying praise and glorification of Allah three times in the morning by the measure of His creation, His pleasure, the weight of His Throne, and the ink of His words.",
      ar: "تسبيح الله وحمده ثلاث مرات صباحًا بأعظم الموازين: عدد الخلق ورضا نفسه وزنة عرشه ومداد كلماته.",
    },
    target: 3,
    source: {
      en: "Sahih Muslim",
      ar: "صحيح مسلم",
    },
  },
  {
    id: "morning-ya-hayyu",
    category: "morning",
    arabic:
      "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
    transliteration:
      "Ya Hayyu ya Qayyumu bi-rahmatika astaghith, aslih li sha'ni kullah, wa la takilni ila nafsi tarfata ayn",

    meaning: {
      en: "Calling upon the Ever-Living, Self-Sustaining for mercy to set all affairs right and asking never to be left to oneself even for an instant.",
      ar: "الاستغاثة برحمة الحي القيوم لإصلاح الشأن كله وعدم التوكل على النفس طرفة عين.",
    },
    target: 1,
    source: {
      en: "al-Nasa'i & al-Mustadrak (Graded Hasan)",
      ar: "النسائي والمستدرك (حسّنه جمع من أهل العلم)",
    },
  },
  {
    id: "morning-asbahna-mulk",
    category: "morning",
    arabic:
      "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَٰذَا الْيَوْمِ فَتْحَهُ وَنَصْرَهُ وَنُورَهُ وَبَرَكَتَهُ وَهُدَاهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهِ وَشَرِّ مَا بَعْدَهُ",
    transliteration:
      "Asbahna wa asbahal-mulku lillahi Rabbil-alamin, Allahumma inni as'aluka khayra hadhal-yawmi fathahu wa nasrahu wa nurahu wa barakatahu wa hudah, wa a'udhu bika min sharri ma fihi wa sharri ma ba'dah",

    meaning: {
      en: "Entering the morning affirming dominion belongs to Allah, Lord of the worlds, asking for the day’s goodness, opening, victory, light, blessing, and guidance, and seeking refuge from its evil.",
      ar: "استقبال الصباح بالإقرار بأن الملك لله رب العالمين وسؤال خير اليوم وفتحه ونصره ونوره وبركته وهداه والاستعاذة من شره.",
    },
    target: 1,
    source: {
      en: "Sunan Abi Dawud (Chain debated among scholars)",
      ar: "سنن أبي داود (في سنده كلام لأهل العلم)",
    },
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

  {
    id: "evening-afw-afiyah",
    category: "evening",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
    transliteration: "Allahumma inni as'alukal-afwa wal-afiyata fid-dunya wal-akhirah, Allahumma inni as'alukal-afwa wal-afiyata fi dini wa dunyaya wa ahli wa mali, Allahummastur awrati wa amin raw'ati, Allahummahfazni min bayni yadayya wa min khalfi wa an yamini wa an shimali wa min fawqi, wa a'udhu bi-azamatika an ughtala min tahti",
    meaning: {
      en: "Comprehensive evening supplication asking Allah for pardon and wellbeing in religion, worldly affairs, family, and wealth, along with calm and protection from every direction.",
      ar: "دعاء جامع مساءً لطلب العفو والعافية في الدين والدنيا والأهل والمال والستر والأمن والحفظ من كل الجهات.",
    },
    target: 1,
    source: {
      en: "Sunan Abi Dawud & Ibn Majah (Sahih)",
      ar: "سنن أبي داود وابن ماجه (صحيح)",
    },
  },
  {
    id: "evening-alim-ghayb",
    category: "evening",
    arabic: "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ",
    transliteration: "Allahumma alimal-ghaybi wash-shahadati fatiras-samawati wal-ard, rabba kulli shay'in wa malikah, ashhadu an la ilaha illa Anta, a'udhu bika min sharri nafsi wa min sharrish-shaytani wa shirkih, wa an aqtarifa ala nafsi su'an aw ajurrahu ila muslim",
    meaning: {
      en: "Addressing the Knower of the unseen and seen, Creator of the heavens and earth, and seeking evening protection from one's own evil, Shaytan's misguidance, and harming oneself or any Muslim.",
      ar: "التوسل بعالم الغيب والشهادة فاطر السماوات والأرض والاستعاذة مساءً من شر النفس والشيطان ومن أذى النفس أو أي مسلم.",
    },
    target: 1,
    source: {
      en: "Sunan Abi Dawud & al-Tirmidhi (Sahih)",
      ar: "سنن أبي داود والترمذي (صحيح)",
    },
  },
  {
    id: "evening-bismillah-la-yadurr",
    category: "evening",
    arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ",
    transliteration: "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-Alim",
    meaning: {
      en: "Invoking Allah's Name three times each evening so nothing on earth or in the heavens can bring harm, trusting in the All-Hearing, All-Knowing.",
      ar: "التحصن باسم الله ثلاث مرات مساءً لئلا يضر شيء في الأرض ولا في السماء، توكلاً على السميع العليم.",
    },
    target: 3,
    source: {
      en: "Sunan Abi Dawud & al-Tirmidhi (Sahih)",
      ar: "سنن أبي داود والترمذي (صحيح)",
    },
  },
  {
    id: "evening-rida",
    category: "evening",
    arabic: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ نَبِيًّا",
    transliteration: "Raditu billahi rabban, wa bil-Islami dinan, wa bi-Muhammadin nabiyya",
    meaning: {
      en: "Affirming contentment with Allah as Lord, Islam as faith, and Muhammad as Prophet three times in the evening.",
      ar: "إقرار بالرضا بالله ربًّا وبالإسلام دينًا وبمحمد نبيًّا ثلاث مرات مساءً.",
    },
    target: 3,
    source: {
      en: "Sunan Abi Dawud & Ahmad (Graded Hasan by several scholars)",
      ar: "سنن أبي داود وأحمد (حسّنه جمع من أهل العلم)",
    },
  },
  {
    id: "evening-subhanallah-adad",
    category: "evening",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ",
    transliteration: "SubhanAllahi wa bihamdih, adada khalqih, wa rida nafsih, wa zinata arshih, wa midada kalimatih",
    meaning: {
      en: "Multiplying praise and glorification of Allah three times by the measure of His creation, pleasure, Throne, and words (primarily narrated for morning, and often recited in the evening as well).",
      ar: "تسبيح الله وحمده ثلاث مرات بأعظم الموازين (وردت أصلاً في الصباح، ويذكرها كثيرون مساءً أيضًا).",
    },
    target: 3,
    source: {
      en: "Sahih Muslim (Morning-primary context)",
      ar: "صحيح مسلم (أصلها في الصباح)",
    },
  },
  {
    id: "evening-ya-hayyu",
    category: "evening",
    arabic: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
    transliteration: "Ya Hayyu ya Qayyumu bi-rahmatika astaghith, aslih li sha'ni kullah, wa la takilni ila nafsi tarfata ayn",
    meaning: {
      en: "Calling upon the Ever-Living, Self-Sustaining in the evening for mercy to set all affairs right and asking never to be left to oneself even for an instant.",
      ar: "الاستغاثة برحمة الحي القيوم مساءً لإصلاح الشأن كله وعدم التوكل على النفس طرفة عين.",
    },
    target: 1,
    source: {
      en: "al-Nasa'i & al-Mustadrak (Graded Hasan)",
      ar: "النسائي والمستدرك (حسّنه جمع من أهل العلم)",
    },
  },
  {
    id: "evening-tahlil-100",
    category: "evening",
    arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration: "La ilaha illAllahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ala kulli shay'in qadir",
    meaning: {
      en: "Affirming Allah's sole right to worship, dominion, praise, and power over all things—narrated as a daily hundred-fold remembrance.",
      ar: "التهليل والإقرار بالملك والحمد والقدرة لله وحده، من أذكار اليوم المأثورة مئة مرة.",
    },
    target: 100,
    source: {
      en: "Sahih al-Bukhari & Muslim",
      ar: "متفق عليه",
    },
  },
  {
    id: "evening-amsayna-mulk",
    category: "evening",
    arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَٰذِهِ اللَّيْلَةِ فَتْحَهَا وَنَصْرَهَا وَنُورَهَا وَبَرَكَتَهَا وَهُدَاهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهَا وَشَرِّ مَا بَعْدَهَا",
    transliteration: "Amsayna wa amsal-mulku lillahi Rabbil-alamin, Allahumma inni as'aluka khayra hadhihil-laylati fathaha wa nasraha wa nuraha wa barakataha wa hudaha, wa a'udhu bika min sharri ma fiha wa sharri ma ba'daha",
    meaning: {
      en: "Entering the evening affirming dominion belongs to Allah, Lord of the worlds, asking for the night's goodness, opening, victory, light, blessing, and guidance, and seeking refuge from its evil.",
      ar: "استقبال المساء بالإقرار بأن الملك لله رب العالمين وسؤال خير هذه الليلة وفتحها ونصرها ونورها وبركتها وهداها والاستعاذة من شرها.",
    },
    target: 1,
    source: {
      en: "Sunan Abi Dawud (Chain debated among scholars)",
      ar: "سنن أبي داود (في سنده كلام لأهل العلم)",
    },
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
  {
    id: "sleep-bismika-rabbi",
    category: "sleep",
    arabic: "بِاسْمِكَ رَبِّ وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، إِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ",
    transliteration: "Bismika Rabbi Wada`tu Janbi wa bika arfa'uhu, In amsakta nafsi farhamha wa in arsaltaha fahfazha bima tahfazu bihi ibadakas-salihin",
    meaning: {
      en: "Laying one's side down in Allah's Name, asking for mercy if He takes the soul during sleep and for the protection granted to His righteous servants if He returns it.",
      ar: "الاضطجاع على الشق الأيمن باسم الله، وسؤاله الرحمة إن قُبضت النفس والحفظ بما يحفظ به عباده الصالحين إن أُرسلت.",
    },
    target: 1,
    source: {
      en: "Sahih al-Bukhari & Muslim",
      ar: "متفق عليه",
    },
  },
  {
    id: "sleep-khalaqta-nafsi",
    category: "sleep",
    arabic: "للَّهُمَّ خَلَقْتَ نَفْسِي وَأَنْتَ تَوَفَّاهَا لَكَ مَمَاتُهَا وَمَحْيَاهَا إِنْ أَحْيَيْتَهَا فَاحْفَظْهَا وَإِنْ أَمَتَّهَا فَاغْفِرْ لَهَا اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ",
    transliteration: "O Allah, Thou created my being and it is for Thee to take it to its ultimate goal. And its death and life is due to Thee, and if Thou givest it life, safeguard it; and if Thou bringst death, grant it pardon. O Allah, I beg of Thee safety",
    meaning: {
      en: "Acknowledging Allah as the Creator and Taker of the soul, asking Him to protect it if He grants it life, forgive it if He takes it, and grant complete wellbeing.",
      ar: "الإقرار بأن الله خلق النفس وهو يتوفاها وله مماتها ومحياها، وسؤاله حفظها أو مغفرتها والعافية.",
    },
    target: 1,
    source: {
      en: "Sahih Muslim",
      ar: "صحيح مسلم",
    },
  },
  {
    id: "sleep-qini-adhabak",
    category: "sleep",
    arabic: "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ",
    transliteration: "O Allah, guard me from Thy punishment on the day when Thou raisest up Thy servants",
    meaning: {
      en: "Seeking Allah's protection three times from His punishment on the Day He resurrects His servants, recited when placing the right hand beneath the cheek.",
      ar: "الاستعاذة بالله ثلاث مرات من عذابه يوم يبعث عباده عند وضع اليد اليمنى تحت الخد للنوم.",
    },
    target: 3,
    source: {
      en: "Sunan Abi Dawud & al-Tirmidhi (Sahih)",
      ar: "سنن أبي داود والترمذي (صحيح)",
    },
  },
  {
    id: "sleep-bismika-amut",
    category: "sleep",
    arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا وعند الأسْتَيْقَاظَ مِنْ النوم: الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا، وَإِلَيْهِ النُّشُورُ",
    transliteration: "In Your name, O Allah, I die and I live. And upon waking from sleep: Praise be to Allah, Who has given us life after having caused us to die, and to Him is the resurrection",
    meaning: {
      en: "Entrusting sleep and waking to Allah's Name once before resting.",
      ar: "تفويض الموت والحياة باسم الله مرة واحدة عند إرادة النوم.",
    },
    target: 1,
    source: {
      en: "Sahih al-Bukhari & Muslim",
      ar: "متفق عليه",
    },
  },
  {
    id: "sleep-alhamdulillah-atamana",
    category: "sleep",
    arabic: "مْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَكَفَانَا وَآوَانَا فَكَمْ مِمَّنْ لاَ كَافِيَ لَهُ وَلاَ مُئْوِيَ",
    transliteration: "Praise is due to Allah Who fed us, provided us drink, sufficed us and provided us with shelter, for many a people there is none to suffice and none to provide shelter",
    meaning: {
      en: "Praising Allah once upon retiring to bed for providing food, drink, sufficiency, and shelter while reflecting on those who have none.",
      ar: "حمد الله مرة واحدة عند آوى الإنسان إلى فراشه على نعمة الإطعام والسقيا والكفاية والإيواء.",
    },
    target: 1,
    source: {
      en: "Sahih Muslim",
      ar: "صحيح مسلم",
    },
  },
  {
    id: "sleep-alim-ghayb",
    category: "sleep",
    arabic: "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ",
    transliteration: "Allahumma alimal-ghaybi wash-shahadati fatiras-samawati wal-ard, rabba kulli shay'in wa malikah, ashhadu an la ilaha illa Anta, a'udhu bika min sharri nafsi wa min sharrish-shaytani wa shirkih, wa an aqtarifa ala nafsi su'an aw ajurrahu ila muslim",
    meaning: {
      en: "Addressing the Knower of the unseen and seen, Creator of the heavens and earth, and seeking bedtime protection from one's own evil, Shaytan's misguidance, and harming oneself or any Muslim.",
      ar: "التوسل بعالم الغيب والشهادة فاطر السماوات والأرض والاستعاذة عند النوم من شر النفس والشيطان ومن أذى النفس أو أي مسلم.",
    },
    target: 1,
    source: {
      en: "Sunan Abi Dawud & al-Tirmidhi (Sahih)",
      ar: "سنن أبي داود والترمذي (صحيح)",
    },
  },
  {
    id: "sleep-aslamtu-nafsi",
    category: "sleep",
    arabic: "اللَّهُمَّ أَسْلَمْتُ وَجْهِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لاَ مَلْجَأَ وَلاَ مَنْجَا مِنْكَ إِلاَّ إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ",
    transliteration: "Allahumma aslamtu wajhi ilaika, wa fawwadtu 'amri ilaika wa alja'tu dhahri ilaika, raghbatan wa rahbatan ilaika, la malja'a wa la manja minka illa ilaika. Amantu bikitabik al-ladhi anzalta wa binabiyyika al-ladhi arsalta",
    meaning: {
      en: "Concluding bedtime remembrance surrendering one's soul, affairs, face, and reliance wholly to Allah in hope and awe, affirming faith in His Book and His Prophet.",
      ar: "دعاء ختام النوم بإسلام النفس وتفويض الأمر وتوجيه الوجه وإلجاء الظهر إلى الله رغبةً ورهبةً، مع الإيمان بكتابه ونبيه.",
    },
    target: 1,
    source: {
      en: "Sahih al-Bukhari & Muslim",
      ar: "متفق عليه",
    },
  },
];
