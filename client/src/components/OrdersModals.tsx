import ContractsAdmin from './ContractsAdmin';
import InquiriesTab from './InquiriesTab';
import AdsComparisonTab from './AdsComparisonTab';
import { HeadTitle } from "./SEO";
import React, { useState, useEffect, useMemo, useRef, useCallback, useDeferredValue } from 'react';
import {
  Plus, Search, LayoutDashboard, Users, SlidersHorizontal, ChevronDown, ChevronUp, ChevronLeft, ChevronRight,
  CheckCircle2, AlertCircle, Eye, EyeOff,
  Edit, Trash2, RefreshCw, Phone,
  Copy, Check, Trash, Bell,   DollarSign,
  Download, X, Printer, UserPlus, UserMinus, LogOut, Send, Play, LogIn,
  RotateCcw, Clock, MapPin, Star, Cpu, ShieldCheck, Wrench, UserCircle, Wallet,
  ClipboardList, FileCheck, Camera, Navigation, ExternalLink, Pin, PinOff, History, MessageCircle, Sun, Moon, Archive, BarChart3, Megaphone, Inbox, LayoutGrid
} from "lucide-react";
import { supabase } from '../lib/supabaseClient';
import { authedHeaders } from '../lib/authedFetch';
import { sendExternalPush } from '../utils/pushNotifications';
import { useScreenWakeLock } from '../hooks/useScreenWakeLock';
import { formatElapsed, formatOrderDay, formatOrderDateTime, formatOrderDayFull, formatOrderDayShort, getCairoDayString, getElapsedTone, getOrderCreatedValue, parseOrderDate, getEgyptTodayString } from '../utils/orderTiming';
import { ORDER_SOURCES } from '../utils/orderSource';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { createPickupMarker, getPickupTypeLabel, parsePickupReceipt, type PickupReceiptData } from '../utils/pickupReceipt';
import { mergeCompanyTransferMarker, parseCompanyTransfer } from '../utils/companyTransfer';
import { NO_WARRANTY_REASON_PRESETS, NO_WARRANTY_VALUE, WARRANTY_PRESETS, getWarrantyReason, parseWarrantyMonths, setWarrantyReasonMarker } from '../utils/warranty';


