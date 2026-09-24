/**
 * Recites the Vedic Sankalpam using Browser SpeechSynthesis
 * specifically configured with the voice and cadence of a Sanskrit-aware Male Hindu Priest.
 */

// Common female voice names to filter out when seeking a male priest voice
const FEMALE_VOICE_KEYWORDS = [
  'female', 'neerja', 'heera', 'ananya', 'kalpana', 'komal', 'aditi', 
  'sangeeta', 'swara', 'veena', 'zira', 'hazel', 'samantha', 'karen', 
  'victoria', 'fiona', 'moira', 'tessa', 'siri female', 'kyoko', 'yuri'
];

// Preferred male priest voice identifiers
const MALE_VOICE_KEYWORDS = [
  'male', 'pradeep', 'rishi', 'ravi', 'hemant', 'prabhat', 'madhav', 
  'wavenet-b', 'standard-b', 'wavenet-d', 'standard-d', 'google hindi', 
  'google indian', 'siri male'
];

/**
 * Phonetically optimizes Sanskrit text for natural speech engine pronunciation,
 * ensuring long vowel 'E' pronunciations (samvatsarE, DakshinaayanE, maasE, pakshE)
 * are mapped to standard phonetics like 'ay' and inserting solemn pauses for Vedic priest recitation cadence.
 */
