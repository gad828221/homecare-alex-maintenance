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


export function OrderFormModal(props: Record<string, any>) {
  const { Ic, OPERATION_STAGES, additionalPhones, all, brand, calc, cancelled, completed, current,
    customBrand, customDevice, customerLookupLoading, d, date, editingOrder, end, error, followUpForm,
    formData, formStep, handleFormChange, index, isOtherBrand, isOtherDevice, isSubmitting,
    managerWarrantyReason, name, now, order, orderModalScrollRef, orders, pending, phone, previousCustomer,
    reason, rows, saveOrder, setAdditionalPhones, setCustomBrand, setCustomDevice, setFollowUpForm,
    setFormData, setFormStep, setManagerWarrantyReason, setShowOrderModal, showToast, source, start, status,
    technician, technicians, text, top, value } = props;
  return (
        <div className="fixed inset-0 bg-black/80 flex items-start justify-center z-50 p-3 sm:p-4 overflow-y-auto">
          <div ref={orderModalScrollRef} id="order-edit-modal-scroll" className="bg-slate-900 rounded-2xl p-4 sm:p-6 w-full max-w-2xl max-h-[calc(100vh-1.5rem)] overflow-y-auto shadow-xl">
            <div className="flex justify-between mb-4 sticky top-0 bg-slate-900/95 backdrop-blur-sm z-10 pb-3 border-b border-slate-800"><h3 className="text-xl font-bold text-white">{editingOrder ? 'تعديل أوردر' : 'أوردر جديد'}</h3><button type="button" onClick={() => setShowOrderModal(false)} className="text-slate-400 hover:text-white" aria-label="إغلاق نافذة الأوردر"><X size={20} /></button></div>
            {/* Step Indicator */}
            <div className="flex items-center justify-between mb-6 px-2">
              {[1, 2, 3].map((step) => (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center gap-1.5 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs transition-all ${formStep >= step ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/40' : 'bg-slate-800 text-slate-500 border border-slate-700'}`}>
                      {formStep > step ? <Check size={14} /> : step}
                    </div>
                    <span className={`text-[9px] font-black uppercase tracking-tighter ${formStep >= step ? 'text-orange-400' : 'text-slate-600'}`}>
                      {step === 1 ? 'العميل' : step === 2 ? 'الجهاز' : 'التكليف'}
                    </span>
                  </div>
                  {step < 3 && <div className={`flex-1 h-0.5 mx-2 rounded-full transition-all ${formStep > step ? 'bg-orange-600' : 'bg-slate-800'}`}></div>}
                </React.Fragment>
              ))}
            </div>

            <div className="space-y-5">
              <form id="order-main-form" onSubmit={(e) => { e.preventDefault(); if (formStep === 3) saveOrder(e); }} className="space-y-5">
                {/* Step 1: Customer Details */}
                {formStep === 1 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-300">
                    <div className="bg-slate-800/40 p-4 rounded-2xl border border-white/5 space-y-4">
                      <div>
                        <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">مصدر الأوردر <span className="font-bold text-slate-600">(اختياري)</span></label>
                        <select value={String((formData as any).source || 'غير معروف')} onChange={e => handleFormChange('source' as any, e.target.value)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold focus:border-orange-500 outline-none transition-colors">
                          {ORDER_SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
                        </select>
                        <p className="mt-1 text-[10px] font-bold text-slate-500">بيتسجل أوتوماتيك لو العميل جه من إعلان أو خريطة، وتقدر تعدّله.</p>
                      </div>
                      <label className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-[11px] font-bold text-slate-300">
                        <input type="checkbox" checked={Boolean((formData as any).contact_released)} onChange={e => handleFormChange('contact_released' as any, e.target.checked)} className="mt-0.5" />
                        <span>السماح للفني بالتواصل مع العميل في الأوردر المرتجع<span className="block text-[10px] font-bold text-slate-500">مقفول افتراضيًا — الفني بيشوف رقم الأوردر والتاريخ بس.</span></span>
                      </label>
                      <div>
                        <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">رقم الهاتف</label>
                        <div className="relative">
                          <input type="tel" value={formData.phone || ''} onChange={e => handleFormChange('phone', e.target.value)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold focus:border-orange-500 outline-none transition-colors" placeholder="01xxxxxxxxx" required />
                          {customerLookupLoading && <div className="absolute left-3 top-3"><RefreshCw size={16} className="animate-spin text-orange-500" /></div>}
                        </div>
                        <div className="mt-2 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black text-slate-500">أرقام بديلة للعميل <span className="font-bold text-slate-600">(اختياري)</span></span>
                            {additionalPhones.length < 2 && <button type="button" onClick={() => setAdditionalPhones((current) => [...current, ''])} className="inline-flex items-center gap-1 text-[10px] font-black text-orange-400 hover:text-orange-300"><Plus size={13} /> إضافة رقم</button>}
                          </div>
                          {additionalPhones.map((phone, index) => <div key={`admin-additional-phone-${index}`} className="flex items-center gap-2">
                            <Phone size={13} className="shrink-0 text-slate-500" />
                            <input type="tel" value={phone} onChange={(event) => setAdditionalPhones((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-slate-950/50 p-2.5 text-sm font-bold text-white outline-none transition-colors focus:border-orange-500" placeholder={`رقم بديل ${index + 1}`} aria-label={`رقم هاتف بديل ${index + 1}`} />
                            <button type="button" onClick={() => setAdditionalPhones((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10" aria-label="حذف الرقم البديل"><Trash2 size={14} /></button>
                          </div>)}
                        </div>
                        {previousCustomer && (
                          <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 flex items-center justify-between gap-3 animate-in zoom-in-95">
                            <div className="min-w-0">
                              <p className="text-[10px] font-black text-emerald-300">✨ عميل سابق: {previousCustomer.customer_name}</p>
                              <p className="text-[9px] text-emerald-400/80 truncate">{previousCustomer.address}</p>
                            </div>
                            <button type="button" onClick={() => setFormData(c => ({ ...c, customer_name: previousCustomer.customer_name || c.customer_name, address: previousCustomer.address || c.address }))} className="shrink-0 bg-emerald-600 text-white px-2 py-1 rounded-lg text-[9px] font-black">استخدام</button>
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">اسم العميل</label>
                        <input type="text" value={formData.customer_name || ''} onChange={e => handleFormChange('customer_name', e.target.value)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold focus:border-orange-500 outline-none transition-colors" placeholder="الاسم بالكامل" required />
                      </div>
                      <div>
                        <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">العنوان</label>
                        <div className="relative">
                          <textarea rows={2} value={formData.address || ''} onChange={e => handleFormChange('address', e.target.value)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold focus:border-orange-500 outline-none transition-colors" placeholder="العنوان بالتفصيل" />
                          <MapPin size={16} className="absolute left-3 top-3 text-slate-600" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Device & Problem */}
                {formStep === 2 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-300">
                    <div className="bg-slate-800/40 p-4 rounded-2xl border border-white/5 space-y-4">
                      <div>
                        <label className="text-[11px] font-black text-slate-500 uppercase mb-3 block">نوع الجهاز</label>
                        <div className="grid grid-cols-3 gap-2">
                          {DEVICE_TYPES.map(d => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => handleFormChange('device_type', d)}
                              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${formData.device_type === d ? 'bg-orange-600 border-orange-500 text-white shadow-lg' : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-600'}`}
                            >
                              <span className="text-xl">{DEVICE_ICONS[d] || '⚙️'}</span>
                              <span className="text-[9px] font-black">{d}</span>
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => handleFormChange('device_type', 'other')}
                            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${isOtherDevice ? 'bg-orange-600 border-orange-500 text-white shadow-lg' : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-600'}`}
                          >
                            <span className="text-xl"><Ic e="✨" /></span>
                            <span className="text-[9px] font-black">أخرى</span>
                          </button>
                        </div>
                        {isOtherDevice && <input type="text" placeholder="اكتب نوع الجهاز هنا..." value={customDevice} onChange={e => setCustomDevice(e.target.value)} className="w-full bg-slate-950/50 border border-orange-500/30 rounded-xl p-3 mt-3 text-white font-bold outline-none" required />}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">الماركة</label>
                          <select value={formData.brand} onChange={e => handleFormChange('brand', e.target.value)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500 transition-colors">
                            <option value="">اختر الماركة</option>
                            {BRAND_OPTIONS.map(b => <option key={b} value={b}>{b}</option>)}
                            <option value="other">أخرى</option>
                          </select>
                        </div>
                        {isOtherBrand && <div className="self-end"><input type="text" placeholder="ماركة مخصصة" value={customBrand} onChange={e => setCustomBrand(e.target.value)} className="w-full bg-slate-950/50 border border-orange-500/30 rounded-xl p-3 text-white font-bold outline-none" required /></div>}
                      </div>

                      <div>
                        <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">وصف المشكلة</label>
                        <textarea rows={3} value={formData.problem_description || ''} onChange={e => handleFormChange('problem_description', e.target.value)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold focus:border-orange-500 outline-none transition-colors" placeholder="ما هي مشكلة الجهاز؟" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Assignment & Financials */}
                {formStep === 3 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-300">
                    <div className="bg-slate-800/40 p-4 rounded-2xl border border-white/5 space-y-4">
                      <div>
                        <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">الفني المسؤول</label>
                        <div className="relative">
                          <select value={formData.technician} onChange={e => handleFormChange('technician', e.target.value)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500 transition-colors appearance-none">
                            <option value="">لم يتم التعيين بعد</option>
                            {technicians.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                          </select>
                          <Users size={16} className="absolute left-3 top-3.5 text-slate-600 pointer-events-none" />
                        </div>
                      </div>

                      <div className="follow-up-editor rounded-2xl border border-orange-500/20 bg-orange-500/5 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2"><div><h4 className="text-xs font-black text-orange-200">تنظيم المتابعة</h4><p className="mt-1 text-[10px] font-bold text-slate-500">حدد الخطوة التالية حتى لا يتوقف الأوردر بلا مسؤولية</p></div><span className="rounded-full bg-slate-900 px-2 py-1 text-[9px] font-black text-slate-500">إلزامي للمتابعة</span></div>
                        <label className="block text-[11px] font-black text-slate-500 uppercase">1. المرحلة الحالية — الإجراء التالي يظهر تلقائيًا<select value={followUpForm.stage} onChange={e => { const stage = OPERATION_STAGES.find(item => item.value === e.target.value); setFollowUpForm({ ...followUpForm, stage: e.target.value, nextAction: stage?.nextAction || '' }); }} className="mt-1 w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500"><option value="">اختر مرحلة واحدة</option>{OPERATION_STAGES.map(stage => <option key={stage.value} value={stage.value}>{stage.label} ← {stage.nextAction}</option>)}</select></label>
                        <div className="grid grid-cols-2 gap-3">
                          <label className="text-[11px] font-black text-slate-500 uppercase">موعد المتابعة القادم<input type="date" value={followUpForm.followUpDate} onChange={e => setFollowUpForm({ ...followUpForm, followUpDate: e.target.value })} className="mt-1 w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500" /></label>
                          <label className="text-[11px] font-black text-slate-500 uppercase">مسؤول المتابعة<input value={followUpForm.owner} onChange={e => setFollowUpForm({ ...followUpForm, owner: e.target.value })} placeholder="المدير أو اسم الفني" className="mt-1 w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500" /></label>
                        </div>
                        <label className="text-[11px] font-black text-slate-500 uppercase block">سبب التعطيل إن وجد<textarea rows={2} value={followUpForm.blocker} onChange={e => setFollowUpForm({ ...followUpForm, blocker: e.target.value })} placeholder="مثال: في انتظار قطعة أو عدم رد العميل" className="mt-1 w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500" /></label>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">إجمالي المبلغ</label>
                          <div className="relative">
                            <input type="number" value={formData.total_amount || 0} onChange={e => handleFormChange('total_amount', parseFloat(e.target.value) || 0)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold outline-none focus:border-emerald-500 transition-colors" />
                            <span className="absolute left-3 top-3 text-[10px] font-black text-slate-600">ج.م</span>
                          </div>
                        </div>
                        <div>
                          <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">الحالة</label>
                          <select value={formData.status} onChange={e => handleFormChange('status', e.target.value)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500 transition-colors">
                            <option value="pending">معلق</option>
                            <option value="in-progress">قيد التنفيذ</option>
                            <option value="inspected">تم الكشف</option>
                            <option value="completed">مكتمل</option>
                            <option value="cancelled">ملغي</option>
                          </select>
                        </div>
                      </div>

                      {/* v3.9.2: Financial fields now universal for all orders */}
                      <div className="pt-4 border-t border-white/5 space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">ثمن قطع الغيار</label>
                            <div className="relative">
                              <input type="number" value={formData.parts_cost || 0} onChange={e => handleFormChange('parts_cost', parseFloat(e.target.value) || 0)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500 transition-colors" />
                              <span className="absolute left-3 top-3 text-[10px] font-black text-slate-600">ج.م</span>
                            </div>
                          </div>
                          <div>
                            <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">المواصلات</label>
                            <div className="relative">
                              <input type="number" value={formData.transport_cost || 0} onChange={e => handleFormChange('transport_cost', parseFloat(e.target.value) || 0)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500 transition-colors" />
                              <span className="absolute left-3 top-3 text-[10px] font-black text-slate-600">ج.م</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-2 text-xs font-black text-slate-300 cursor-pointer"><input type="checkbox" checked={formData.is_paid} onChange={e => handleFormChange('is_paid', e.target.checked)} className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-emerald-600" /> تم التحصيل</label>
                          <label className="flex items-center gap-2 text-xs font-black text-slate-300 cursor-pointer"><input type="checkbox" checked={formData.invoice_approved} onChange={e => handleFormChange('invoice_approved', e.target.checked)} className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600" /> اعتماد الفاتورة</label>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">فترة الضمان</label>
                            <div className="flex flex-wrap gap-1.5">
                              {WARRANTY_PRESETS.map(preset => (
                                <button key={preset.value} type="button" onClick={() => handleFormChange('warranty_period', preset.value)} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${(formData.warranty_period || '') === preset.value ? 'border-orange-400 bg-orange-600 text-white' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-orange-400'}`}>{preset.label}</button>
                              ))}
                              <button type="button" onClick={() => handleFormChange('warranty_period', NO_WARRANTY_VALUE)} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${(formData.warranty_period || '') === NO_WARRANTY_VALUE ? 'border-rose-400 bg-rose-600 text-white' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-rose-400'}`}>بدون ضمان</button>
                            </div>
                            <input value={formData.warranty_period || ''} onChange={e => handleFormChange('warranty_period', e.target.value)} placeholder="أو اكتب المدة بنفسك، مثال: 18 شهر" className="mt-2 w-full bg-slate-950/50 border border-slate-800 rounded-xl p-2.5 text-[11px] text-white font-bold outline-none focus:border-orange-500" />
                            {String(formData.warranty_period || '').includes('بدون') && (
                              <div className="mt-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-2">
                                <p className="text-[10px] font-black text-rose-200">سبب بدون ضمان (بيظهر في التقارير)</p>
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                  {NO_WARRANTY_REASON_PRESETS.map(reason => (
                                    <button key={reason} type="button" onClick={() => setManagerWarrantyReason(reason)} className={`rounded-full border px-2 py-0.5 text-[9px] font-black transition ${managerWarrantyReason === reason ? 'border-rose-300 bg-rose-600 text-white' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-rose-400'}`}>{reason}</button>
                                  ))}
                                </div>
                                <input value={managerWarrantyReason} onChange={e => setManagerWarrantyReason(e.target.value)} placeholder="أو اكتب سبب قصير" className="mt-1.5 w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2 text-[10px] text-white font-bold outline-none" />
                              </div>
                            )}
                          </div>
                          <div>
                            <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">تاريخ الفاتورة</label>
                            <input type="date" value={formData.invoice_date || new Date().toISOString().split('T')[0]} onChange={e => handleFormChange('invoice_date', e.target.value)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-[11px] text-white font-bold outline-none" />
                          </div>
                        </div>
                        <div>
                          <label className="text-[11px] font-black text-slate-500 uppercase mb-1.5 block">قطع الغيار المستخدمة (للفاتورة)</label>
                          <textarea rows={2} value={formData.parts_used || ''} onChange={e => handleFormChange('parts_used', e.target.value)} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-[11px] text-white font-bold outline-none" placeholder="مثلاً: طلمبة طرد، سير موتور..." />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </form>

              {/* Navigation Buttons (v3.9.2: Moved outside form to prevent accidental submission) */}
              <div className="flex gap-3 pt-4 sticky bottom-0 bg-slate-900 py-3 border-t border-slate-800">
                {formStep > 1 && (
                  <button type="button" onClick={() => setFormStep(s => s - 1)} className="flex-1 h-12 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 active:scale-95">
                    <ChevronRight size={18} /> السابق
                  </button>
                )}
                
                {formStep < 3 ? (
                  <button 
                    type="button" 
                    onClick={() => {
                      if (formStep === 1 && (!formData.customer_name || !formData.phone)) return showToast("يرجى إكمال بيانات العميل", "error");
                      setFormStep(s => s + 1);
                    }} 
                    className="flex-[2] h-12 bg-orange-600 hover:bg-orange-500 text-white rounded-2xl font-black text-xs shadow-lg shadow-orange-900/20 transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    التالي <ChevronLeft size={18} />
                  </button>
                ) : (
                  <button 
                    type="button"
                    onClick={() => {
                      const form = document.getElementById('order-main-form') as HTMLFormElement;
                      if (form) form.requestSubmit();
                    }}
                    disabled={isSubmitting} 
                    className="flex-[2] h-12 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-xs shadow-lg shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    {isSubmitting ? <RefreshCw size={18} className="animate-spin" /> : <Check size={18} />}
                    {editingOrder ? 'حفظ التعديلات' : 'تأكيد وحفظ الأوردر'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
  );
}
