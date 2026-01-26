/**
 * Demo chat messages for live chat simulation
 * Soccer-related Arabic messages for Al-Ahli vs Al-Hilal match
 */

export interface DemoMessage {
  username: string
  message: string
  team?: 'home' | 'away'
  badge?: 'mod'
}

export const DEMO_MESSAGES: DemoMessage[] = [
  { username: "نواف_الجمهور", message: "يا ساتر على البداية!! 🔥", team: 'home' },
  { username: "راشد", message: "الروح القتالية للاهلي غير اليوم 💚", team: 'home' },
  { username: "عمر", message: "الزعيم دائما يمرض ولا يموت 💙", team: 'away' },
  { username: "بندر", message: "مباراة مجنونة بكل المقاييس!", team: 'home' },
  { username: "سلطان", message: "التعادل عادل للفريقين صراحة", team: 'away' },
  { username: "يوسف", message: "توهنا في نص الملعب يا عالم", team: 'home' },
  { username: "وليد", message: "3-3! مين كان يتوقع؟ 😱", team: 'away' },
  { username: "مشعل", message: "افضل كلاسيكو شفته من سنين", team: 'home' },
  { username: "تركي", message: "ضغط كبير في الدقائق الاخيرة", team: 'away' },
  { username: "ناصر", message: "شكرا للفريقين على الامتاع 🙌", team: 'home' },
  { username: "فيصل_S1", message: "يا جماعة ايش اللي قاعد يصير؟ هبال!!", team: 'away' },
  { username: "ابو_سعود", message: "الحكم ناوي على ايش؟", team: 'home' },
  { username: "خالد_الاهلاوي", message: "💚💚💚💚💚💚💚", team: 'home' },
  { username: "صالح_Hilal", message: "ما قصرتوا يا وحوش 💙💪", team: 'away' },
  { username: "عبدالرحمن", message: "الدفاع شوارع اليوم عند الاثنين", team: 'away' },
  { username: "محمد_33", message: "هدف عالمي وربي!", team: 'home' },
  { username: "فهد_90", message: "باقي وقت.. نقدر نجيب الرابع!", team: 'away' },
  { username: "عزوز", message: "وش ذا الانقاذ يا بطل!!", team: 'home' },
  { username: "سلمان", message: "الله على المتعة يا دورينا", team: 'home' },
  { username: "ماجد", message: "تمريرة من كوكب اخر ✨", team: 'away' },
  { username: "أحمد_التايغر", message: "وين الفار؟ ضربة جزاء واضحة!!", team: 'home' },
  { username: "بدر", message: "مباراة للتاريخ والله", team: 'away' },
  { username: "نايف", message: "يا رباااااااه!!", team: 'home' },
  { username: "سعد", message: "الوسط ضايع تماماً", team: 'away' },
  { username: "ثامر", message: "تغييرات المدرب ممتازة", team: 'home' },
  { username: "ريان", message: "يا سلام على التكتيك", team: 'away' },
  { username: "حاتم", message: "تعبنا من الاعصاب هذي 😂", team: 'home' },
  { username: "باسم", message: "الهلال راجع بقوة", team: 'away' },
  { username: "رائد", message: "جمهور الاهلي هو الرقم 1", team: 'home' },
  { username: "زياد", message: "اللي ما شاف المباراة فاته نص عمره", team: 'away' },
  { username: "عدنان", message: "المعلق اليوم حريقة 🔥", team: 'home' },
  { username: "هاني", message: "نبي الرابع يا شباب!", team: 'away' },
  { username: "هشام", message: "استحواذ بدون خطورة!", team: 'home' },
  { username: "قاسم", message: "ركنية اخيرة.. الله يستر", team: 'away' },
  { username: "ايمن", message: "مباراة الموسم بلا منازع", team: 'home' },
  { username: "وائل", message: "ياخي ايش القوة هذي!", team: 'away' },
  { username: "سامي", message: "الاهلي ملك العودة", team: 'home' },
  { username: "فؤاد", message: "الدوري ولع يا اخوان 🔥🔥🔥", team: 'away' },
  { username: "مروان", message: "برافو شباب.. اداء مشرف", team: 'home' },
  { username: "مصعب", message: "3-3 نتيجة عادلة جداً", team: 'away' },
]