function prepareSanskritChantText(text: string): string {
  if (!text) return '';

  return text
    // Replace trailing/long E's with standard English phonetics 'ay' so speech engines pronounce them as long vowels (not silent or 'ee')
    .replace(/samvatsere/gi, 'sam-vat-sa-ray')
    .replace(/samvatsarE/gi, 'sam-vat-sa-ray')
    .replace(/samvatsara/gi, 'sam-vat-sa-ra')
    .replace(/Dakshinayana ayane/gi, 'Dakshinaayanay')
    .replace(/DakshinaayanE/gi, 'Dakshinaayanay')
    .replace(/Dakshinayane/gi, 'Dakshinaayanay')
    .replace(/Uttarayana ayane/gi, 'Uttaraayanay')
    .replace(/UttaraayanE/gi, 'Uttaraayanay')
    .replace(/Uttarayane/gi, 'Uttaraayanay')
    .replace(/maasE/gi, 'maasay')
    .replace(/maase/gi, 'maasay')
    .replace(/pakshE/gi, 'pakshay')
    .replace(/pakshe/gi, 'pakshay')
    .replace(/vāsarE/gi, 'vaasaray')
    .replace(/vasare/gi, 'vaasaray')
    .replace(/vãsarE/gi, 'vaasaray')
    .replace(/nakshatra-yuktāyām/gi, 'nakshatra yuktaayaam')
    .replace(/nakṣatra-yuktāyām/gi, 'nakshatra yuktaayaam')
    .replace(/nakshatra-yuktayam/gi, 'nakshatra yuktaayaam')
    .replace(/Śubha-thithow/gi, 'Shubha thithow')
    .replace(/śubha-thithau/gi, 'Shubha thithow')
    .replace(/Shri Vishnu Yoga/gi, 'Shree Vishnu Yoga')
    .replace(/Shri Vishnu Karana/gi, 'Shree Vishnu Karana')
    .replace(/Shubha Yoga/gi, 'Shubha Yoga')
    .replace(/Shubha Karana/gi, 'Shubha Karana')
    .replace(/Evanguna/gi, 'Evam-guna')
    .replace(/Visheshena/gi, 'Vi-shay-shay-na')
    .replace(/Vashishtaayam/gi, 'Vashish-taayaam')
    .replace(/Asyaam/gi, 'As-yaam')
    .replace(/Shuba Thithow/gi, 'Shubha thithow')
    .replace(/Shri Bhagavath Agnaya/gi, 'Shree Bhagavad Aagyayaa')
    .replace(/Śrī Bhagavath Agnaya/gi, 'Shree Bhagavad Aagyayaa')
    .replace(/Bhagavath Agnaya/gi, 'Bhagavad Aagyayaa')
    .replace(/Bhagavath/gi, 'Bhagavad')
    .replace(/Agnaya/gi, 'Aagyayaa')
    // Traditional invocations
    .replace(/Hariḥ Oṁ/gi, 'Harih Om...')
    .replace(/Śrīmad/gi, 'Shree-mad')
    .replace(/Śrīman/gi, 'Shree-man')
    .replace(/Shri/gi, 'Shree')
    .replace(/Nārāyaṇa/gi, 'Naaraayana')
    .replace(/Prītyartham/gi, 'Pree-tyar-tham')
    .replace(/Bhagavad-ājñayā/gi, 'Bhagavad Aagyayaa')
    // Convert diacritics to clean phonetics for speech engine reliability across OS/browsers
    .replace(/ā/g, 'aa')
    .replace(/A/g, 'A')
    .replace(/ī/g, 'ee')
    .replace(/ū/g, 'oo')
    .replace(/ś|Ś/g, 'Sh')
    .replace(/ṣ|Ṣ/g, 'sh')
    .replace(/ṁ/g, 'm')
    .replace(/ḥ/g, 'h')
    .replace(/ṛ/g, 'ri')
    .replace(/ñ/g, 'ny')
    .replace(/--/g, ', ')
    .replace(/ - /g, ', ')
    .replace(/\./g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function selectMalePriestVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;

  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;

  // Filter out known female voices
  const isNotFemale = (v: SpeechSynthesisVoice) => {
    const nameLower = v.name.toLowerCase();
    return !FEMALE_VOICE_KEYWORDS.some(kw => nameLower.includes(kw));
  };

  const maleVoices = voices.filter(isNotFemale);

  // Since chant text is in Latin (English) letters, we MUST select an English voice (preferably en-IN for Indian accent).
  // Non-English voices (like hi-IN, ta-IN, sa-IN) will fail to read Latin letters and remain silent.
  
  // 1. First priority: Indian English (en-IN) male voice
  const indianEnglishMale = maleVoices.find(v => {
    const vLang = v.lang.toLowerCase();
    const vName = v.name.toLowerCase();
    const isEnIN = vLang.startsWith('en-in') || vLang.includes('en_in');
    const isExplicitMale = MALE_VOICE_KEYWORDS.some(kw => vName.includes(kw));
    return isEnIN && isExplicitMale;
  });
  if (indianEnglishMale) return indianEnglishMale;

  // 2. Second priority: Any en-IN voice (even if not explicitly marked male, as long as not female)
  const anyIndianEnglish = maleVoices.find(v => {
    const vLang = v.lang.toLowerCase();
    return vLang.startsWith('en-in') || vLang.includes('en_in');
  });
  if (anyIndianEnglish) return anyIndianEnglish;

  // 3. Third priority: Any English (en) male voice (en-US, en-GB, etc.)
  const anyEnglishMale = maleVoices.find(v => {
    const vLang = v.lang.toLowerCase();
    const vName = v.name.toLowerCase();
    const isEn = vLang.startsWith('en');
    const isExplicitMale = MALE_VOICE_KEYWORDS.some(kw => vName.includes(kw));
    return isEn && isExplicitMale;
  });
  if (anyEnglishMale) return anyEnglishMale;

  // 4. Fallback: Any English voice
  const anyEnglish = maleVoices.find(v => v.lang.toLowerCase().startsWith('en'));
  if (anyEnglish) return anyEnglish;

  // 5. Ultimate fallback: Any male voice
  const anyMale = maleVoices.find(v => {
    const vName = v.name.toLowerCase();
    return MALE_VOICE_KEYWORDS.some(kw => vName.includes(kw));
  });
  if (anyMale) return anyMale;

  return maleVoices[0] || voices[0] || null;
}

export function speakSankalpam(
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (err: unknown) => void
): () => void {
  if (!('speechSynthesis' in window)) {
    console.warn('SpeechSynthesis is not supported in this environment.');
    if (onError) onError('SpeechSynthesis is not supported');
    return () => {};
  }

  // Cancel any ongoing speech
  try {
    window.speechSynthesis.cancel();
  } catch (e) {
    // ignore
  }

  const chantText = prepareSanskritChantText(text);
  const utterance = new SpeechSynthesisUtterance(chantText);

  // Configure acoustic characteristics for a Sanskrit Male Hindu Priest:
  // - Rate: 0.80 for solemn, deliberate Vedic chanting tempo
  // - Pitch: 0.88 for a deep male priest voice tone
  // - Volume: 1.0
  utterance.rate = 0.80;
  utterance.pitch = 0.88;
  utterance.volume = 1.0;

  let hasStarted = false;

  const startSpeech = () => {
    if (hasStarted) return;
    hasStarted = true;

    try {
      const priestVoice = selectMalePriestVoice();
      if (priestVoice) {
        utterance.voice = priestVoice;
        utterance.lang = priestVoice.lang;
      } else {
        utterance.lang = 'en-IN';
      }

      utterance.onstart = () => {
        if (onStart) onStart();
      };

      utterance.onend = () => {
        if (onEnd) onEnd();
      };

      utterance.onerror = (evt) => {
        console.error('SpeechSynthesis utterance error:', evt);
        if (onError) onError(evt);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Failed to trigger speech:', err);
      if (onError) onError(err);
    }
  };

  // Brief delay after cancel() to ensure browser speech engine is ready
  setTimeout(() => {
    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      startSpeech();
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.onvoiceschanged = null;
        startSpeech();
      };
      // Guaranteed fallback if onvoiceschanged doesn't fire
      setTimeout(() => startSpeech(), 150);
    }
  }, 50);

  // Return cancel function
  return () => {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      // ignore
    }
  };
}

