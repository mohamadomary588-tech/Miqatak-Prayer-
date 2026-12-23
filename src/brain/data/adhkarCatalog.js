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
