import type { Lang, Localized } from '../types';

export const DEFAULT_LANG: Lang = 'vi';
export const LANG_STORAGE_KEY = 'ek:lang';

/**
 * Interface strings. English learning content (words, examples) is NOT here –
 * it lives in src/data and is always shown in English.
 * Use `{name}` placeholders for values inserted at runtime.
 */
export const ui = {
  // Navigation
  'nav.home': { vi: 'Trang chủ', en: 'Home' },
  'nav.learning': { vi: 'Góc học tập', en: 'My Learning' },
  'nav.vocabulary': { vi: 'Từ vựng', en: 'Vocabulary' },
  'nav.quiz': { vi: 'Đố vui', en: 'Quiz' },
  'nav.parents': { vi: 'Phụ huynh', en: 'Parents' },
  'nav.menu': { vi: 'Mở menu', en: 'Open menu' },
  'nav.close': { vi: 'Đóng menu', en: 'Close menu' },
  'nav.main': { vi: 'Điều hướng chính', en: 'Main navigation' },
  'nav.skip': { vi: 'Bỏ qua, đến nội dung chính', en: 'Skip to main content' },
  'lang.label': { vi: 'Ngôn ngữ giao diện', en: 'Interface language' },
  'lang.switchTo': { vi: 'Chuyển sang tiếng Anh', en: 'Switch to Vietnamese' },

  // Common
  'common.startLearning': { vi: 'Bắt đầu học', en: 'Start Learning' },
  'common.takeQuiz': { vi: 'Làm bài đố', en: 'Take a quiz' },
  'common.words': { vi: 'từ', en: 'words' },
  'common.learned': { vi: 'Đã thuộc', en: 'Learned' },
  'common.listen': { vi: 'Nghe phát âm', en: 'Listen' },
  'common.listenWord': { vi: 'Nghe phát âm từ', en: 'Listen to the word' },
  'common.listenExample': { vi: 'Nghe câu ví dụ', en: 'Listen to the example' },
  'common.seeAll': { vi: 'Xem tất cả', en: 'See all' },
  'common.open': { vi: 'Học ngay', en: 'Learn now' },
  'common.beginner': { vi: 'Cơ bản', en: 'Beginner' },
  'common.elementary': { vi: 'Sơ cấp', en: 'Elementary' },
  'common.back': { vi: 'Quay lại', en: 'Back' },
  'common.completed': { vi: 'Hoàn thành', en: 'Completed' },
  'speech.unsupported': {
    vi: 'Trình duyệt này chưa hỗ trợ phát âm. Hãy thử Chrome, Edge hoặc Safari nhé!',
    en: 'This browser does not support speech. Please try Chrome, Edge or Safari!',
  },
  'speech.noVoice': {
    vi: 'Không tìm thấy giọng đọc tiếng Anh trên thiết bị. Đang dùng giọng mặc định.',
    en: 'No English voice found on this device. Using the default voice.',
  },

  // Home
  'home.eyebrow': { vi: 'Dành cho bé từ 6–12 tuổi', en: 'For kids aged 6–12' },
  'home.heroSubtitle': { vi: 'Học tiếng Anh mỗi ngày theo cách vui nhộn.', en: 'Learn English every day in a fun way.' },
  'home.heroText': {
    vi: 'Thẻ từ có hình ảnh, phát âm chuẩn giọng Mỹ và trò chơi đố vui giúp bé nhớ từ vựng thật lâu.',
    en: 'Picture flashcards, American English pronunciation and fun quizzes help kids remember new words.',
  },
  'home.heroSecondary': { vi: 'Dành cho phụ huynh', en: 'For parents' },
  'home.statWords': { vi: 'từ vựng', en: 'words' },
  'home.statTopics': { vi: 'chủ đề', en: 'topics' },
  'home.statFree': { vi: 'miễn phí, không quảng cáo', en: 'free, no ads' },
  'home.categoriesTitle': { vi: 'Chọn chủ đề em thích', en: 'Pick a topic you like' },
  'home.categoriesLead': {
    vi: 'Mỗi chủ đề có từ 10 từ trở lên, kèm hình minh họa và câu ví dụ đơn giản.',
    en: 'Each topic has at least 10 words with pictures and simple example sentences.',
  },
  'home.featuredTitle': { vi: 'Từ vựng nổi bật', en: 'Featured words' },
  'home.featuredLead': { vi: 'Bấm nút loa để nghe cách đọc nhé!', en: 'Tap the speaker button to hear each word!' },
  'home.howTitle': { vi: 'Học như thế nào?', en: 'How it works' },
  'home.how1Title': { vi: 'Chọn chủ đề', en: 'Pick a topic' },
  'home.how1Text': { vi: 'Động vật, màu sắc, số đếm… chọn chủ đề em thích nhất.', en: 'Animals, colors, numbers… choose your favourite topic.' },
  'home.how2Title': { vi: 'Lật thẻ & nghe', en: 'Flip & listen' },
  'home.how2Text': { vi: 'Xem hình, nghe phát âm và lật thẻ để xem nghĩa tiếng Việt.', en: 'Look at the picture, listen, then flip to see the meaning.' },
  'home.how3Title': { vi: 'Làm bài đố', en: 'Take a quiz' },
  'home.how3Text': { vi: 'Trả lời câu hỏi trắc nghiệm để kiểm tra trí nhớ.', en: 'Answer multiple-choice questions to check what you remember.' },
  'home.how4Title': { vi: 'Theo dõi tiến bộ', en: 'Track progress' },
  'home.how4Text': { vi: 'Xem số từ đã thuộc và chuỗi ngày học liên tục.', en: 'See your learned words and your daily streak.' },
  'home.benefitsTitle': { vi: 'Lợi ích cho bé', en: 'Benefits for children' },
  'home.benefit1Title': { vi: 'Nhớ từ qua hình ảnh', en: 'Learn with pictures' },
  'home.benefit1Text': { vi: 'Hình minh họa giúp bé liên kết từ mới với sự vật thật.', en: 'Pictures connect new words with real things.' },
  'home.benefit2Title': { vi: 'Phát âm chuẩn', en: 'Clear pronunciation' },
  'home.benefit2Text': { vi: 'Nghe giọng đọc tự nhiên, ấm áp và xem phiên âm IPA cho từng từ.', en: 'Hear a warm, natural voice and see IPA for every word.' },
  'home.benefit3Title': { vi: 'Học ít mà đều', en: 'Little and often' },
  'home.benefit3Text': { vi: 'Mỗi ngày 10–15 phút, có chuỗi ngày học để tạo động lực.', en: '10–15 minutes a day, with a streak to stay motivated.' },
  'home.benefit4Title': { vi: 'An toàn cho trẻ', en: 'Safe for kids' },
  'home.benefit4Text': { vi: 'Không quảng cáo, không trò chuyện, không thu thập thông tin cá nhân.', en: 'No ads, no chat, no personal data collected.' },
  'home.ctaTitle': { vi: 'Sẵn sàng học từ mới hôm nay?', en: 'Ready to learn new words today?' },
  'home.ctaText': { vi: 'Chỉ cần 10 phút mỗi ngày!', en: 'Just 10 minutes a day!' },

  // Dashboard
  'learning.title': { vi: 'Góc học tập của em', en: 'My learning corner' },
  'learning.welcome': { vi: 'Chào bạn nhỏ! 👋', en: 'Hello, little learner! 👋' },
  'learning.welcomeText': {
    vi: 'Tiến độ được lưu ngay trên thiết bị này. Cùng học tiếp nhé!',
    en: 'Your progress is saved on this device. Let’s keep learning!',
  },
  'learning.continue': { vi: 'Học tiếp', en: 'Continue learning' },
  'learning.statWords': { vi: 'Từ đã thuộc', en: 'Words learned' },
  'learning.statLessons': { vi: 'Bài đã hoàn thành', en: 'Lessons completed' },
  'learning.statStreak': { vi: 'Chuỗi ngày học', en: 'Learning streak' },
  'learning.statToday': { vi: 'Hôm nay', en: 'Today' },
  'learning.days': { vi: 'ngày', en: 'days' },
  'learning.todayDetail': { vi: '{words} từ mới · {quizzes} bài đố', en: 'New words: {words} · Quizzes: {quizzes}' },
  'learning.categoriesTitle': { vi: 'Chủ đề học', en: 'Learning topics' },
  'learning.recentWordsTitle': { vi: 'Từ vừa học', en: 'Recently studied words' },
  'learning.recentWordsEmpty': { vi: 'Chưa có từ nào. Hãy mở một chủ đề để bắt đầu!', en: 'No words yet. Open a topic to start!' },
  'learning.activityTitle': { vi: 'Hoạt động gần đây', en: 'Recent activity' },
  'learning.activityEmpty': { vi: 'Chưa có hoạt động nào.', en: 'No activity yet.' },
  'learning.activityWord': { vi: 'Đã thuộc từ “{word}”', en: 'Learned “{word}”' },
  'learning.activityLesson': { vi: 'Hoàn thành chủ đề {topic}', en: 'Completed the {topic} topic' },
  'learning.activityQuiz': { vi: 'Làm bài đố {topic}: {score}', en: 'Quiz on {topic}: {score}' },
  'learning.quizHistory': { vi: 'Kết quả đố vui', en: 'Quiz results' },
  'learning.quizEmpty': { vi: 'Chưa làm bài đố nào.', en: 'No quizzes yet.' },
  'learning.weekTitle': { vi: '7 ngày qua', en: 'Last 7 days' },
  'learning.weekHint': { vi: 'Số từ mới thuộc mỗi ngày', en: 'New words learned each day' },
  'learning.reset': { vi: 'Xóa tiến độ', en: 'Reset progress' },
  'learning.resetConfirm': {
    vi: 'Xóa toàn bộ tiến độ học trên thiết bị này? Không thể hoàn tác.',
    en: 'Delete all learning progress on this device? This cannot be undone.',
  },
  'learning.resetDone': { vi: 'Đã xóa tiến độ.', en: 'Progress has been reset.' },
  'learning.justNow': { vi: 'vừa xong', en: 'just now' },
  'learning.minutesAgo': { vi: '{n} phút trước', en: '{n} min ago' },
  'learning.hoursAgo': { vi: '{n} giờ trước', en: '{n} h ago' },
  'learning.daysAgo': { vi: '{n} ngày trước', en: '{n} days ago' },
  'learning.allTopics': { vi: 'Tất cả chủ đề', en: 'All topics' },

  // Vocabulary index
  'vocab.title': { vi: 'Từ vựng theo chủ đề', en: 'Vocabulary by topic' },
  'vocab.lead': {
    vi: 'Chọn một chủ đề để học bằng thẻ từ. Đánh dấu “Đã thuộc” để theo dõi tiến độ.',
    en: 'Choose a topic to study with flashcards. Mark words as “Learned” to track progress.',
  },
  'vocab.totalWords': { vi: '{n} từ vựng trong {c} chủ đề', en: '{n} words in {c} topics' },

  // Lesson / flashcards
  'lesson.allTopics': { vi: 'Tất cả chủ đề', en: 'All topics' },
  'lesson.cardOf': { vi: 'Thẻ {i} / {n}', en: 'Card {i} of {n}' },
  'lesson.learnedOf': { vi: 'Đã thuộc {i} / {n}', en: 'Learned {i} / {n}' },
  'lesson.prev': { vi: 'Thẻ trước', en: 'Previous card' },
  'lesson.next': { vi: 'Thẻ tiếp', en: 'Next card' },
  'lesson.flip': { vi: 'Lật thẻ', en: 'Flip card' },
  'lesson.markLearned': { vi: 'Đánh dấu đã thuộc', en: 'Mark as learned' },
  'lesson.unmark': { vi: 'Đã thuộc ✓', en: 'Learned ✓' },
  'lesson.unmarkLabel': { vi: 'Bỏ đánh dấu đã thuộc', en: 'Unmark as learned' },
  'lesson.tapToFlip': { vi: 'Chạm vào thẻ để lật', en: 'Tap the card to flip' },
  'lesson.meaning': { vi: 'Nghĩa', en: 'Meaning' },
  'lesson.example': { vi: 'Ví dụ', en: 'Example' },
  'lesson.keyboardHint': {
    vi: 'Phím tắt: ← → chuyển thẻ · F lật thẻ · S nghe · L đánh dấu đã thuộc',
    en: 'Shortcuts: ← → change card · F flip · S listen · L mark learned',
  },
  'lesson.wordList': { vi: 'Danh sách từ trong bài', en: 'Words in this lesson' },
  'lesson.quizThis': { vi: 'Đố vui chủ đề này', en: 'Quiz this topic' },
  'lesson.completeTitle': { vi: 'Tuyệt vời! Em đã thuộc hết chủ đề này 🎉', en: 'Amazing! You learned every word in this topic 🎉' },
  'lesson.completeText': { vi: 'Hãy làm bài đố để ôn lại nhé.', en: 'Take a quiz to review them.' },
  'lesson.learnedToast': { vi: 'Giỏi lắm! Đã thuộc “{word}”', en: 'Great job! You learned “{word}”' },
  'lesson.goToCard': { vi: 'Mở thẻ {word}', en: 'Open card {word}' },
  'lesson.otherTopics': { vi: 'Chủ đề khác', en: 'Other topics' },

  // Quiz
  'quiz.title': { vi: 'Đố vui tiếng Anh', en: 'English quiz' },
  'quiz.lead': {
    vi: 'Mỗi lượt có 10 câu hỏi trắc nghiệm, mỗi câu 4 đáp án. Cố lên nào!',
    en: '10 multiple-choice questions per round, 4 answers each. You can do it!',
  },
  'quiz.chooseTopic': { vi: 'Chọn chủ đề', en: 'Choose a topic' },
  'quiz.allTopics': { vi: 'Trộn tất cả chủ đề', en: 'Mix all topics' },
  'quiz.start': { vi: 'Bắt đầu', en: 'Start' },
  'quiz.questionOf': { vi: 'Câu {i} / {n}', en: 'Question {i} of {n}' },
  'quiz.score': { vi: 'Điểm: {n}', en: 'Score: {n}' },
  'quiz.qImage': { vi: 'Đây là gì trong tiếng Anh?', en: 'What is this in English?' },
  'quiz.qMeaning': { vi: 'Từ này nghĩa là gì?', en: 'What does this word mean?' },
  'quiz.qEnglish': { vi: 'Chọn từ tiếng Anh đúng:', en: 'Choose the correct English word:' },
  'quiz.qListen': { vi: 'Nghe và chọn từ đúng:', en: 'Listen and choose the right word:' },
  'quiz.playAgain': { vi: 'Nghe lại', en: 'Play again' },
  'quiz.correct': { vi: 'Chính xác! 🎉', en: 'Correct! 🎉' },
  'quiz.wrong': { vi: 'Chưa đúng rồi. Đáp án là “{answer}”.', en: 'Not quite. The answer is “{answer}”.' },
  'quiz.next': { vi: 'Câu tiếp theo', en: 'Next question' },
  'quiz.finish': { vi: 'Xem kết quả', en: 'See results' },
  'quiz.resultTitle': { vi: 'Kết quả của em', en: 'Your result' },
  'quiz.resultScore': { vi: 'Em trả lời đúng {score} / {total} câu', en: 'You got {score} out of {total} right' },
  'quiz.msgPerfect': { vi: 'Xuất sắc! Hoàn hảo luôn! 🌟', en: 'Perfect! Superstar! 🌟' },
  'quiz.msgGreat': { vi: 'Rất giỏi! Tiếp tục phát huy nhé! 👏', en: 'Great work! Keep it up! 👏' },
  'quiz.msgGood': { vi: 'Khá tốt! Ôn thêm một chút nữa nhé! 💪', en: 'Good try! A little more practice! 💪' },
  'quiz.msgTry': { vi: 'Đừng nản! Hãy học lại thẻ từ rồi thử lại nhé! 📚', en: 'Don’t give up! Review the flashcards and try again! 📚' },
  'quiz.retry': { vi: 'Làm lại', en: 'Try again' },
  'quiz.changeTopic': { vi: 'Đổi chủ đề', en: 'Change topic' },
  'quiz.reviewTitle': { vi: 'Ôn lại các câu sai', en: 'Review your mistakes' },
  'quiz.noMistakes': { vi: 'Không có câu nào sai. Tuyệt vời!', en: 'No mistakes at all. Awesome!' },
  'quiz.historyTitle': { vi: 'Các lần làm gần đây', en: 'Recent attempts' },
  'quiz.historyEmpty': { vi: 'Chưa có kết quả nào. Hãy làm bài đầu tiên!', en: 'No results yet. Take your first quiz!' },
  'quiz.best': { vi: 'Điểm cao nhất', en: 'Best score' },
  'quiz.studyTopic': { vi: 'Học lại chủ đề', en: 'Study this topic' },
  'quiz.answerLabel': { vi: 'Đáp án {n}', en: 'Answer {n}' },

  // Parents
  'parents.title': { vi: 'Góc phụ huynh', en: 'For parents' },
  'parents.lead': {
    vi: 'English Kids giúp con học từ vựng tiếng Anh tại nhà một cách nhẹ nhàng, an toàn và đều đặn.',
    en: 'English Kids helps your child learn English vocabulary at home – gently, safely and regularly.',
  },
  'parents.methodTitle': { vi: 'Phương pháp học', en: 'Learning methodology' },
  'parents.method1Title': { vi: 'Hình ảnh + âm thanh + ngữ cảnh', en: 'Picture + sound + context' },
  'parents.method1Text': {
    vi: 'Mỗi từ có hình minh họa, phát âm, phiên âm IPA và một câu ví dụ ngắn. Học đa giác quan giúp trẻ ghi nhớ lâu hơn.',
    en: 'Every word has a picture, audio, IPA and a short example sentence. Multi-sensory learning helps children remember longer.',
  },
  'parents.method2Title': { vi: 'Chủ động nhớ lại', en: 'Active recall' },
  'parents.method2Text': {
    vi: 'Thẻ lật yêu cầu trẻ tự đoán nghĩa trước khi xem đáp án – cách học được chứng minh là hiệu quả.',
    en: 'Flashcards ask children to guess the meaning before flipping – a proven way to strengthen memory.',
  },
  'parents.method3Title': { vi: 'Luyện tập ngắn, đều đặn', en: 'Short, regular practice' },
  'parents.method3Text': {
    vi: 'Bài học ngắn 10–15 phút, có chuỗi ngày học để tạo thói quen mỗi ngày.',
    en: '10–15 minute sessions and a daily streak build a healthy learning habit.',
  },
  'parents.method4Title': { vi: 'Kiểm tra vui nhộn', en: 'Playful testing' },
  'parents.method4Text': {
    vi: 'Bài đố trắc nghiệm có hình ảnh và nghe – phản hồi ngay lập tức, không áp lực.',
    en: 'Picture and listening quizzes give instant, low-pressure feedback.',
  },
  'parents.agesTitle': { vi: 'Nhóm tuổi', en: 'Age groups' },
  'parents.age1Title': { vi: '6–8 tuổi', en: 'Ages 6–8' },
  'parents.age1Text': {
    vi: 'Bắt đầu với chủ đề Cơ bản: động vật, màu sắc, số đếm, trái cây, gia đình. Phụ huynh nên ngồi cùng con, đọc to và lặp lại từ.',
    en: 'Start with Beginner topics: animals, colors, numbers, fruits, family. Sit with your child, read aloud and repeat words together.',
  },
  'parents.age2Title': { vi: '9–12 tuổi', en: 'Ages 9–12' },
  'parents.age2Text': {
    vi: 'Trẻ có thể tự học các chủ đề Sơ cấp: trường học, cơ thể, thiên nhiên, hoạt động hằng ngày, và tự làm bài đố.',
    en: 'Children can study Elementary topics on their own – school, body, nature, daily activities – and take quizzes independently.',
  },
  'parents.benefitsTitle': { vi: 'Lợi ích khi học', en: 'Learning benefits' },
  'parents.benefit1': { vi: 'Xây dựng vốn từ vựng nền tảng hơn 100 từ thông dụng.', en: 'Builds a foundation of 100+ everyday words.' },
  'parents.benefit2': { vi: 'Làm quen với phát âm chuẩn và phiên âm quốc tế IPA.', en: 'Introduces correct pronunciation and IPA.' },
  'parents.benefit3': { vi: 'Hiểu từ trong câu, không chỉ học từ đơn lẻ.', en: 'Understands words in sentences, not just in isolation.' },
  'parents.benefit4': { vi: 'Rèn tính tự giác và thói quen học mỗi ngày.', en: 'Develops independence and a daily learning habit.' },
  'parents.supportTitle': { vi: 'Phụ huynh có thể hỗ trợ con thế nào?', en: 'How can parents help?' },
  'parents.support1': { vi: 'Đặt giờ học cố định mỗi ngày, ví dụ sau bữa tối 10 phút.', en: 'Set a regular time each day, e.g. 10 minutes after dinner.' },
  'parents.support2': { vi: 'Cùng con đọc to từ và câu ví dụ, khen ngợi khi con cố gắng.', en: 'Read words and examples aloud together and praise effort.' },
  'parents.support3': { vi: 'Dùng từ mới trong đời sống: “Can you give me an apple?”', en: 'Use new words in daily life: “Can you give me an apple?”' },
  'parents.support4': { vi: 'Xem trang Góc học tập để theo dõi tiến độ và chuỗi ngày học của con.', en: 'Check the My Learning page to follow progress and streaks.' },
  'parents.support5': { vi: 'Ưu tiên chất lượng hơn số lượng – thuộc 5 từ còn hơn lướt 50 từ.', en: 'Quality over quantity – mastering 5 words beats skimming 50.' },
  'parents.privacyTitle': { vi: 'Quyền riêng tư & an toàn', en: 'Privacy & safety' },
  'parents.privacy1': { vi: 'Không cần đăng ký tài khoản, không thu thập tên, email hay thông tin cá nhân của trẻ.', en: 'No sign-up. We never collect a child’s name, email or personal data.' },
  'parents.privacy2': { vi: 'Tiến độ học chỉ lưu trong trình duyệt (LocalStorage) trên thiết bị này.', en: 'Progress is stored only in this browser (LocalStorage) on this device.' },
  'parents.privacy3': { vi: 'Không quảng cáo, không trò chuyện công khai, không mạng xã hội, không mã theo dõi bên thứ ba.', en: 'No ads, no public chat, no social features, no third-party trackers.' },
  'parents.privacy4': {
    vi: 'Giọng đọc tự nhiên được tạo sẵn bằng AI mã nguồn mở (Kokoro) và lưu ngay trên website – không gửi dữ liệu ra ngoài.',
    en: 'Natural voice recordings are pre-generated with open-source AI (Kokoro) and hosted on this site – nothing is sent elsewhere.',
  },
  'parents.ctaTitle': { vi: 'Cùng con bắt đầu ngay hôm nay', en: 'Start together today' },

  // Footer
  'footer.tagline': { vi: 'Học tiếng Anh mỗi ngày theo cách vui nhộn.', en: 'Learn English every day in a fun way.' },
  'footer.learn': { vi: 'Học tập', en: 'Learn' },
  'footer.about': { vi: 'Thông tin', en: 'About' },
  'footer.privacy': { vi: 'Không quảng cáo · Không theo dõi · Tiến độ lưu trên thiết bị của bạn', en: 'No ads · No tracking · Progress saved on your device' },
  'footer.copy': { vi: 'Dự án giáo dục phi lợi nhuận.', en: 'A non-profit educational project.' },
} satisfies Record<string, Localized>;

export type UIKey = keyof typeof ui;

export function t(key: UIKey, lang: Lang = DEFAULT_LANG, vars?: Record<string, string | number>): string {
  let s: string = ui[key]?.[lang] ?? ui[key]?.vi ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}
