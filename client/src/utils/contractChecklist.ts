// قائمة فحص زيارة عقد صيانة التكييف (افتراضية وقابلة للتعديل لكل عقد)
export type ChecklistSection = { section: string; items: string[] };

export const DEFAULT_CONTRACT_CHECKLIST: ChecklistSection[] = [
  { section: 'الوحدة الداخلية', items: ['تنظيف الفلاتر', 'تنظيف المبخر والوحدة الداخلية', 'تنظيف وتسليك الصرف', 'فحص المروحة الداخلية', 'فحص الريموت والشاشة', 'فحص التبريد (حرارة الهواء الخارج)'] },
  { section: 'الوحدة الخارجية', items: ['تنظيف المكثف', 'فحص مروحة الوحدة الخارجية', 'فحص الكمبروسر وصوته', 'فحص ضغط الغاز', 'فحص التثبيت والعزل'] },
  { section: 'الكهرباء', items: ['فحص الكابلات والتوصيلات', 'فحص الكونتاكتور', 'قياس الفولت والأمبير', 'فحص مكثف التشغيل', 'فحص الحماية والتأريض'] },
];

// نص (سطر لكل بند، وسطر يبدأ بـ # عنوان قسم) <-> بنية القائمة
export const checklistToText = (list: ChecklistSection[]) => list.map(s => `# ${s.section}\n${s.items.join('\n')}`).join('\n');

export const textToChecklist = (text: string): ChecklistSection[] => {
  const out: ChecklistSection[] = [];
  let cur: ChecklistSection | null = null;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) { cur = { section: line.replace(/^#+\s*/, ''), items: [] }; out.push(cur); continue; }
    if (!cur) { cur = { section: 'بنود الفحص', items: [] }; out.push(cur); }
    cur.items.push(line);
  }
  return out.filter(s => s.items.length > 0);
};

export const itemKey = (section: string, item: string) => `${section}::${item}`;
export type ItemState = 'ok' | 'issue' | 'na';
