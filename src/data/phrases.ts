/**
 * Everyday English phrases for children, grouped by situation, each with a
 * short two-person dialogue the child can role-play.
 *
 * Keep this file free of runtime imports (type-only imports are fine):
 * tools/tts/generate.mjs imports it directly with Node's type-stripping.
 * Audio paths come from sentenceAudio() in grammar.ts (shared folder, so a
 * sentence used in both places is recorded once).
 */

export interface PhraseLine {
  en: string;
  vi: string;
}

export interface DialogueLine extends PhraseLine {
  who: 'a' | 'b';
}

export interface Role {
  name: string;
  /** Name in the Vietnamese interface when different (e.g. Mum → Mẹ). */
  nameVi?: string;
  emoji: string;
  /** Who this is, e.g. "Mẹ" / "Mum". */
  label: { vi: string; en: string };
}

export interface Situation {
  slug: string;
  order: number;
  icon: string;
  accent: string;
  tint: string;
  title: { vi: string; en: string };
  summary: { vi: string; en: string };
  phrases: PhraseLine[];
  roles: { a: Role; b: Role };
  dialogue: DialogueLine[];
}

const kid = (name: string, emoji: string): Role => ({ name, emoji, label: { vi: 'Bạn nhỏ', en: 'Child' } });

export const situations: Situation[] = [
  {
    slug: 'greetings',
    order: 1,
    icon: '👋',
    accent: '#3B82F6',
    tint: '#DBEAFE',
    title: { vi: 'Chào hỏi', en: 'Greetings' },
    summary: { vi: 'Chào bạn mới, hỏi tên và chào tạm biệt.', en: 'Say hello, ask names and say goodbye.' },
    phrases: [
      { en: 'Hello!', vi: 'Xin chào!' },
      { en: 'Good morning.', vi: 'Chào buổi sáng.' },
      { en: 'How are you?', vi: 'Bạn có khỏe không?' },
      { en: 'I’m fine, thank you.', vi: 'Mình khỏe, cảm ơn bạn.' },
      { en: 'What’s your name?', vi: 'Bạn tên là gì?' },
      { en: 'My name is Lan.', vi: 'Mình tên là Lan.' },
      { en: 'Nice to meet you.', vi: 'Rất vui được gặp bạn.' },
      { en: 'Goodbye! See you later.', vi: 'Tạm biệt! Hẹn gặp lại.' },
    ],
    roles: { a: kid('Lan', '👧'), b: kid('Tom', '👦') },
    dialogue: [
      { who: 'a', en: 'Hello! What’s your name?', vi: 'Xin chào! Bạn tên là gì?' },
      { who: 'b', en: 'Hi! My name is Tom.', vi: 'Chào bạn! Mình tên là Tom.' },
      { who: 'a', en: 'My name is Lan. Nice to meet you.', vi: 'Mình tên là Lan. Rất vui được gặp bạn.' },
      { who: 'b', en: 'Nice to meet you, too. How are you?', vi: 'Mình cũng rất vui được gặp bạn. Bạn có khỏe không?' },
      { who: 'a', en: 'I’m fine, thank you.', vi: 'Mình khỏe, cảm ơn bạn.' },
      { who: 'b', en: 'Goodbye! See you later.', vi: 'Tạm biệt! Hẹn gặp lại.' },
    ],
  },
  {
    slug: 'about-me',
    order: 2,
    icon: '🧒',
    accent: '#8B5CF6',
    tint: '#EDE9FE',
    title: { vi: 'Giới thiệu bản thân', en: 'About me' },
    summary: { vi: 'Nói về tuổi, quê hương và sở thích.', en: 'Talk about your age, home and hobbies.' },
    phrases: [
      { en: 'How old are you?', vi: 'Bạn bao nhiêu tuổi?' },
      { en: 'I’m eight years old.', vi: 'Mình tám tuổi.' },
      { en: 'Where are you from?', vi: 'Bạn đến từ đâu?' },
      { en: 'I’m from Vietnam.', vi: 'Mình đến từ Việt Nam.' },
      { en: 'I live in Hanoi.', vi: 'Mình sống ở Hà Nội.' },
      { en: 'I have one brother.', vi: 'Mình có một anh trai.' },
      { en: 'What do you like?', vi: 'Bạn thích gì?' },
      { en: 'I like football.', vi: 'Mình thích bóng đá.' },
    ],
    roles: { a: kid('Mai', '👧'), b: kid('Ben', '👦') },
    dialogue: [
      { who: 'a', en: 'How old are you?', vi: 'Bạn bao nhiêu tuổi?' },
      { who: 'b', en: 'I’m nine years old. And you?', vi: 'Mình chín tuổi. Còn bạn?' },
      { who: 'a', en: 'I’m eight. Where are you from?', vi: 'Mình tám tuổi. Bạn đến từ đâu?' },
      { who: 'b', en: 'I’m from England. Where are you from?', vi: 'Mình đến từ nước Anh. Bạn đến từ đâu?' },
      { who: 'a', en: 'I’m from Vietnam. I live in Hanoi.', vi: 'Mình đến từ Việt Nam. Mình sống ở Hà Nội.' },
      { who: 'b', en: 'What do you like?', vi: 'Bạn thích gì?' },
      { who: 'a', en: 'I like drawing and football.', vi: 'Mình thích vẽ và bóng đá.' },
    ],
  },
  {
    slug: 'classroom',
    order: 3,
    icon: '🏫',
    accent: '#10B981',
    tint: '#D1FAE5',
    title: { vi: 'Trong lớp học', en: 'In the classroom' },
    summary: { vi: 'Xin phép, nhờ cô giúp và hỏi lại khi chưa hiểu.', en: 'Ask permission, ask for help and ask again.' },
    phrases: [
      { en: 'May I come in?', vi: 'Em vào lớp được không ạ?' },
      { en: 'May I go to the toilet?', vi: 'Em đi vệ sinh được không ạ?' },
      { en: 'Can you help me, please?', vi: 'Cô giúp em được không ạ?' },
      { en: 'I don’t understand.', vi: 'Em chưa hiểu ạ.' },
      { en: 'Can you say that again, please?', vi: 'Cô nói lại được không ạ?' },
      { en: 'How do you spell “cat”?', vi: 'Từ “cat” đánh vần thế nào ạ?' },
      { en: 'Open your book, please.', vi: 'Các em mở sách ra nhé.' },
      { en: 'I’ve finished!', vi: 'Em làm xong rồi ạ!' },
    ],
    roles: { a: kid('Nam', '🧒'), b: { name: 'Miss Hoa', nameVi: 'Cô Hoa', emoji: '👩‍🏫', label: { vi: 'Cô giáo', en: 'Teacher' } } },
    dialogue: [
      { who: 'a', en: 'May I come in?', vi: 'Em vào lớp được không ạ?' },
      { who: 'b', en: 'Yes, come in, please.', vi: 'Ừ, em vào đi.' },
      { who: 'a', en: 'I’m sorry, I’m late.', vi: 'Em xin lỗi, em đến muộn.' },
      { who: 'b', en: 'That’s OK. Sit down, please.', vi: 'Không sao. Em ngồi xuống đi.' },
      { who: 'a', en: 'Can you help me, please? I don’t understand.', vi: 'Cô giúp em được không ạ? Em chưa hiểu.' },
      { who: 'b', en: 'Of course! Look at the picture.', vi: 'Tất nhiên rồi! Em nhìn vào bức tranh này.' },
      { who: 'a', en: 'Thank you, Miss Hoa!', vi: 'Em cảm ơn cô Hoa ạ!' },
    ],
  },
  {
    slug: 'polite',
    order: 4,
    icon: '🙏',
    accent: '#EC4899',
    tint: '#FCE7F3',
    title: { vi: 'Lời nói lịch sự', en: 'Polite words' },
    summary: { vi: 'Làm ơn, cảm ơn, xin lỗi và không có gì.', en: 'Please, thank you, sorry and you’re welcome.' },
    phrases: [
      { en: 'Please.', vi: 'Làm ơn.' },
      { en: 'Thank you very much.', vi: 'Cảm ơn bạn rất nhiều.' },
      { en: 'You’re welcome.', vi: 'Không có gì.' },
      { en: 'Sorry!', vi: 'Xin lỗi!' },
      { en: 'That’s OK.', vi: 'Không sao đâu.' },
      { en: 'Excuse me.', vi: 'Xin lỗi, cho mình hỏi.' },
      { en: 'Can I have a pencil, please?', vi: 'Cho mình mượn một cái bút chì được không?' },
      { en: 'Here you are.', vi: 'Của bạn đây.' },
    ],
    roles: { a: kid('An', '🧒'), b: kid('Linh', '👧') },
    dialogue: [
      { who: 'a', en: 'Excuse me. Can I have a pencil, please?', vi: 'Xin lỗi. Cho mình mượn một cái bút chì được không?' },
      { who: 'b', en: 'Yes. Here you are.', vi: 'Được. Của bạn đây.' },
      { who: 'a', en: 'Thank you very much.', vi: 'Cảm ơn bạn rất nhiều.' },
      { who: 'b', en: 'You’re welcome.', vi: 'Không có gì.' },
      { who: 'a', en: 'Oh no! Sorry! I broke it.', vi: 'Ôi không! Xin lỗi! Mình làm gãy nó rồi.' },
      { who: 'b', en: 'That’s OK. Don’t worry.', vi: 'Không sao đâu. Đừng lo.' },
    ],
  },
  {
    slug: 'feelings',
    order: 5,
    icon: '😊',
    accent: '#F59E0B',
    tint: '#FEF3C7',
    title: { vi: 'Cảm xúc', en: 'Feelings' },
    summary: { vi: 'Nói mình thấy thế nào và hỏi thăm bạn.', en: 'Say how you feel and ask about friends.' },
    phrases: [
      { en: 'How do you feel?', vi: 'Bạn thấy thế nào?' },
      { en: 'I’m happy.', vi: 'Mình thấy vui.' },
      { en: 'I’m sad.', vi: 'Mình thấy buồn.' },
      { en: 'I’m tired.', vi: 'Mình thấy mệt.' },
      { en: 'I’m scared.', vi: 'Mình thấy sợ.' },
      { en: 'Are you OK?', vi: 'Bạn có sao không?' },
      { en: 'What’s wrong?', vi: 'Có chuyện gì vậy?' },
      { en: 'Don’t worry!', vi: 'Đừng lo!' },
    ],
    roles: { a: kid('Minh', '🧒'), b: kid('Sara', '👧') },
    dialogue: [
      { who: 'a', en: 'Are you OK?', vi: 'Bạn có sao không?' },
      { who: 'b', en: 'No. I’m sad.', vi: 'Không. Mình thấy buồn.' },
      { who: 'a', en: 'What’s wrong?', vi: 'Có chuyện gì vậy?' },
      { who: 'b', en: 'I can’t find my ball.', vi: 'Mình không tìm thấy quả bóng của mình.' },
      { who: 'a', en: 'Don’t worry! Let’s look for it together.', vi: 'Đừng lo! Chúng mình cùng đi tìm nhé.' },
      { who: 'b', en: 'Look! It’s under the tree. Now I’m happy!', vi: 'Nhìn kìa! Nó ở dưới gốc cây. Giờ mình vui rồi!' },
    ],
  },
  {
    slug: 'food',
    order: 6,
    icon: '🍽️',
    accent: '#EF4444',
    tint: '#FEE2E2',
    title: { vi: 'Ăn uống', en: 'Food and drinks' },
    summary: { vi: 'Nói đói, khát, mời ăn và nhận lời mời.', en: 'Say you’re hungry, offer food and answer.' },
    phrases: [
      { en: 'I’m hungry.', vi: 'Mình đói.' },
      { en: 'I’m thirsty.', vi: 'Mình khát.' },
      { en: 'Would you like some cake?', vi: 'Con có muốn ăn bánh không?' },
      { en: 'Yes, please.', vi: 'Có ạ, con cảm ơn.' },
      { en: 'No, thank you.', vi: 'Không ạ, con cảm ơn.' },
      { en: 'Can I have some water, please?', vi: 'Cho con xin một ít nước được không ạ?' },
      { en: 'It’s delicious!', vi: 'Ngon quá!' },
      { en: 'I’m full.', vi: 'Con no rồi.' },
    ],
    roles: { a: kid('Bin', '🧒'), b: { name: 'Mum', nameVi: 'Mẹ', emoji: '👩', label: { vi: 'Mẹ', en: 'Mum' } } },
    dialogue: [
      { who: 'a', en: 'Mum, I’m hungry.', vi: 'Mẹ ơi, con đói.' },
      { who: 'b', en: 'Would you like some cake?', vi: 'Con có muốn ăn bánh không?' },
      { who: 'a', en: 'Yes, please.', vi: 'Có ạ, con cảm ơn.' },
      { who: 'b', en: 'Here you are.', vi: 'Của con đây.' },
      { who: 'a', en: 'Thank you. It’s delicious!', vi: 'Con cảm ơn mẹ. Ngon quá!' },
      { who: 'b', en: 'Would you like some milk?', vi: 'Con có muốn uống sữa không?' },
      { who: 'a', en: 'No, thank you. I’m full.', vi: 'Không ạ, con cảm ơn. Con no rồi.' },
    ],
  },
  {
    slug: 'playing',
    order: 7,
    icon: '⚽',
    accent: '#22C55E',
    tint: '#DCFCE7',
    title: { vi: 'Chơi cùng bạn', en: 'Playing together' },
    summary: { vi: 'Rủ bạn chơi, đến lượt ai và khen bạn.', en: 'Ask to play, take turns and say well done.' },
    phrases: [
      { en: 'Can I play with you?', vi: 'Mình chơi cùng được không?' },
      { en: 'Let’s play together!', vi: 'Cùng chơi nhé!' },
      { en: 'Whose turn is it?', vi: 'Đến lượt ai rồi?' },
      { en: 'It’s my turn.', vi: 'Đến lượt mình.' },
      { en: 'It’s your turn.', vi: 'Đến lượt bạn.' },
      { en: 'Well done!', vi: 'Giỏi quá!' },
      { en: 'Good game!', vi: 'Chơi hay lắm!' },
      { en: 'Let’s play again!', vi: 'Chơi lại nhé!' },
    ],
    roles: { a: kid('Khoa', '🧒'), b: kid('Emma', '👧') },
    dialogue: [
      { who: 'a', en: 'Can I play with you?', vi: 'Mình chơi cùng được không?' },
      { who: 'b', en: 'Sure! Let’s play together!', vi: 'Được chứ! Cùng chơi nhé!' },
      { who: 'a', en: 'Whose turn is it?', vi: 'Đến lượt ai rồi?' },
      { who: 'b', en: 'It’s your turn.', vi: 'Đến lượt bạn.' },
      { who: 'a', en: 'Yes! I got a goal!', vi: 'Yeah! Mình ghi bàn rồi!' },
      { who: 'b', en: 'Well done! Good game!', vi: 'Giỏi quá! Chơi hay lắm!' },
      { who: 'a', en: 'Thanks! Let’s play again!', vi: 'Cảm ơn bạn! Chơi lại nhé!' },
    ],
  },
  {
    slug: 'home',
    order: 8,
    icon: '🏠',
    accent: '#0EA5E9',
    tint: '#E0F2FE',
    title: { vi: 'Ở nhà', en: 'At home' },
    summary: { vi: 'Những câu nói hằng ngày với bố mẹ.', en: 'Everyday words with Mum and Dad.' },
    phrases: [
      { en: 'Good night!', vi: 'Chúc ngủ ngon!' },
      { en: 'Wake up!', vi: 'Dậy đi con!' },
      { en: 'Time for bed.', vi: 'Đến giờ đi ngủ rồi.' },
      { en: 'Wash your hands.', vi: 'Rửa tay đi con.' },
      { en: 'Brush your teeth.', vi: 'Đánh răng đi con.' },
      { en: 'I’m home!', vi: 'Con về rồi ạ!' },
      { en: 'Can I watch TV?', vi: 'Con xem ti vi được không ạ?' },
      { en: 'I love you, Mum.', vi: 'Con yêu mẹ.' },
    ],
    roles: { a: kid('Na', '👧'), b: { name: 'Dad', nameVi: 'Bố', emoji: '👨', label: { vi: 'Bố', en: 'Dad' } } },
    dialogue: [
      { who: 'b', en: 'It’s nine o’clock. Time for bed.', vi: 'Chín giờ rồi. Đến giờ đi ngủ rồi.' },
      { who: 'a', en: 'Can I watch TV, please?', vi: 'Con xem ti vi được không ạ?' },
      { who: 'b', en: 'No, it’s late. Brush your teeth, please.', vi: 'Không được, muộn rồi. Con đi đánh răng đi.' },
      { who: 'a', en: 'OK, Dad.', vi: 'Vâng ạ, bố.' },
      { who: 'b', en: 'Good night. Sleep well.', vi: 'Chúc con ngủ ngon.' },
      { who: 'a', en: 'Good night, Dad. I love you.', vi: 'Chúc bố ngủ ngon. Con yêu bố.' },
    ],
  },
  {
    slug: 'time-weather',
    order: 9,
    icon: '⛅',
    accent: '#06B6D4',
    tint: '#CFFAFE',
    title: { vi: 'Giờ, ngày và thời tiết', en: 'Time, days and weather' },
    summary: { vi: 'Hỏi mấy giờ, hôm nay thứ mấy, trời thế nào.', en: 'Ask the time, the day and the weather.' },
    phrases: [
      { en: 'What time is it?', vi: 'Mấy giờ rồi?' },
      { en: 'It’s seven o’clock.', vi: 'Bảy giờ rồi.' },
      { en: 'What day is it today?', vi: 'Hôm nay là thứ mấy?' },
      { en: 'It’s Monday.', vi: 'Hôm nay là thứ Hai.' },
      { en: 'What’s the weather like?', vi: 'Thời tiết thế nào?' },
      { en: 'It’s sunny.', vi: 'Trời nắng.' },
      { en: 'It’s raining.', vi: 'Trời đang mưa.' },
      { en: 'It’s cold today.', vi: 'Hôm nay trời lạnh.' },
    ],
    roles: { a: kid('Huy', '🧒'), b: kid('Lily', '👧') },
    dialogue: [
      { who: 'a', en: 'What day is it today?', vi: 'Hôm nay là thứ mấy?' },
      { who: 'b', en: 'It’s Saturday.', vi: 'Hôm nay là thứ Bảy.' },
      { who: 'a', en: 'What’s the weather like?', vi: 'Thời tiết thế nào?' },
      { who: 'b', en: 'It’s sunny and hot.', vi: 'Trời nắng và nóng.' },
      { who: 'a', en: 'Let’s go to the park!', vi: 'Cùng ra công viên đi!' },
      { who: 'b', en: 'Good idea! What time is it?', vi: 'Ý hay đấy! Mấy giờ rồi?' },
      { who: 'a', en: 'It’s three o’clock.', vi: 'Ba giờ rồi.' },
    ],
  },
  {
    slug: 'shopping',
    order: 10,
    icon: '🛍️',
    accent: '#F97316',
    tint: '#FFEDD5',
    title: { vi: 'Đi mua sắm', en: 'Shopping' },
    summary: { vi: 'Hỏi giá, chọn đồ và trả tiền.', en: 'Ask prices, choose things and pay.' },
    phrases: [
      { en: 'Can I help you?', vi: 'Cháu cần gì ạ?' },
      { en: 'I want this one, please.', vi: 'Cháu muốn cái này ạ.' },
      { en: 'How much is it?', vi: 'Cái này bao nhiêu tiền ạ?' },
      { en: 'It’s twenty thousand dong.', vi: 'Hai mươi nghìn đồng.' },
      { en: 'It’s too big.', vi: 'Nó to quá.' },
      { en: 'Do you have a small one?', vi: 'Có cái nhỏ không ạ?' },
      { en: 'Here’s the money.', vi: 'Tiền đây ạ.' },
      { en: 'Thank you. Goodbye!', vi: 'Cháu cảm ơn. Tạm biệt!' },
    ],
    roles: { a: kid('Ly', '👧'), b: { name: 'Mr Long', nameVi: 'Chú Long', emoji: '👨‍💼', label: { vi: 'Người bán hàng', en: 'Shopkeeper' } } },
    dialogue: [
      { who: 'b', en: 'Hello! Can I help you?', vi: 'Chào cháu! Cháu cần gì?' },
      { who: 'a', en: 'Yes. I want this ball, please.', vi: 'Dạ. Cháu muốn quả bóng này ạ.' },
      { who: 'b', en: 'The red one?', vi: 'Quả màu đỏ à?' },
      { who: 'a', en: 'Yes, please. How much is it?', vi: 'Vâng ạ. Bao nhiêu tiền ạ?' },
      { who: 'b', en: 'It’s fifty thousand dong.', vi: 'Năm mươi nghìn đồng.' },
      { who: 'a', en: 'Here’s the money.', vi: 'Tiền đây ạ.' },
      { who: 'b', en: 'Thank you. Here’s your ball.', vi: 'Cảm ơn cháu. Bóng của cháu đây.' },
      { who: 'a', en: 'Thank you. Goodbye!', vi: 'Cháu cảm ơn. Tạm biệt!' },
    ],
  },
  {
    slug: 'help',
    order: 11,
    icon: '🧭',
    accent: '#6366F1',
    tint: '#E0E7FF',
    title: { vi: 'Hỏi đường và nhờ giúp', en: 'Directions and help' },
    summary: { vi: 'Hỏi chỗ ở đâu và nhờ người lớn giúp.', en: 'Ask where things are and ask an adult for help.' },
    phrases: [
      { en: 'Where is the toilet?', vi: 'Nhà vệ sinh ở đâu ạ?' },
      { en: 'It’s over there.', vi: 'Ở đằng kia.' },
      { en: 'Turn left.', vi: 'Rẽ trái.' },
      { en: 'Turn right.', vi: 'Rẽ phải.' },
      { en: 'Go straight on.', vi: 'Đi thẳng.' },
      { en: 'Where is my bag?', vi: 'Cặp của con đâu rồi?' },
      { en: 'I’m lost.', vi: 'Cháu bị lạc.' },
      { en: 'Please help me find my mum.', vi: 'Cô giúp cháu tìm mẹ với ạ.' },
    ],
    roles: { a: kid('Tí', '🧒'), b: { name: 'Mrs Lee', nameVi: 'Cô Lee', emoji: '👩‍🦰', label: { vi: 'Cô nhân viên', en: 'Staff' } } },
    dialogue: [
      { who: 'a', en: 'Excuse me. I’m lost.', vi: 'Cô ơi, cho cháu hỏi. Cháu bị lạc.' },
      { who: 'b', en: 'Don’t worry. What’s your name?', vi: 'Đừng lo. Cháu tên là gì?' },
      { who: 'a', en: 'My name is Ti. Please help me find my mum.', vi: 'Cháu tên là Tí. Cô giúp cháu tìm mẹ với ạ.' },
      { who: 'b', en: 'OK. Let’s go to the information desk.', vi: 'Được rồi. Mình cùng ra quầy thông tin nhé.' },
      { who: 'a', en: 'Where is it?', vi: 'Nó ở đâu ạ?' },
      { who: 'b', en: 'It’s over there. Go straight on and turn left.', vi: 'Ở đằng kia. Đi thẳng rồi rẽ trái.' },
      { who: 'a', en: 'Thank you very much.', vi: 'Cháu cảm ơn cô nhiều ạ.' },
    ],
  },
  {
    slug: 'birthday',
    order: 12,
    icon: '🎂',
    accent: '#D946EF',
    tint: '#FAE8FF',
    title: { vi: 'Sinh nhật', en: 'Birthday party' },
    summary: { vi: 'Chúc mừng sinh nhật, tặng quà và cảm ơn.', en: 'Say happy birthday, give presents and say thanks.' },
    phrases: [
      { en: 'Happy birthday!', vi: 'Chúc mừng sinh nhật!' },
      { en: 'This is for you.', vi: 'Cái này tặng bạn.' },
      { en: 'What a nice present!', vi: 'Món quà đẹp quá!' },
      { en: 'How old are you today?', vi: 'Hôm nay bạn bao nhiêu tuổi rồi?' },
      { en: 'Make a wish!', vi: 'Ước đi nào!' },
      { en: 'Let’s sing a song!', vi: 'Cùng hát một bài nhé!' },
      { en: 'Thank you for coming.', vi: 'Cảm ơn bạn đã đến.' },
      { en: 'Let’s have some cake!', vi: 'Cùng ăn bánh nào!' },
    ],
    roles: { a: kid('Vy', '👧'), b: kid('Jack', '👦') },
    dialogue: [
      { who: 'b', en: 'Happy birthday, Vy! This is for you.', vi: 'Chúc mừng sinh nhật Vy! Cái này tặng bạn.' },
      { who: 'a', en: 'Thank you! What a nice present!', vi: 'Cảm ơn bạn! Món quà đẹp quá!' },
      { who: 'b', en: 'How old are you today?', vi: 'Hôm nay bạn bao nhiêu tuổi rồi?' },
      { who: 'a', en: 'I’m ten today.', vi: 'Hôm nay mình mười tuổi.' },
      { who: 'b', en: 'Make a wish!', vi: 'Ước đi nào!' },
      { who: 'a', en: 'Thank you for coming. Let’s have some cake!', vi: 'Cảm ơn bạn đã đến. Cùng ăn bánh nào!' },
    ],
  },
];

/* ------------------------------ helpers ------------------------------ */

export function getSituation(slug: string): Situation | undefined {
  return situations.find((s) => s.slug === slug);
}

/** Every English sentence that needs a recording (phrases + dialogue lines). */
export function allPhraseSentences(): string[] {
  const set = new Set<string>();
  for (const s of situations) {
    for (const p of s.phrases) set.add(p.en);
    for (const d of s.dialogue) set.add(d.en);
  }
  return [...set];
}