export function ManualPushModal(props: Record<string, any>) {
  const { all, handleManualPushSend, manualPushMessage, manualPushSending, manualPushTarget, manualPushTitle,
    name, rows, setManualPushMessage, setManualPushTarget, setManualPushTitle, setShowManualPushModal, tech,
    technicians, text, value } = props;
  return (
        <div className="fixed inset-0 z-[160] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-blue-500/30 bg-slate-900 p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-white">إرسال إشعار خارجي للفنيين</h3>
                <p className="mt-1 text-xs text-slate-400">سيصل إلى الأجهزة المشتركة حتى إذا كان البرنامج مغلقًا.</p>
              </div>
              <button type="button" onClick={() => setShowManualPushModal(false)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="إغلاق"><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <label className="block text-right text-xs font-black text-slate-300">المستلم
                <select value={manualPushTarget} onChange={(e) => setManualPushTarget(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm font-bold text-white outline-none focus:border-blue-500">
                  <option value="all">كل الفنيين المشتركين</option>
                  {technicians.filter((tech: any) => tech.is_active !== false).map((tech: any) => <option key={tech.id} value={String(tech.id)}>{tech.name || `فني ${tech.id}`}</option>)}
                </select>
              </label>
              <label className="block text-right text-xs font-black text-slate-300">عنوان الرسالة
                <input value={manualPushTitle} onChange={(e) => setManualPushTitle(e.target.value)} maxLength={120} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm font-bold text-white outline-none focus:border-blue-500" />
              </label>
              <label className="block text-right text-xs font-black text-slate-300">نص الرسالة
                <textarea value={manualPushMessage} onChange={(e) => setManualPushMessage(e.target.value)} maxLength={1000} rows={4} placeholder="اكتب الرسالة التي تريد إرسالها..." className="mt-1 w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm font-bold text-white outline-none focus:border-blue-500" />
              </label>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowManualPushModal(false)} className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-black text-slate-300 hover:bg-slate-700">إلغاء</button>
                <button type="button" disabled={manualPushSending} onClick={() => { void handleManualPushSend(); }} className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-black text-white shadow-lg shadow-blue-900/30 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50">{manualPushSending ? 'جاري الإرسال...' : 'إرسال الإشعار'}</button>
              </div>
            </div>
          </div>
        </div>
  );
}

export function ReturnModal(props: Record<string, any>) {
  const { all, handleReturnOrder, isSubmitting, returnReason, rows, selectedOrderForReturn, setReturnReason,
    setShowReturnModal, technician, text, value } = props;
  return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border-2 border-rose-500/30 rounded-2xl p-6 w-full max-w-md shadow-2xl shadow-rose-900/20">
            <div className="flex items-center gap-3 mb-4 text-rose-400">
              <RotateCcw size={24} />
              <h3 className="text-xl font-black">إعادة الأوردر كمرتجع</h3>
            </div>
            <p className="text-sm text-slate-400 mb-4 leading-relaxed">سيتم إرجاع الأوردر للفني <strong className="text-white">{selectedOrderForReturn.technician}</strong> وتنبيهه بوجود مشكلة صيانة. يرجى كتابة التحذير أو سبب الإرجاع:</p>
            <textarea
              rows={4}
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              placeholder="مثلاً: الجهاز لا يبرد جيداً، العميل يشتكي من صوت عالي..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white text-sm outline-none focus:border-rose-500 transition-all mb-4"
              required
            />
            <div className="flex gap-3">
              <button
                onClick={handleReturnOrder}
                disabled={isSubmitting || !returnReason.trim()}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 rounded-xl transition-all active:scale-95 disabled:opacity-50"
              >
                {isSubmitting ? 'جاري الإرسال...' : 'إرسال للفني ⚠️'}
              </button>
              <button
                onClick={() => { setShowReturnModal(false); setReturnReason(""); }}
                className="flex-1 bg-slate-800 text-slate-300 font-bold py-3 rounded-xl hover:bg-slate-700 transition-all"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
  );
}

export function TechModal(props: Record<string, any>) {
  const { editingTech, name, phone, saveTechnician, setTechForm, techForm, text, title, username, value } = props;
  return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-4">{editingTech ? 'تعديل فني' : 'فني جديد'}</h3>
            <form onSubmit={saveTechnician} className="space-y-4">
              <input type="text" placeholder="الاسم" value={techForm.name} onChange={e => setTechForm({...techForm, name: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" required />
              <input type="text" placeholder="رقم الهاتف" value={techForm.phone} onChange={e => setTechForm({...techForm, phone: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" />
              <input type="text" placeholder="التخصص" value={techForm.specialization} onChange={e => setTechForm({...techForm, specialization: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" />
              <input type="text" placeholder="اسم المستخدم" value={techForm.username} onChange={e => setTechForm({...techForm, username: e.target.value})} readOnly={!!editingTech} title={editingTech ? "اسم المستخدم هو هوية الدخول ولا يمكن تغييره" : ""} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" />
              <input type="password" placeholder={editingTech ? 'كلمة المرور (اتركها فارغة بدون تغيير)' : 'كلمة المرور'} value={techForm.password} onChange={e => setTechForm({...techForm, password: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" required={!editingTech} />
              <input type="number" placeholder="نسبة الفني (%)" value={techForm.profit_percentage} onChange={e => setTechForm({...techForm, profit_percentage: parseInt(e.target.value)})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" />
              <label className="flex items-center gap-2 text-slate-300"><input type="checkbox" checked={techForm.is_active} onChange={e => setTechForm({...techForm, is_active: e.target.checked})} /> نشط</label>
              <button type="submit" className="w-full bg-orange-600 text-white py-2 rounded-lg font-bold">حفظ</button>
            </form>
          </div>
        </div>
  );
}

export function PartnerModal(props: Record<string, any>) {
  const { addNotification, canManagePartners, editingPartner, error, fetchAPI, fetchPartners, name,
    partnerForm, partners, phone, setEditingPartner, setPartnerForm, setShowPartnerModal, showToast, text,
    value } = props;
  return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-4">{editingPartner ? 'تعديل شريك' : 'إضافة شريك'}</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              if (!canManagePartners) return showToast("مدير العمليات لا يملك صلاحية تعديل الشركاء", "error");
              try {
                if (editingPartner) await fetchAPI(`partners?id=eq.${editingPartner.id}`, { method: 'PATCH', body: JSON.stringify(partnerForm) });
                else await fetchAPI('partners', { method: 'POST', body: JSON.stringify(partnerForm) });
                await addNotification(editingPartner ? 'تعديل شريك' : 'إضافة شريك', `تم ${editingPartner ? 'تعديل' : 'إضافة'} الشريك ${partnerForm.name}`);
                setShowPartnerModal(false); setEditingPartner(null); setPartnerForm({ name: '', share_percentage: 0, phone: '', is_active: true });
                fetchPartners();
              } catch (err) { console.error(err); }
            }} className="space-y-4">
              <input type="text" placeholder="اسم الشريك" value={partnerForm.name} onChange={e => setPartnerForm({...partnerForm, name: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" required />
              <input type="number" placeholder="نسبة الربح (%)" value={partnerForm.share_percentage} onChange={e => setPartnerForm({...partnerForm, share_percentage: parseFloat(e.target.value)})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" required />
              <input type="text" placeholder="رقم الهاتف" value={partnerForm.phone} onChange={e => setPartnerForm({...partnerForm, phone: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" />
              <label className="flex items-center gap-2 text-slate-300"><input type="checkbox" checked={partnerForm.is_active} onChange={e => setPartnerForm({...partnerForm, is_active: e.target.checked})} /> نشط</label>
              <button type="submit" className="w-full bg-orange-600 text-white py-2 rounded-lg font-bold">حفظ</button>
            </form>
          </div>
        </div>
  );
}

export function CashModal(props: Record<string, any>) {
  const { EXPENSE_CATEGORIES, addCashEntry, amount, canEditDelete, cashForm, closeTechChoice,
    closeTechPicker, confirmCloseTechPicker, date, editingCash, income, name, setCashForm,
    setCloseTechChoice, setCloseTechPicker, technicians, text, value } = props;
  return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-4">{editingCash ? 'تعديل حركة' : 'إضافة حركة'}</h3>
            <form onSubmit={addCashEntry} className="space-y-4">
              <select value={cashForm.type} onChange={e => setCashForm({...cashForm, type: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white"><option value="income">💰 دخل</option><option value="expense">💸 مصروف</option></select>
              {cashForm.type === 'expense' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">نوع المصروف <span className="text-rose-400">*</span></label>
                  <select value={cashForm.category || ''} onChange={e => setCashForm({...cashForm, category: e.target.value})} required className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white">
                    <option value="">— اختر نوع المصروف —</option>
                    {EXPENSE_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </div>
              )}
              <input type="number" placeholder="المبلغ" value={cashForm.amount} onChange={e => setCashForm({...cashForm, amount: parseFloat(e.target.value)})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" required />
              <input type="text" placeholder="الوصف" value={cashForm.description} onChange={e => setCashForm({...cashForm, description: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" required />
              <input type="date" value={cashForm.date} onChange={e => setCashForm({...cashForm, date: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" required />
              <button type="submit" className="w-full bg-orange-600 text-white py-2 rounded-lg font-bold">حفظ</button>
            </form>
          </div>
        </div>
      )}

      {closeTechPicker && canEditDelete() && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4" dir="rtl">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-md border border-orange-500/30">
            <h3 className="text-xl font-bold text-white mb-2">اختر الفني</h3>
            <p className="text-sm text-slate-400 mb-4">لا يمكن إغلاق الأوردر بدون فني. اختر الفني ليكتمل الإغلاق ويُحسب نصيبه من نسبته.</p>
            <select value={closeTechChoice} onChange={(e) => setCloseTechChoice(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500">
              <option value="">— اختر الفني —</option>
              {technicians.filter((t: any) => t.is_active !== false && String(t.name || '').trim()).map((t: any) => (
                <option key={t.id} value={t.name}>{t.name} ({t.profit_percentage ?? 50}%)</option>
              ))}
            </select>
            <div className="flex gap-3 mt-5">
              <button type="button" onClick={confirmCloseTechPicker} disabled={!closeTechChoice} className="flex-1 bg-orange-600 disabled:opacity-40 text-white font-black py-3 rounded-xl">تأكيد وإغلاق الأوردر</button>
              <button type="button" onClick={() => { setCloseTechPicker(null); setCloseTechChoice(''); }} className="flex-1 bg-slate-800 text-slate-300 font-bold py-3 rounded-xl">إلغاء</button>
            </div>
          </div>
        </div>
  );
}

export function SettleModal(props: Record<string, any>) {
  const { handleSettleChange, name, selectedOrder, settleForm, submitSettlement, technician, technicians,
    text, value } = props;
  return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-4">تصفية الأوردر</h3>
            <div className="space-y-4">
              <div><label className="text-sm text-slate-400">المبلغ الإجمالي</label><input type="number" value={settleForm.total_amount} onChange={(e) => handleSettleChange('total_amount', e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" /></div>
              <div><label className="text-sm text-slate-400">قطع غيار</label><input type="number" value={settleForm.parts_cost} onChange={(e) => handleSettleChange('parts_cost', e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" /></div>
              <div><label className="text-sm text-slate-400">مواصلات</label><input type="number" value={settleForm.transport_cost} onChange={(e) => handleSettleChange('transport_cost', e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" /></div>
              <div className="bg-slate-800 p-3 rounded-lg space-y-2">
                <div className="flex justify-between"><span className="text-slate-400">الصافي:</span><span className="text-white font-bold">{settleForm.net_amount} ج.م</span></div>
                <div className="flex justify-between"><span className="text-slate-400">نصيب الفني ({technicians.find(t => t.name === selectedOrder?.technician)?.profit_percentage ?? 50}%):</span><span className="text-green-400 font-bold">{settleForm.technician_share} ج.م</span></div>
                <div className="flex justify-between"><span className="text-slate-400">نصيب الشركة:</span><span className="text-orange-400 font-bold">{settleForm.company_share} ج.م</span></div>
              </div>
              <button onClick={() => { if (!window.confirm(`مراجعة نهائية لتحصيل ${Number(settleForm.total_amount || 0).toLocaleString('ar-EG')} ج.م من الأوردر ${selectedOrder.order_number}؟`)) return; void submitSettlement(); }} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 rounded-lg font-bold">تأكيد التصفية بعد المراجعة</button>
            </div>
          </div>
        </div>
  );
}

export function UserModal(props: Record<string, any>) {
  const { all, data, editingUserAccount, name, role, saveUserAccount, setShowUserModal, setUserForm, tech,
    text, title, userForm, username, value } = props;
  return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[200] p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                <UserPlus className="text-orange-500" /> {editingUserAccount ? 'تعديل بيانات مستخدم' : 'إضافة مستخدم جديد'}
              </h3>
              <button onClick={() => setShowUserModal(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={saveUserAccount} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mr-2">الاسم الكامل</label>
                <input type="text" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-orange-500 transition-all" placeholder="مثلاً: أحمد محمد" required />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mr-2">اسم المستخدم (للدخول)</label>
                <input type="text" value={userForm.username} onChange={e => setUserForm({...userForm, username: e.target.value})} readOnly={!!editingUserAccount} title={editingUserAccount ? "اسم المستخدم هو هوية الدخول ولا يمكن تغييره" : ""} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-orange-500 transition-all" placeholder="username" required />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mr-2">كلمة المرور</label>
                <input type="text" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-orange-500 transition-all" placeholder={editingUserAccount ? 'اتركها فارغة بدون تغيير' : '123456'} required={!editingUserAccount} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mr-2">الصلاحية (الدور)</label>
                <select value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-orange-500 transition-all">
                  <option value="admin">مدير عام (صلاحيات كاملة)</option>
                  <option value="manager">مدير فرع (تعديل وتحصيل)</option>
                  <option value="data-entry">مدخل بيانات (إضافة فقط)</option>
                  <option value="tech">فني (يفتح برنامج الفنيين)</option>
                  <option value="viewer">مشاهد (رؤية فقط)</option>
                </select>
              </div>
              <div className="flex items-center gap-2 py-2">
                <input type="checkbox" id="user_active" checked={userForm.is_active} onChange={e => setUserForm({...userForm, is_active: e.target.checked})} className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-orange-600 focus:ring-orange-500" />
                <label htmlFor="user_active" className="text-sm text-slate-300 font-bold">الحساب نشط ويسمح له بالدخول</label>
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-black py-4 rounded-xl transition-all active:scale-95 shadow-xl shadow-orange-900/20 mt-4">
                {editingUserAccount ? 'تحديث البيانات' : 'إنشاء الحساب الآن'}
              </button>
            </form>
          </div>
        </div>
  );
}
