/**
 * Alphabet + IPA sound chart (American English, matching the IPA used in the
 * vocabulary data). Example words must exist in src/data/vocabulary – the
 * pages look them up for picture + recorded audio (checked at build time).
 *
 * No runtime imports here: tools/tts/generate.mjs imports this file directly.
 */
import type { Localized } from '../types';

export interface Letter {
  upper: string;
  /** IPA of the letter's name */
  name: string;
  /** Spelling the TTS reads as the letter name ("Bee" → /biː/) */
  say: string;
  /** Example vocabulary word (English, exact) */
  word: string;
  vowel: boolean;
}

export const alphabet: Letter[] = [
  { upper: 'A', name: '/eɪ/', say: 'Ay.', word: 'Apple', vowel: true },
  { upper: 'B', name: '/biː/', say: 'Bee.', word: 'Ball', vowel: false },
  { upper: 'C', name: '/siː/', say: 'See.', word: 'Cat', vowel: false },
  { upper: 'D', name: '/diː/', say: 'Dee.', word: 'Dog', vowel: false },
  { upper: 'E', name: '/iː/', say: 'Ee.', word: 'Egg', vowel: true },
  { upper: 'F', name: '/ef/', say: 'Eff.', word: 'Fish', vowel: false },
  { upper: 'G', name: '/dʒiː/', say: 'Gee.', word: 'Grapes', vowel: false },
  { upper: 'H', name: '/eɪtʃ/', say: 'Aitch.', word: 'Horse', vowel: false },
  { upper: 'I', name: '/aɪ/', say: 'Eye.', word: 'Ice cream', vowel: true },
  { upper: 'J', name: '/dʒeɪ/', say: 'Jay.', word: 'Juice', vowel: false },
  { upper: 'K', name: '/keɪ/', say: 'Kay.', word: 'Kite', vowel: false },
  { upper: 'L', name: '/el/', say: 'El.', word: 'Lion', vowel: false },
  { upper: 'M', name: '/em/', say: 'Em.', word: 'Monkey', vowel: false },
  { upper: 'N', name: '/en/', say: 'En.', word: 'Nose', vowel: false },
  { upper: 'O', name: '/oʊ/', say: 'Oh.', word: 'Octopus', vowel: true },
  { upper: 'P', name: '/piː/', say: 'Pee.', word: 'Pig', vowel: false },
  { upper: 'Q', name: '/kjuː/', say: 'Queue.', word: 'Queen', vowel: false },
  { upper: 'R', name: '/ɑːr/', say: 'Are.', word: 'Rabbit', vowel: false },
  { upper: 'S', name: '/es/', say: 'Ess.', word: 'Sun', vowel: false },
  { upper: 'T', name: '/tiː/', say: 'Tea.', word: 'Tiger', vowel: false },
  { upper: 'U', name: '/juː/', say: 'You.', word: 'Umbrella', vowel: true },
  { upper: 'V', name: '/viː/', say: 'Vee.', word: 'Violin', vowel: false },
  { upper: 'W', name: '/ˈdʌbljuː/', say: 'Double you.', word: 'Watermelon', vowel: false },
  { upper: 'X', name: '/eks/', say: 'Ex.', word: 'X-ray', vowel: false },
  { upper: 'Y', name: '/waɪ/', say: 'Why.', word: 'Yellow', vowel: false },
  { upper: 'Z', name: '/ziː/', say: 'Zee.', word: 'Zebra', vowel: false },
];

export const letterAudio = (l: Letter) => `/audio/alphabet/${l.upper.toLowerCase()}.mp3`;

export interface Phoneme {
  symbol: string;
  /** Example vocabulary word (English, exact) */
  word: string;
  /** Letters in the word that make the sound (first match is highlighted) */
  letters: string;
  tip: Localized;
}

export interface PhonemeGroup {
  id: string;
  title: Localized;
  color: string;
  tint: string;
  phonemes: Phoneme[];
}

