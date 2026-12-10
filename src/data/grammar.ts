/**
 * Grammar lessons – Cambridge Pre A1 Starters level (ages 6–9).
 *
 * Keep this file free of runtime imports (type-only imports are fine):
 * scripts/generate-vocab-images.mjs and tools/tts/generate.mjs import it
 * directly with Node's TypeScript type-stripping.
 *
 * Conventions
 *  - `**word**` in `explain`, `tip`, table cells and example `en` = highlighted.
 *  - `___` in a `choose` prompt is the gap; `answer` fills it.
 *  - A picture is a vocabulary image path or a Scene (rendered to SVG).
 */
import type { GrammarExercise, GrammarLesson, Picture, Scene } from '../types';

const V = (category: string, word: string) => `/images/vocabulary/${category}/${word}.svg`;
const count = (emoji: string, n: number): Scene => ({ kind: 'count', emoji, n });
const place = (obj: string, pos: 'in' | 'on' | 'under', ref: string): Scene => ({ kind: 'place', obj, ref, pos });
const near = (emoji: string, n = 1): Scene => ({ kind: 'point', emoji, n, far: false });
const far = (emoji: string, n = 1): Scene => ({ kind: 'point', emoji, n, far: true });
const can = (emoji: string, ok: boolean): Scene => ({ kind: 'ability', emoji, ok });
const emoji = (e: string): Scene => ({ kind: 'emoji', emoji: e });

