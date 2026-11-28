import { getLocales } from 'expo-localization';
import { createContext, useContext, useState, type ReactNode } from 'react';

export type Language = 'en' | 'he' | 'zh';

export const languageNames = { en: 'English', he: 'עברית', zh: '简体中文' };
export const languages: Language[] = ['en', 'he', 'zh'];

const copy = {
  en: {
    app: 'Little Professor',
    language: 'Language',
    settings: 'Settings',
    theme: 'Theme',
    themeModes: { light: 'Light', dark: 'Dark' },
    greeting: "Hi, I'm Verity! Your personal helper friend, ask me anything, I know everything",
    showHint: 'Ask Verity for a hint',
    muteMusic: 'Mute music',
    unmuteMusic: 'Unmute music',
    hints: {
      add: 'Split the second number into tens and ones. Add the tens first, then the ones.',
      sub: 'Imagine a number line. Start at the first number and move left by the second. You can cross zero.',
      multiply: 'Think of the second number as the number of equal groups. Put the first number in each group.',
      div: 'Look for the largest multiple of the divisor that fits inside the first number. Count the full groups.',
      mod: 'Take away full groups of the divisor until what is left is smaller than one group.',
      divide: 'Use long division and keep going to the third decimal digit so you can round the second.',
      power: 'Write the base as a factor once for each count in the exponent, then multiply those factors.',
    },
    difficulty: 'Choose your level',
    levels: ['Easy', 'Medium', 'Hard'],
    modes: ['Quick round', 'Free practice'],
    modeDetails: ['10 mixed questions', 'Pick an operation, play at your pace'],
    operation: 'Choose an operation',
    operations: {
      add: 'Addition', sub: 'Subtraction', multiply: 'Multiplication',
      div: 'Whole-number division', mod: 'Remainder', divide: 'Decimal division', power: 'Powers',
    },
    start: 'Start playing',
    back: 'Back',
    finish: 'Finish',
    question: 'Question',
    correctCount: 'Correct',
    input: 'Your answer',
    check: 'Check answer',
    next: 'Next question',
    results: 'See results',
    hint: {
      div: 'Enter the whole-number quotient.',
      mod: 'Enter the remainder after division.',
      divide: 'Round your answer to two decimal places.',
      power: 'Raise the first number to the power of the second.',
    },
    correct: ['Nicely done!', 'You got it!', 'Exactly right!'],
    wrong: ['Not quite. Good try!', 'That’s not it. Keep going!', 'Not this time. On to the next one!'],
    answer: 'Correct answer',
    sign: 'Change sign',
    decimal: 'Decimal point',
    erase: 'Delete last character',
    done: 'Practice complete',
    score: 'Score',
    total: 'Answered',
    empty: 'You finished before answering a question.',
    grades: ['Needs practice', 'Pass', 'Fairly good', 'Good', 'Very good', 'Excellent'],
    again: 'Play again',
    home: 'Back to home',
  },
  he: {
    app: 'הפרופסור הקטן',
    language: 'שפה',
    settings: 'הגדרות',
    theme: 'ערכת צבעים',
    themeModes: { light: 'בהירה', dark: 'כהה' },
    greeting: 'היי, אני וריטי! אני החבר שעוזר לך. אפשר לשאול אותי הכול, אני יודע הכול!',
    showHint: 'לבקש רמז מווריטי',
    muteMusic: 'השתקת המוזיקה',
    unmuteMusic: 'הפעלת המוזיקה',
    hints: {
      add: 'פרקו את המספר השני לעשרות ולאחדות. הוסיפו תחילה את העשרות ואז את האחדות.',
      sub: 'דמיינו ציר מספרים. התחילו במספר הראשון וזוזו שמאלה לפי המספר השני. אפשר לעבור את האפס.',
      multiply: 'המספר השני הוא מספר הקבוצות הזהות. בכל קבוצה יש כמות השווה למספר הראשון.',
      div: 'חפשו את הכפולה הגדולה ביותר של המחלק שאינה עולה על המספר הראשון. ספרו את הקבוצות השלמות.',
      mod: 'החסירו קבוצות שלמות בגודל המחלק, עד שמה שנשאר קטן מקבוצה אחת.',
      divide: 'המשיכו בחילוק ארוך עד הספרה השלישית אחרי הנקודה, כדי לדעת איך לעגל את השנייה.',
      power: 'כתבו את הבסיס בתור גורם כמספר הפעמים שמציין המעריך, ואז הכפילו את הגורמים.',
    },
    difficulty: 'בחירת רמת קושי',
    levels: ['קל', 'בינוני', 'קשה'],
    modes: ['סיבוב מהיר', 'תרגול חופשי'],
    modeDetails: ['10 תרגילים מגוונים', 'בחירת פעולה ותרגול בקצב שלך'],
    operation: 'בחירת פעולה',
    operations: {
      add: 'חיבור', sub: 'חיסור', multiply: 'כפל', div: 'חילוק שלם',
      mod: 'שארית', divide: 'חילוק עשרוני', power: 'חזקה',
    },
    start: 'מתחילים לשחק',
    back: 'חזרה',
    finish: 'סיום',
    question: 'תרגיל',
    correctCount: 'תשובות נכונות',
    input: 'התשובה שלך',
    check: 'בדיקת תשובה',
    next: 'לתרגיל הבא',
    results: 'לתוצאות',
    hint: {
      div: 'יש להזין את המנה השלמה.',
      mod: 'יש להזין את השארית אחרי החילוק.',
      divide: 'יש לעגל את התשובה לשתי ספרות אחרי הנקודה.',
      power: 'יש להעלות את המספר הראשון בחזקת המספר השני.',
    },
    correct: ['יפה מאוד!', 'כל הכבוד!', 'תשובה נכונה!'],
    wrong: ['לא בדיוק. ניסיון יפה!', 'התשובה שגויה, ממשיכים לתרגיל הבא!', 'לא הפעם. ננסה בתרגיל הבא!'],
    answer: 'התשובה הנכונה',
    sign: 'שינוי סימן',
    decimal: 'נקודה עשרונית',
    erase: 'מחיקת התו האחרון',
    done: 'התרגול הסתיים',
    score: 'ציון',
    total: 'תרגילים שנענו',
    empty: 'התרגול הסתיים לפני שנענתה שאלה.',
    grades: ['לא מספיק טוב', 'מספיק', 'כמעט טוב', 'טוב', 'טוב מאוד', 'מצוין'],
    again: 'לשחק שוב',
    home: 'חזרה למסך הבית',
  },
  zh: {
    app: '小小教授',
    language: '语言',
    settings: '设置',
    theme: '主题',
    themeModes: { light: '浅色', dark: '深色' },
    greeting: '你好，我是维里蒂！我是你的小帮手。有什么尽管问我，我什么都知道！',
    showHint: '向维里蒂要提示',
    muteMusic: '关闭音乐',
    unmuteMusic: '开启音乐',
    hints: {
      add: '把第二个数拆成十位和个位。先加整十，再加个位。',
      sub: '想象一条数轴。从第一个数出发，向左移动第二个数那么多步。可以越过零。',
      multiply: '把第二个数看作组数，每组都有第一个数那么多。',
      div: '找出不超过第一个数的最大除数倍数，再数一数有多少个完整的组。',
      mod: '每次减去一整组，直到剩下的数比一组还少。每组的大小就是除数。',
      divide: '用竖式除法算到小数点后第三位，再用它判断第二位要不要进一。',
      power: '把底数写成相乘的因数，因数的个数由指数决定。',
    },
    difficulty: '选择难度',
    levels: ['简单', '中等', '困难'],
    modes: ['快速挑战', '自由练习'],
    modeDetails: ['10 道混合运算题', '选择运算类型，按自己的节奏练习'],
    operation: '选择运算类型',
    operations: {
      add: '加法', sub: '减法', multiply: '乘法', div: '求整数商',
      mod: '求余数', divide: '小数除法', power: '乘方',
    },
    start: '开始练习',
    back: '返回',
    finish: '结束',
    question: '题目',
    correctCount: '答对',
    input: '你的答案',
    check: '提交答案',
    next: '下一题',
    results: '查看结果',
    hint: {
      div: '请输入整数商。',
      mod: '请输入相除后的余数。',
      divide: '请将答案四舍五入到小数点后两位。',
      power: '第一个数是底数，第二个数是指数。',
    },
    correct: ['答对了！', '真棒！', '完全正确！'],
    wrong: ['差一点，下次加油！', '这题答错了，继续加油！', '这次没答对，下一题再试试！'],
    answer: '正确答案',
    sign: '切换正负号',
    decimal: '小数点',
    erase: '删除最后一位',
    done: '练习完成',
    score: '得分',
    total: '已答题数',
    empty: '本次练习还没有作答。',
    grades: ['还需练习', '及格', '尚可', '良好', '很好', '优秀'],
    again: '再玩一次',
    home: '返回首页',
  },
};

function initialLanguage(): Language {
  const language = getLocales()[0]?.languageCode;
  if (language === 'he' || language === 'iw') return 'he';
  if (language === 'zh') return 'zh';
  return 'en';
}

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
  words: typeof copy.en;
  rtl: boolean;
} | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(initialLanguage);
  return (
    <LanguageContext.Provider value={{ language, setLanguage, words: copy[language], rtl: language === 'he' }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('LanguageProvider is missing.');
  return context;
}
