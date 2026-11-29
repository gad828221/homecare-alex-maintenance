export type OrderWorkflowStage = 'new' | 'scheduled' | 'in_progress' | 'blocked' | 'ready_collection' | 'closed';

export const ORDER_WORKFLOW_STAGES = [
  { value: 'new', label: 'اتصال وموعد', shortLabel: 'اتصال وموعد', tone: 'blue', description: 'التواصل مع العميل وتحديد موعد الزيارة', nextAction: 'اتصل بالعميل واتفق على الموعد' },
  { value: 'in_progress', label: 'جاري التنفيذ', shortLabel: 'تنفيذ', tone: 'teal', description: 'الفني ينفذ الزيارة أو الإصلاح', nextAction: 'حدّث نتيجة الخدمة' },
  { value: 'ready_collection', label: 'تصفية وإغلاق', shortLabel: 'تصفية وإغلاق', tone: 'emerald', description: 'الإجراء المالي النهائي: إصلاح أو رسوم زيارة', nextAction: 'افتح التصفية' },
  { value: 'closed', label: 'مغلق', shortLabel: 'مغلق', tone: 'slate', description: 'تمت التصفية والإغلاق النهائي', nextAction: 'لا يوجد' }
] as const;

export const ORDER_WORKFLOW_ACTIONS = [
  'اتصل بالعميل',
  'حدد الموعد',
  'ابدأ التنفيذ',
  'سجّل رفض أو تأجيل وسببه',
  'افتح التصفية وسجّل المبلغ المحصل',
  'أغلق الأوردر'
] as const;

const LEGACY_STAGE_ALIASES: Record<string, OrderWorkflowStage> = {
  contact: 'new',
  scheduled: 'new',
  inspected: 'in_progress',
  'in-progress': 'in_progress',
  in_progress: 'in_progress',
  blocked: 'new',
  deferred: 'new',
  returned: 'new',
  completed: 'closed',
  cancelled: 'closed'
};

export const normalizeOrderWorkflowStage = (value: unknown): OrderWorkflowStage => {
  const raw = String(value || '').trim();
  if (raw === 'new') return 'new';
  return LEGACY_STAGE_ALIASES[raw] || 'new';
};

export const getOrderWorkflowStage = (order: any): OrderWorkflowStage => {
  const savedStage = String(order?.admin_notes || '').match(/\[بيانات المتابعة:\s*(\{.*?\})\]/)?.[1];
  if (savedStage) {
    try {
      const parsed = JSON.parse(savedStage);
      if (parsed?.stage) return normalizeOrderWorkflowStage(parsed.stage);
    } catch {
      // Fall through to the database status for legacy records.
    }
  }
  return normalizeOrderWorkflowStage(order?.status);
};

export const getOrderWorkflowStageMeta = (stage: unknown) => {
  const normalized = normalizeOrderWorkflowStage(stage);
  return ORDER_WORKFLOW_STAGES.find((item) => item.value === normalized) || ORDER_WORKFLOW_STAGES[0];
};

export const getOrderWorkflowIndex = (stage: unknown) => {
  const normalized = normalizeOrderWorkflowStage(stage);
  return ORDER_WORKFLOW_STAGES.findIndex((item) => item.value === normalized);
};