export const grammarLessons: GrammarLesson[] = [
  {
    slug: 'am-is-are',
    order: 1,
    level: 'starters',
    icon: '🙋',
    accent: '#3B82F6',
    tint: '#DBEAFE',
    pattern: 'Am / Is / Are',
    title: { vi: 'Động từ “to be”', en: 'The verb “to be”' },
    summary: { vi: 'Nói ai là ai, như thế nào, ở đâu.', en: 'Say who someone is, how they are, where they are.' },
    explain: {
      vi: 'Dùng **am / is / are** để nói ai đó là ai, như thế nào hoặc ở đâu. Chọn từ theo người đứng trước nó.',
      en: 'Use **am / is / are** to say who someone is, what they are like or where they are. Choose by the word in front.',
    },
    table: [
      { left: 'I', right: '**am**' },
      { left: 'He / She / It', right: '**is**' },
      { left: 'You / We / They', right: '**are**' },
    ],
    tip: {
      vi: 'Viết tắt: I am = **I’m**, he is = **he’s**, they are = **they’re**.',
      en: 'Short forms: I am = **I’m**, he is = **he’s**, they are = **they’re**.',
    },
    examples: [
      { en: 'I **am** a student.', vi: 'Tôi là học sinh.', picture: emoji('🧒') },
      { en: 'She **is** happy.', vi: 'Cô ấy vui vẻ.', picture: emoji('😊') },
      { en: 'It **is** a cat.', vi: 'Nó là một con mèo.', picture: V('animals', 'cat') },
      { en: 'They **are** my friends.', vi: 'Họ là bạn của tôi.', picture: emoji('🧑‍🤝‍🧑') },
    ],
    exercises: [
      { type: 'choose', prompt: 'I ___ seven years old.', options: ['am', 'is', 'are'], answer: 'am', vi: 'Tôi bảy tuổi.', picture: emoji('🎂') },
      { type: 'choose', prompt: 'He ___ my brother.', options: ['am', 'is', 'are'], answer: 'is', vi: 'Cậu ấy là anh trai tôi.', picture: V('family', 'brother') },
      { type: 'choose', prompt: 'We ___ in the classroom.', options: ['am', 'is', 'are'], answer: 'are', vi: 'Chúng tôi ở trong lớp học.', picture: V('school', 'school') },
      { type: 'choose', prompt: 'The dog ___ big.', options: ['am', 'is', 'are'], answer: 'is', vi: 'Con chó to.', picture: V('animals', 'dog') },
      { type: 'choose', prompt: 'You ___ my best friend.', options: ['am', 'is', 'are'], answer: 'are', vi: 'Bạn là bạn thân nhất của tôi.', picture: emoji('🤝') },
      { type: 'order', sentence: 'The apples are red.', vi: 'Những quả táo màu đỏ.', picture: count('🍎', 3) },
      { type: 'picture', sentence: 'It is a cat.', vi: 'Nó là một con mèo.', pictures: [V('animals', 'cat'), V('animals', 'dog'), V('animals', 'bird')] },
      { type: 'speak', sentence: 'She is happy.', vi: 'Cô ấy vui vẻ.', picture: emoji('😊') },
    ],
  },
  {
    slug: 'a-an',
    order: 2,
    level: 'starters',
    icon: '🍎',
    accent: '#EF4444',
    tint: '#FEE2E2',
    pattern: 'A / An',
    title: { vi: 'Mạo từ a và an', en: 'Articles a and an' },
    summary: { vi: '“Một” cái gì đó: a banana, an apple.', en: 'One of something: a banana, an apple.' },
    explain: {
      vi: 'Dùng **a** hoặc **an** (nghĩa là “một”) trước một danh từ số ít. Dùng **an** khi từ phía sau bắt đầu bằng âm nguyên âm **a, e, i, o, u**. Các trường hợp còn lại dùng **a**.',
      en: 'Use **a** or **an** (“one”) before a singular noun. Use **an** when the next word starts with a vowel sound **a, e, i, o, u**. Otherwise use **a**.',
    },
    table: [
      { left: '**a** + b, c, d, p, r…', right: 'a **b**anana, a **d**og, a **p**encil' },
      { left: '**an** + a, e, i, o, u', right: 'an **a**pple, an **e**gg, an **i**ce cream' },
    ],
    tip: {
      vi: 'Nhiều đồ vật thì không dùng a/an: **an apple** → **two apples**.',
      en: 'Don’t use a/an with many things: **an apple** → **two apples**.',
    },
    examples: [
      { en: 'This is **a** banana.', vi: 'Đây là một quả chuối.', picture: V('fruits', 'banana') },
      { en: 'I have **an** apple.', vi: 'Tôi có một quả táo.', picture: V('fruits', 'apple') },
      { en: 'It is **an** elephant.', vi: 'Nó là một con voi.', picture: V('animals', 'elephant') },
      { en: 'She has **a** ruler.', vi: 'Cô ấy có một cái thước kẻ.', picture: V('school', 'ruler') },
    ],
    exercises: [
      { type: 'choose', prompt: 'I see ___ bird.', options: ['a', 'an'], answer: 'a', vi: 'Tôi thấy một con chim.', picture: V('animals', 'bird') },
      { type: 'choose', prompt: 'She eats ___ egg.', options: ['a', 'an'], answer: 'an', vi: 'Cô ấy ăn một quả trứng.', picture: V('food-drinks', 'egg') },
      { type: 'choose', prompt: 'This is ___ pencil.', options: ['a', 'an'], answer: 'a', vi: 'Đây là một cây bút chì.', picture: V('school', 'pencil') },
      { type: 'choose', prompt: 'He has ___ umbrella.', options: ['a', 'an'], answer: 'an', vi: 'Cậu ấy có một cái ô.', picture: emoji('☂️') },
      { type: 'choose', prompt: 'I want ___ ice cream.', options: ['a', 'an'], answer: 'an', vi: 'Tôi muốn một cây kem.', picture: V('food-drinks', 'ice-cream') },
      { type: 'choose', prompt: 'My dad has ___ car.', options: ['a', 'an'], answer: 'a', vi: 'Bố tôi có một chiếc ô tô.', picture: emoji('🚗') },
      { type: 'order', sentence: 'I have a rabbit.', vi: 'Tôi có một con thỏ.', picture: V('animals', 'rabbit') },
      { type: 'picture', sentence: 'It is an elephant.', vi: 'Nó là một con voi.', pictures: [V('animals', 'elephant'), V('animals', 'lion'), V('animals', 'monkey')] },
      { type: 'speak', sentence: 'I have an apple.', vi: 'Tôi có một quả táo.', picture: V('fruits', 'apple') },
    ],
  },
  {
    slug: 'plurals',
    order: 3,
    level: 'starters',
    icon: '🐱',
    accent: '#F59E0B',
    tint: '#FEF3C7',
    pattern: 'One cat, two cats',
    title: { vi: 'Danh từ số nhiều', en: 'Plural nouns' },
    summary: { vi: 'Thêm -s / -es khi có từ hai trở lên.', en: 'Add -s / -es when there are two or more.' },
    explain: {
      vi: 'Khi có từ hai trở lên, thêm **-s** vào cuối danh từ. Từ tận cùng bằng **-s, -sh, -ch, -x** thì thêm **-es**. Từ tận cùng bằng phụ âm + **y** thì đổi thành **-ies**. Một số từ đặc biệt đổi hẳn.',
      en: 'For two or more, add **-s**. Words ending in **-s, -sh, -ch, -x** add **-es**. Consonant + **y** becomes **-ies**. Some words are special.',
    },
    table: [
      { left: '+ **s**', right: 'cat → cat**s**, book → book**s**' },
      { left: '+ **es**', right: 'box → box**es**, peach → peach**es**' },
      { left: 'y → **ies**', right: 'cherry → cherr**ies**, baby → bab**ies**' },
      { left: 'Đặc biệt / Special', right: 'foot → **feet**, tooth → **teeth**, child → **children**' },
    ],
    examples: [
      { en: 'I have two **cats**.', vi: 'Tôi có hai con mèo.', picture: count('🐱', 2) },
      { en: 'I see three **books**.', vi: 'Tôi thấy ba quyển sách.', picture: count('📖', 3) },
      { en: 'She has two **boxes**.', vi: 'Cô ấy có hai cái hộp.', picture: count('📦', 2) },
      { en: 'I have two **feet**.', vi: 'Tôi có hai bàn chân.', picture: count('🦶', 2) },
    ],
    exercises: [
      { type: 'choose', prompt: 'I have two ___.', options: ['dog', 'dogs'], answer: 'dogs', vi: 'Tôi có hai con chó.', picture: count('🐶', 2) },
      { type: 'choose', prompt: 'She has one ___.', options: ['apple', 'apples'], answer: 'apple', vi: 'Cô ấy có một quả táo.', picture: count('🍎', 1) },
      { type: 'choose', prompt: 'I can see five ___.', options: ['star', 'stars'], answer: 'stars', vi: 'Tôi có thể nhìn thấy năm ngôi sao.', picture: count('⭐', 5) },
      { type: 'choose', prompt: 'We have three ___.', options: ['peachs', 'peaches'], answer: 'peaches', vi: 'Chúng tôi có ba quả đào.', picture: count('🍑', 3) },
      { type: 'choose', prompt: 'I like ___.', options: ['cherrys', 'cherries'], answer: 'cherries', vi: 'Tôi thích quả anh đào.', picture: count('🍒', 3) },
      { type: 'choose', prompt: 'I brush my ___.', options: ['tooths', 'teeth'], answer: 'teeth', vi: 'Tôi đánh răng.', picture: V('body-parts', 'tooth') },
      { type: 'order', sentence: 'She has four pencils.', vi: 'Cô ấy có bốn cây bút chì.', picture: count('✏️', 4) },
      { type: 'picture', sentence: 'I see three birds.', vi: 'Tôi thấy ba con chim.', pictures: [count('🐦', 3), count('🐦', 1), count('🐦', 2)] },
      { type: 'speak', sentence: 'I see three books.', vi: 'Tôi thấy ba quyển sách.', picture: count('📖', 3) },
    ],
  },
  {
    slug: 'this-that',
    order: 4,
    level: 'starters',
    icon: '👉',
    accent: '#8B5CF6',
    tint: '#EDE9FE',
    pattern: 'This / That / These / Those',
    title: { vi: 'Cái này, cái kia', en: 'This and that' },
    summary: { vi: 'Chỉ đồ vật ở gần hay ở xa.', en: 'Point to things near or far.' },
    explain: {
      vi: '**This** (cái này) và **these** (những cái này) dùng cho đồ vật ở **gần**. **That** (cái kia) và **those** (những cái kia) dùng cho đồ vật ở **xa**. Một vật dùng this/that, nhiều vật dùng these/those.',
      en: '**This** and **these** are for things **near** you. **That** and **those** are for things **far** away. One thing: this/that. Many things: these/those.',
    },
    table: [
      { left: 'Gần · 1 / Near · 1', right: '**This** is a book.' },
      { left: 'Gần · nhiều / Near · many', right: '**These** are books.' },
      { left: 'Xa · 1 / Far · 1', right: '**That** is a tree.' },
      { left: 'Xa · nhiều / Far · many', right: '**Those** are trees.' },
    ],
    tip: { vi: 'Nhớ: these/those đi với **are**, this/that đi với **is**.', en: 'Remember: these/those + **are**, this/that + **is**.' },
    examples: [
      { en: '**This** is my bag.', vi: 'Đây là cặp sách của tôi.', picture: near('🎒') },
      { en: '**That** is a mountain.', vi: 'Kia là một ngọn núi.', picture: far('⛰️') },
      { en: '**These** are my shoes.', vi: 'Đây là đôi giày của tôi.', picture: near('👟', 2) },
      { en: '**Those** are birds.', vi: 'Kia là những con chim.', picture: far('🐦', 3) },
    ],
    exercises: [
      { type: 'choose', prompt: '___ is my pen.', options: ['This', 'These'], answer: 'This', vi: 'Đây là cây bút của tôi.', picture: near('🖊️') },
      { type: 'choose', prompt: '___ are my books.', options: ['This', 'These'], answer: 'These', vi: 'Đây là những quyển sách của tôi.', picture: near('📕', 3) },
      { type: 'choose', prompt: '___ is the moon.', options: ['That', 'Those'], answer: 'That', vi: 'Kia là mặt trăng.', picture: far('🌙') },
      { type: 'choose', prompt: '___ are clouds.', options: ['That', 'Those'], answer: 'Those', vi: 'Kia là những đám mây.', picture: far('☁️', 3) },
      { type: 'choose', prompt: 'These ___ apples.', options: ['is', 'are'], answer: 'are', vi: 'Đây là những quả táo.', picture: near('🍎', 3) },
      { type: 'order', sentence: 'This is my cat.', vi: 'Đây là con mèo của tôi.', picture: near('🐱') },
      { type: 'picture', sentence: 'That is a tree.', vi: 'Kia là một cái cây.', pictures: [far('🌳'), near('🌳'), far('🌳', 3)] },
      { type: 'speak', sentence: 'These are my shoes.', vi: 'Đây là đôi giày của tôi.', picture: near('👟', 2) },
    ],
  },
  {
    slug: 'there-is-are',
    order: 5,
    level: 'starters',
    icon: '🏞️',
    accent: '#22C55E',
    tint: '#DCFCE7',
    pattern: 'There is / There are',
    title: { vi: 'Có… (ở đâu đó)', en: 'There is / There are' },
    summary: { vi: 'Nói có cái gì, có bao nhiêu.', en: 'Say what there is and how many.' },
    explain: {
      vi: 'Dùng để nói **có** cái gì (ở đâu đó). **There is** + một vật. **There are** + nhiều vật. Câu hỏi: **Is there…? / Are there…?**',
      en: 'Use it to say something **exists** somewhere. **There is** + one thing. **There are** + many things. Questions: **Is there…? / Are there…?**',
    },
    table: [
      { left: '**There is** + a / an / one', right: 'There **is** a cat.' },
      { left: '**There are** + số nhiều / plural', right: 'There **are** two cats.' },
      { left: 'Hỏi / Ask', right: '**Is there** a cat? **Are there** two cats?' },
    ],
    tip: { vi: 'Viết tắt: There is = **There’s**.', en: 'Short form: There is = **There’s**.' },
    examples: [
      { en: 'There **is** a bird in the tree.', vi: 'Có một con chim trên cây.', picture: place('🐦', 'in', '🌳') },
      { en: 'There **are** three apples.', vi: 'Có ba quả táo.', picture: count('🍎', 3) },
      { en: 'There **is** an egg.', vi: 'Có một quả trứng.', picture: count('🥚', 1) },
      { en: 'There **are** two dogs in the park.', vi: 'Có hai con chó trong công viên.', picture: count('🐶', 2) },
    ],
    exercises: [
      { type: 'choose', prompt: 'There ___ a ball.', options: ['is', 'are'], answer: 'is', vi: 'Có một quả bóng.', picture: count('⚽', 1) },
      { type: 'choose', prompt: 'There ___ four ducks.', options: ['is', 'are'], answer: 'are', vi: 'Có bốn con vịt.', picture: count('🦆', 4) },
      { type: 'choose', prompt: 'There ___ five fish.', options: ['is', 'are'], answer: 'are', vi: 'Có năm con cá.', picture: count('🐟', 5) },
      { type: 'choose', prompt: 'There ___ a cake.', options: ['is', 'are'], answer: 'is', vi: 'Có một cái bánh ngọt.', picture: count('🍰', 1) },
      { type: 'choose', prompt: 'There ___ two eggs.', options: ['is', 'are'], answer: 'are', vi: 'Có hai quả trứng.', picture: count('🥚', 2) },
      { type: 'order', sentence: 'There is a dog.', vi: 'Có một con chó.', picture: count('🐶', 1) },
      { type: 'picture', sentence: 'There are two cats.', vi: 'Có hai con mèo.', pictures: [count('🐱', 2), count('🐱', 1), count('🐱', 3)] },
      { type: 'speak', sentence: 'There are three apples.', vi: 'Có ba quả táo.', picture: count('🍎', 3) },
    ],
  },
  {
    slug: 'have-has',
    order: 6,
    level: 'starters',
    icon: '🎁',
    accent: '#F97316',
    tint: '#FFEDD5',
    pattern: 'Have / Has',
    title: { vi: 'Có (sở hữu)', en: 'Have and has' },
    summary: { vi: 'Nói ai đó có cái gì.', en: 'Say what someone has.' },
    explain: {
      vi: 'Dùng **have / has** để nói ai đó **có** cái gì. **I, you, we, they** đi với **have**. **He, she, it** (và một người/vật) đi với **has**.',
      en: 'Use **have / has** to say what someone **owns**. **I, you, we, they** + **have**. **He, she, it** (and one person/thing) + **has**.',
    },
    table: [
      { left: 'I / You / We / They', right: '**have**' },
      { left: 'He / She / It', right: '**has**' },
    ],
    tip: {
      vi: 'Sách Cambridge cũng dùng **have got / has got** với nghĩa giống hệt: I’ve got a cat.',
      en: 'Cambridge books also use **have got / has got** with the same meaning: I’ve got a cat.',
    },
    examples: [
      { en: 'I **have** a red bag.', vi: 'Tôi có một cái cặp màu đỏ.', picture: V('school', 'school-bag') },
      { en: 'She **has** long hair.', vi: 'Cô ấy có mái tóc dài.', picture: V('body-parts', 'hair') },
      { en: 'We **have** a big family.', vi: 'Chúng tôi có một gia đình đông người.', picture: V('family', 'family') },
      { en: 'The elephant **has** big ears.', vi: 'Con voi có đôi tai to.', picture: V('animals', 'elephant') },
    ],
    exercises: [
      { type: 'choose', prompt: 'I ___ a pencil.', options: ['have', 'has'], answer: 'have', vi: 'Tôi có một cây bút chì.', picture: V('school', 'pencil') },
      { type: 'choose', prompt: 'He ___ a dog.', options: ['have', 'has'], answer: 'has', vi: 'Cậu ấy có một con chó.', picture: { kind: 'pair', a: '👦', b: '🐶' } },
      { type: 'choose', prompt: 'They ___ two rabbits.', options: ['have', 'has'], answer: 'have', vi: 'Họ có hai con thỏ.', picture: count('🐰', 2) },
      { type: 'choose', prompt: 'My sister ___ a teddy bear.', options: ['have', 'has'], answer: 'has', vi: 'Chị gái tôi có một con gấu bông.', picture: { kind: 'pair', a: '👧', b: '🧸' } },
      { type: 'choose', prompt: 'A cat ___ four legs.', options: ['have', 'has'], answer: 'has', vi: 'Con mèo có bốn chân.', picture: V('animals', 'cat') },
      { type: 'order', sentence: 'We have a new teacher.', vi: 'Chúng tôi có một giáo viên mới.', picture: V('school', 'teacher') },
      {
        type: 'picture',
        sentence: 'She has a cat.',
        vi: 'Cô ấy có một con mèo.',
        pictures: [
          { kind: 'pair', a: '👧', b: '🐱' },
          { kind: 'pair', a: '👦', b: '🐶' },
          { kind: 'pair', a: '👧', b: '🐟' },
        ],
      },
      { type: 'speak', sentence: 'I have a red bag.', vi: 'Tôi có một cái cặp màu đỏ.', picture: V('school', 'school-bag') },
    ],
  },
  {
    slug: 'can-cant',
    order: 7,
    level: 'starters',
    icon: '🏊',
    accent: '#0EA5E9',
    tint: '#E0F2FE',
    pattern: 'Can / Can’t',
    title: { vi: 'Có thể, biết làm', en: 'Can and can’t' },
    summary: { vi: 'Nói ai biết hoặc không biết làm gì.', en: 'Say what someone can or can’t do.' },
    explain: {
      vi: 'Dùng **can** để nói ai đó **có thể / biết** làm gì, **can’t** (= cannot) là **không thể / không biết**. Sau can/can’t là động từ nguyên mẫu, **không thêm -s**: She can swim (không viết “She can swims”).',
      en: 'Use **can** for things someone is **able** to do and **can’t** (= cannot) for things they are not. After can/can’t use the base verb, **no -s**: She can swim (not “She can swims”).',
    },
    table: [
      { left: 'I / You / He / She / We / They', right: '**can** swim ✓' },
      { left: 'I / You / He / She / We / They', right: '**can’t** fly ✗' },
      { left: 'Hỏi / Ask', right: '**Can** you swim? – Yes, I **can**. / No, I **can’t**.' },
    ],
    examples: [
      { en: 'A bird **can** fly.', vi: 'Con chim có thể bay.', picture: can('🐦', true) },
      { en: 'A fish **can’t** walk.', vi: 'Con cá không thể đi bộ.', picture: can('🐟', false) },
      { en: 'I **can** swim.', vi: 'Tôi biết bơi.', picture: can('🏊', true) },
      { en: '**Can** you dance? Yes, I **can**.', vi: 'Bạn có biết nhảy không? Có, tôi biết.', picture: can('💃', true) },
    ],
    exercises: [
      { type: 'choose', prompt: 'A fish ___ swim.', options: ['can', 'can’t'], answer: 'can', vi: 'Con cá có thể bơi.', picture: can('🐟', true) },
      { type: 'choose', prompt: 'A cat ___ fly.', options: ['can', 'can’t'], answer: 'can’t', vi: 'Con mèo không thể bay.', picture: can('🐱', false) },
      { type: 'choose', prompt: 'She can ___ very well.', options: ['sing', 'sings'], answer: 'sing', vi: 'Cô ấy có thể hát rất hay.', picture: can('🎤', true) },
      { type: 'choose', prompt: 'A monkey ___ climb trees.', options: ['can', 'can’t'], answer: 'can', vi: 'Con khỉ có thể leo cây.', picture: can('🐵', true) },
      { type: 'choose', prompt: '___ you ride a bike? Yes, I can.', options: ['Can', 'Are'], answer: 'Can', vi: 'Bạn có biết đi xe đạp không? Có, tôi biết.', picture: can('🚲', true) },
      { type: 'order', sentence: 'I can run fast.', vi: 'Tôi có thể chạy nhanh.', picture: can('🏃', true) },
      { type: 'picture', sentence: 'A bird can fly.', vi: 'Con chim có thể bay.', pictures: [emoji('🐦'), emoji('🐘'), emoji('🐢')] },
      { type: 'speak', sentence: 'I can swim.', vi: 'Tôi biết bơi.', picture: can('🏊', true) },
    ],
  },
  {
    slug: 'in-on-under',
    order: 8,
    level: 'starters',
    icon: '📦',
    accent: '#14B8A6',
    tint: '#CCFBF1',
    pattern: 'In / On / Under',
    title: { vi: 'Giới từ chỉ vị trí', en: 'Prepositions of place' },
    summary: { vi: 'Ở trong, ở trên, ở dưới.', en: 'Inside, on top of, below.' },
    explain: {
      vi: 'Giới từ cho biết đồ vật ở **đâu**: **in** = ở trong, **on** = ở trên (chạm mặt), **under** = ở dưới. Hỏi vị trí: **Where is** the cat? It’s **on** the box.',
      en: 'Prepositions tell us **where** things are: **in** = inside, **on** = on top of, **under** = below. Ask: **Where is** the cat? It’s **on** the box.',
    },
    table: [
      { left: '**in** · ở trong', right: 'The cat is **in** the box.' },
      { left: '**on** · ở trên', right: 'The cat is **on** the box.' },
      { left: '**under** · ở dưới', right: 'The cat is **under** the box.' },
    ],
    examples: [
      { en: 'The cat is **in** the box.', vi: 'Con mèo ở trong hộp.', picture: place('🐱', 'in', '📦') },
      { en: 'The cat is **on** the box.', vi: 'Con mèo ở trên hộp.', picture: place('🐱', 'on', '📦') },
      { en: 'The ball is **under** the chair.', vi: 'Quả bóng ở dưới ghế.', picture: place('⚽', 'under', '🪑') },
      { en: 'The book is **on** the bed.', vi: 'Quyển sách ở trên giường.', picture: place('📖', 'on', '🛏️') },
    ],
    exercises: [
      { type: 'choose', prompt: 'The dog is ___ the chair.', options: ['in', 'on', 'under'], answer: 'on', vi: 'Con chó ở trên ghế.', picture: place('🐶', 'on', '🪑') },
      { type: 'choose', prompt: 'The shoes are ___ the bed.', options: ['in', 'on', 'under'], answer: 'under', vi: 'Đôi giày ở dưới gầm giường.', picture: place('👟', 'under', '🛏️') },
      { type: 'choose', prompt: 'The apple is ___ the bag.', options: ['in', 'on', 'under'], answer: 'in', vi: 'Quả táo ở trong cặp.', picture: place('🍎', 'in', '🎒') },
      { type: 'choose', prompt: 'The cat is ___ the box.', options: ['in', 'on', 'under'], answer: 'under', vi: 'Con mèo ở dưới cái hộp.', picture: place('🐱', 'under', '📦') },
      { type: 'choose', prompt: 'The bird is ___ the box.', options: ['in', 'on', 'under'], answer: 'on', vi: 'Con chim ở trên cái hộp.', picture: place('🐦', 'on', '📦') },
      { type: 'order', sentence: 'The book is under the bed.', vi: 'Quyển sách ở dưới gầm giường.', picture: place('📖', 'under', '🛏️') },
      {
        type: 'picture',
        sentence: 'The ball is on the box.',
        vi: 'Quả bóng ở trên cái hộp.',
        pictures: [place('⚽', 'on', '📦'), place('⚽', 'in', '📦'), place('⚽', 'under', '📦')],
      },
      { type: 'speak', sentence: 'The cat is in the box.', vi: 'Con mèo ở trong hộp.', picture: place('🐱', 'in', '📦') },
    ],
  },
];