export const ipaGroups: PhonemeGroup[] = [
  {
    id: 'short-vowels',
    title: { vi: 'Nguyên âm ngắn', en: 'Short vowels' },
    color: '#2563EB',
    tint: '#DBEAFE',
    phonemes: [
      { symbol: 'ɪ', word: 'Fish', letters: 'i', tip: { vi: 'Âm “i” ngắn, gọn, miệng hơi mở.', en: 'A short, relaxed “i”.' } },
      { symbol: 'e', word: 'Bed', letters: 'e', tip: { vi: 'Giống “e” trong tiếng Việt.', en: 'Like “e” in “bed”.' } },
      { symbol: 'æ', word: 'Cat', letters: 'a', tip: { vi: 'Giữa “a” và “e”, miệng mở rộng sang hai bên.', en: 'Between “a” and “e”, mouth wide open.' } },
      { symbol: 'ʌ', word: 'Duck', letters: 'u', tip: { vi: 'Gần giống “â” ngắn trong tiếng Việt.', en: 'A short, open “uh”.' } },
      { symbol: 'ʊ', word: 'Book', letters: 'oo', tip: { vi: 'Âm “u” ngắn, môi hơi tròn.', en: 'A short “u” with slightly rounded lips.' } },
      { symbol: 'ɑː', word: 'Hot', letters: 'o', tip: { vi: 'Giống “a” trong tiếng Việt, mở miệng to.', en: 'An open “ah” sound.' } },
      { symbol: 'ə', word: 'Banana', letters: 'a', tip: { vi: 'Âm “ơ” rất nhẹ, không nhấn – âm phổ biến nhất!', en: 'A weak “uh” – the most common English sound!' } },
    ],
  },
  {
    id: 'long-vowels',
    title: { vi: 'Nguyên âm dài', en: 'Long vowels' },
    color: '#16A34A',
    tint: '#DCFCE7',
    phonemes: [
      { symbol: 'iː', word: 'Sea', letters: 'ea', tip: { vi: 'Âm “i” kéo dài, miệng cười.', en: 'A long “ee”, smile!' } },
      { symbol: 'uː', word: 'Blue', letters: 'ue', tip: { vi: 'Âm “u” kéo dài, môi tròn.', en: 'A long “oo”, round lips.' } },
      { symbol: 'ɔː', word: 'Dog', letters: 'o', tip: { vi: 'Gần giống “o” trong tiếng Việt, kéo dài.', en: 'A long “aw”.' } },
      { symbol: 'ɝː', word: 'Bird', letters: 'ir', tip: { vi: 'Âm “ơ” kéo dài, cong lưỡi lên.', en: 'A long “ur” with the tongue curled.' } },
    ],
  },
  {
    id: 'diphthongs',
    title: { vi: 'Nguyên âm đôi', en: 'Diphthongs' },
    color: '#F97316',
    tint: '#FFEDD5',
    phonemes: [
      { symbol: 'eɪ', word: 'Cake', letters: 'a', tip: { vi: 'Đọc lướt “ê-i”.', en: 'Glide from “e” to “i”.' } },
      { symbol: 'aɪ', word: 'Kite', letters: 'i', tip: { vi: 'Đọc lướt “a-i” như “ai”.', en: 'Glide from “a” to “i”.' } },
      { symbol: 'ɔɪ', word: 'Boy', letters: 'oy', tip: { vi: 'Đọc lướt “o-i” như “oi”.', en: 'Glide from “o” to “i”.' } },
      { symbol: 'aʊ', word: 'Cow', letters: 'ow', tip: { vi: 'Đọc lướt “a-u” như “ao”.', en: 'Glide from “a” to “u”.' } },
      { symbol: 'oʊ', word: 'Boat', letters: 'oa', tip: { vi: 'Đọc lướt “ô-u” như “âu”.', en: 'Glide from “o” to “u”.' } },
    ],
  },
  {
    id: 'r-vowels',
    title: { vi: 'Nguyên âm + r', en: 'Vowels with r' },
    color: '#9333EA',
    tint: '#F3E8FF',
    phonemes: [
      { symbol: 'ɚ', word: 'Teacher', letters: 'er', tip: { vi: 'Âm “ơ” nhẹ rồi cong lưỡi (không nhấn).', en: 'A weak “er” with the tongue curled.' } },
      { symbol: 'ɑːr', word: 'Car', letters: 'ar', tip: { vi: 'Âm “a” dài rồi cong lưỡi.', en: 'A long “ah” then “r”.' } },
      { symbol: 'ɔːr', word: 'Horse', letters: 'or', tip: { vi: 'Âm “o” dài rồi cong lưỡi.', en: 'A long “aw” then “r”.' } },
      { symbol: 'ɪr', word: 'Ear', letters: 'ear', tip: { vi: 'Âm “i” rồi cong lưỡi.', en: '“i” then “r”.' } },
      { symbol: 'er', word: 'Bear', letters: 'ear', tip: { vi: 'Âm “e” rồi cong lưỡi.', en: '“e” then “r”.' } },
    ],
  },
  {
    id: 'consonants',
    title: { vi: 'Phụ âm', en: 'Consonants' },
    color: '#E11D48',
    tint: '#FFE4E6',
    phonemes: [
      { symbol: 'p', word: 'Pig', letters: 'P', tip: { vi: 'Như “p”, bật hơi mạnh.', en: '“p” with a puff of air.' } },
      { symbol: 'b', word: 'Ball', letters: 'B', tip: { vi: 'Như “b” trong tiếng Việt.', en: 'Like “b”.' } },
      { symbol: 't', word: 'Tiger', letters: 'T', tip: { vi: 'Như “th” trong tiếng Việt, bật hơi.', en: '“t” with a puff of air.' } },
      { symbol: 'd', word: 'Door', letters: 'D', tip: { vi: 'Như “đ” trong tiếng Việt.', en: 'Like “d”.' } },
      { symbol: 'k', word: 'Key', letters: 'K', tip: { vi: 'Như “kh” nhẹ, bật hơi.', en: '“k” with a puff of air.' } },
      { symbol: 'ɡ', word: 'Goat', letters: 'G', tip: { vi: 'Như “g” trong “gà”.', en: 'Like “g” in “go”.' } },
      { symbol: 'f', word: 'Fox', letters: 'F', tip: { vi: 'Như “ph” trong tiếng Việt.', en: 'Like “f”.' } },
      { symbol: 'v', word: 'Violin', letters: 'V', tip: { vi: 'Như “v”, răng trên chạm môi dưới.', en: 'Top teeth touch the bottom lip.' } },
      { symbol: 'θ', word: 'Three', letters: 'Th', tip: { vi: 'Đặt lưỡi giữa hai hàm răng, thổi hơi (không rung).', en: 'Tongue between the teeth, blow air.' } },
      { symbol: 'ð', word: 'Mother', letters: 'th', tip: { vi: 'Lưỡi giữa hai hàm răng, có rung cổ họng.', en: 'Tongue between the teeth, with voice.' } },
      { symbol: 's', word: 'Sun', letters: 'S', tip: { vi: 'Như “x” trong tiếng Việt.', en: 'Like a snake: “sss”.' } },
      { symbol: 'z', word: 'Zebra', letters: 'Z', tip: { vi: 'Như tiếng ong “zzz”, có rung.', en: 'Like a bee: “zzz”.' } },
      { symbol: 'ʃ', word: 'Shoes', letters: 'Sh', tip: { vi: 'Như “s” nặng, môi chu ra (“suỵt”).', en: 'Like “shh!”.' } },
      { symbol: 'ʒ', word: 'Television', letters: 's', tip: { vi: 'Như “ʃ” nhưng có rung cổ họng.', en: 'Like “sh” but with voice.' } },
      { symbol: 'tʃ', word: 'Chair', letters: 'Ch', tip: { vi: 'Như “ch” trong tiếng Việt, môi chu.', en: 'Like “ch”.' } },
      { symbol: 'dʒ', word: 'Juice', letters: 'J', tip: { vi: 'Như “ch” nhưng có rung (“giơ”).', en: 'Like “j” in “jump”.' } },
      { symbol: 'm', word: 'Moon', letters: 'M', tip: { vi: 'Như “m”.', en: 'Like “m”.' } },
      { symbol: 'n', word: 'Nose', letters: 'N', tip: { vi: 'Như “n”.', en: 'Like “n”.' } },
      { symbol: 'ŋ', word: 'King', letters: 'ng', tip: { vi: 'Như “ng” cuối từ “sáng”.', en: 'Like “ng” in “sing”.' } },
      { symbol: 'h', word: 'Hat', letters: 'H', tip: { vi: 'Như “h”, thở ra nhẹ.', en: 'A soft breath: “h”.' } },
      { symbol: 'l', word: 'Lion', letters: 'L', tip: { vi: 'Như “l”.', en: 'Like “l”.' } },
      { symbol: 'r', word: 'Rabbit', letters: 'R', tip: { vi: 'Cong lưỡi lên, không chạm vòm miệng (khác “r” tiếng Việt).', en: 'Curl the tongue back; don’t touch the roof of the mouth.' } },
      { symbol: 'w', word: 'Window', letters: 'W', tip: { vi: 'Như “qu”, môi tròn rồi mở ra.', en: 'Round lips, then open: “w”.' } },
      { symbol: 'j', word: 'Yellow', letters: 'Y', tip: { vi: 'Như “d” miền Nam / “gi” nhẹ (“dê”).', en: 'Like “y” in “yes”.' } },
    ],
  },
];

export const ipaMarks: { mark: string; text: Localized; example: string }[] = [
  { mark: '/ /', text: { vi: 'Phiên âm được viết giữa hai dấu gạch chéo.', en: 'IPA is written between slashes.' }, example: '/kæt/' },
  { mark: 'ˈ', text: { vi: 'Dấu nhấn: đọc to và mạnh âm tiết ngay sau nó.', en: 'Stress: say the next syllable louder.' }, example: '/ˈtaɪɡɚ/' },
  { mark: 'ː', text: { vi: 'Dấu kéo dài: đọc dài nguyên âm đứng trước.', en: 'Long: hold the vowel before it.' }, example: '/siː/' },
];