/* ------------------------------ helpers ------------------------------ */

/** Remove the **highlight** markers. */
export const stripMarks = (s: string): string => s.replace(/\*\*/g, '');

/** The complete sentence an exercise is about (used for audio + feedback). */
export function exerciseSentence(ex: GrammarExercise): string {
  return ex.type === 'choose' ? ex.prompt.replace('___', ex.answer) : ex.sentence;
}

/** Stable short hash (djb2) – same result in Node and the browser. */
function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Public path of a picture (vocabulary image or generated scene SVG). */
export function pictureSrc(p: Picture): string {
  return typeof p === 'string' ? p : `/images/grammar/${p.kind}-${hash(JSON.stringify(p))}.svg`;
}

/** Public path of the recorded audio for an English sentence. */
export function sentenceAudio(text: string): string {
  const clean = stripMarks(text);
  const slug = clean
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  return `/audio/sentences/${slug}-${hash(clean)}.mp3`;
}

/** Every English sentence that needs a recording. */
export function allGrammarSentences(): string[] {
  const set = new Set<string>();
  for (const l of grammarLessons) {
    for (const e of l.examples) set.add(stripMarks(e.en));
    for (const ex of l.exercises) set.add(exerciseSentence(ex));
  }
  return [...set];
}

/** Every scene that needs an SVG. */
export function allGrammarScenes(): { scene: Scene; src: string; accent: string; tint: string }[] {
  const out = new Map<string, { scene: Scene; src: string; accent: string; tint: string }>();
  for (const l of grammarLessons) {
    const pics: Picture[] = [
      ...l.examples.map((e) => e.picture),
      ...l.exercises.flatMap((ex) => (ex.type === 'picture' ? ex.pictures : [ex.picture])),
    ].filter((p): p is Picture => p !== undefined);
    for (const p of pics) if (typeof p !== 'string') out.set(pictureSrc(p), { scene: p, src: pictureSrc(p), accent: l.accent, tint: l.tint });
  }
  return [...out.values()];
}

export function getGrammarLesson(slug: string): GrammarLesson | undefined {
  return grammarLessons.find((l) => l.slug === slug);
}
