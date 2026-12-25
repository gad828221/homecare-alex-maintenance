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


export function ArchivedSection(props: Record<string, any>) {
  const { all, archiveDateFilter, archiveSearchTerm, archiveSummary, archivedOrders, brand, canEditDelete,
    cancelled, card, completed, date, deleteOrder, filteredArchivedOrders, getOrderSettlementValue,
    invoiceHref, isViewer, order, pending, phone, returned, row, sendWhatsApp, setArchiveDateFilter,
    setArchiveSearchTerm, setEditingOrder, setFormData, setFormStep, setShowOrderModal,
    setVisibleArchivedCount, start, status, stopUrgentAlert, technician, text, top, value } = props;
  return (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-2xl">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Plus className="rotate-45 text-indigo-400" /> أرشيف الأوردرات القديمة
                </h2>
                <p className="text-xs text-slate-400 mt-1">كل الأوردرات التي مر على إنشائها أكثر من 15 يومًا، مهما كانت حالتها.</p>
              </div>
              <div className="bg-indigo-600 text-white px-4 py-1 rounded-full text-xs font-bold">
                {archivedOrders.length} أوردر
              </div>
            </div>

            <div className="bg-slate-900/70 border border-indigo-500/20 rounded-2xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-300" size={18} />
                  <input
                    type="search"
                    value={archiveSearchTerm}
                    onChange={(event) => setArchiveSearchTerm(event.target.value)}
                    placeholder="ابحث باسم العميل أو الفني أو رقم الهاتف..."
                    aria-label="البحث في الأرشيف باسم العميل أو الفني أو رقم الهاتف"
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pr-10 pl-3 text-sm font-bold text-white outline-none transition focus:border-indigo-400"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 whitespace-nowrap">
                  {archiveSearchTerm && <span className="rounded-full bg-indigo-500/15 px-3 py-2 text-indigo-300">نتائج البحث: {filteredArchivedOrders.length}</span>}
                  {archiveSearchTerm && <button type="button" onClick={() => setArchiveSearchTerm('')} className="rounded-xl bg-slate-800 px-3 py-2 text-slate-300 transition hover:bg-slate-700">مسح البحث</button>}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
                <span className="text-[10px] font-black text-slate-500">تصفية زمنية:</span>
                <input type="date" value={archiveDateFilter} onChange={event => { setArchiveDateFilter(event.target.value); setVisibleArchivedCount(15); }} className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-white" aria-label="اختيار تاريخ الأرشيف" />
                <button type="button" onClick={() => { setArchiveDateFilter(''); setVisibleArchivedCount(15); }} className="rounded-xl bg-slate-800 px-3 py-2 text-[10px] font-black text-slate-300 hover:bg-slate-700">كل التواريخ</button>
                <span className="mr-auto text-[10px] font-bold text-slate-500">مكتمل: {archiveSummary.completed} · ملغي: {archiveSummary.cancelled} · بفني: {archiveSummary.withTechnician}</span>
              </div>
              <p className="text-[10px] text-slate-500">يمكنك كتابة جزء من الاسم أو آخر أرقام الهاتف أو اسم الفني للوصول إلى الأوردر بسرعة، أو اختر تاريخًا لاستدعاء أرشيف يوم محدد.</p>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filteredArchivedOrders.length === 0 && (
                <div className="col-span-full text-center py-20 bg-slate-900/50 rounded-[2rem] border-2 border-dashed border-slate-800">
                  <Plus className="w-12 h-12 text-slate-700 mx-auto mb-4 rotate-45" />
                  <p className="text-slate-500 font-bold">لا توجد أوردرات في الأرشيف حالياً</p>
                </div>
              )}
              {filteredArchivedOrders.map(order => {
                  const statusConfig: Record<string, { color: string; label: string }> = {
                  pending: { color: 'amber', label: '⏳ قيد الانتظار' },
                  'in-progress': { color: 'blue', label: '🔧 قيد التنفيذ' },
                  completed: { color: 'emerald', label: '✅ مكتمل' },
                  cancelled: { color: 'rose', label: '❌ ملغي' },
                  deferred: { color: 'purple', label: '⏰ مؤجل' },
                  inspected: { color: 'cyan', label: '🔍 تم الكشف' },
                  returned: { color: 'rose', label: '↩️ مرتجع' }
                };
                const config = statusConfig[order.status] || { color: 'slate', label: order.status };
                const cardColor = config.color;

                return (
                  <div key={order.id} className="bg-slate-900/50 rounded-[1.25rem] border border-slate-800 p-3 opacity-90 hover:opacity-100 transition-all hover:border-indigo-500/50">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-md font-bold text-white">{order.customer_name}</h3>
                        <span className="text-[12.5px] font-black text-slate-300">· {order.device_type || 'جهاز غير محدد'}{order.brand ? ` · ${order.brand}` : ''}</span>
                      </div>
                      <div className={`shrink-0 whitespace-nowrap px-2 py-1 rounded-lg text-[9px] font-bold border border-${cardColor}-500/30 bg-${cardColor}-500/10 text-${cardColor}-400`}>{config.label}</div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-[13px] font-black text-indigo-300">💰 {Number(order.total_amount || 0).toLocaleString('ar-EG')} ج.م</span>
                      <span className="text-[10px] font-bold text-slate-400">{(() => { const settled = getOrderSettlementValue(order); const registered = new Date(order.created_at || order.date).toLocaleDateString('ar-EG'); return settled ? `اتقفل ${formatOrderDayFull(settled)} · سُجّل ${registered}` : `سُجّل ${registered}`; })()}</span>
                    </div>
                    {(() => {
                      const complaint = String(order.problem_description || '').replace(/\s+/g, ' ').trim();
                      if (!complaint) return null;
                      return <div className="order-complaint mt-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-[11px] font-black leading-relaxed text-amber-200">{complaint}</div>;
                    })()}
                    <div className="order-card-meta mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] font-bold text-slate-500">
                      <span>#{order.order_number}</span>
                      <span>·</span>
                      <span>الفني: {order.technician && order.technician !== '-' ? order.technician : 'غير محدد'}</span>
                      {order.address ? <><span>·</span><span className="truncate">{order.address}</span></> : null}
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-800 flex gap-2">
                      {!isViewer && <a href={`tel:${order.phone}`} className="flex-1 bg-blue-600 text-white py-2 rounded-xl text-center text-[10px] font-black">اتصال</a>}
                      {!isViewer && <button type="button" onClick={() => sendWhatsApp(order.phone, `مرحباً أ/ ${order.customer_name}، معك مركز الصيانة بخصوص طلبك رقم ${order.order_number}`)} className="flex-1 bg-emerald-600 text-white py-2 rounded-xl text-center text-[10px] font-black">واتساب</button>}
                      <a href={invoiceHref(order)} target="_blank" rel="noreferrer" className="flex-1 bg-orange-600/20 border border-orange-500/30 text-orange-300 py-2 rounded-xl text-center text-[10px] font-black hover:bg-orange-600 hover:text-white">فاتورة وتعديل</a>
		                      {canEditDelete() && (
	                        <button
	                          onClick={() => { stopUrgentAlert(); setEditingOrder(order); setFormData(order); setFormStep(1); setShowOrderModal(true); }}
	                          className="px-3 bg-slate-800 text-blue-400 rounded-xl"
	                        >
                          <Edit size={14} />
                        </button>
                      )}
                      {canEditDelete() && (
                        <button
                          onClick={() => deleteOrder(order.id)}
                          className="px-3 bg-slate-800 text-rose-400 rounded-xl"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
  );
}

export function InvoicesReviewSection(props: Record<string, any>) {
  const { brand, canEditDelete, date, invoiceDateFilter, invoiceReviewOrders, invoiceSearchTerm, order,
    printAndSendInvoice, row, setInvoiceDateFilter, setInvoiceSearchTerm, start, technician, text, top,
    value } = props;
  return (
          <div className="space-y-4">
            <div className="rounded-3xl border border-orange-500/20 bg-slate-900/70 p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div><h2 className="flex items-center gap-2 text-xl font-black text-white"><Printer className="text-orange-400" /> مركز الفواتير</h2><p className="mt-1 text-xs font-bold text-slate-500">الفواتير المكتملة التي تحتاج اعتماد المدير قبل إرسالها للعميل</p></div>
                <div className="flex flex-wrap gap-2 text-[10px] font-black"><span className="rounded-full bg-orange-500/15 px-3 py-2 text-orange-300">تحتاج مراجعة: {invoiceReviewOrders.length}</span><span className="rounded-full bg-slate-800 px-3 py-2 text-slate-400">المحتوى للعميل: المبلغ والضمان فقط</span></div>
              </div>
              <div className="mt-4 flex flex-col gap-2 md:flex-row">
                <div className="relative flex-1"><Search className="absolute right-3 top-1/2 -translate-y-1/2 text-orange-300" size={17} /><input value={invoiceSearchTerm} onChange={event => setInvoiceSearchTerm(event.target.value)} placeholder="ابحث باسم العميل أو الهاتف أو رقم الأوردر أو الفني..." className="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pr-10 pl-3 text-xs font-bold text-white outline-none focus:border-orange-400" /></div>
                <input type="date" value={invoiceDateFilter} onChange={event => setInvoiceDateFilter(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-white" aria-label="تصفية فواتير بتاريخ" />
                <button type="button" onClick={() => { setInvoiceSearchTerm(''); setInvoiceDateFilter(''); }} className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-black text-slate-300 hover:bg-slate-700">مسح الفلاتر</button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {invoiceReviewOrders.map(order => (
                <div key={order.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4 transition hover:border-orange-500/50">
                  <div className="flex items-start justify-between gap-3"><div><p className="font-black text-white">{order.customer_name}</p><p className="mt-1 text-[10px] font-bold text-slate-500">{order.order_number || `#${order.id}`} · {order.device_type} - {order.brand}</p></div><span className="rounded-full bg-amber-500/15 px-2 py-1 text-[9px] font-black text-amber-300">تحتاج اعتماد</span></div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs"><div className="rounded-xl bg-slate-950/60 p-2"><span className="text-slate-500">الفني</span><p className="mt-1 font-black text-orange-300">{order.technician || 'غير محدد'}</p></div><div className="rounded-xl bg-slate-950/60 p-2"><span className="text-slate-500">المبلغ</span><p className="mt-1 font-black text-emerald-300">{Number(order.total_amount || 0).toLocaleString()} ج.م</p></div></div>
                  <div className="mt-3 flex items-center justify-between gap-2"><span className="text-[10px] font-bold text-slate-500">تاريخ التسجيل: {new Date(order.created_at || order.date).toLocaleDateString('ar-EG')}</span>{canEditDelete() && <button onClick={() => printAndSendInvoice(order)} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-black text-white shadow-lg hover:bg-blue-500"><Printer size={15} className="ml-1 inline" /> اعتماد وطباعة</button>}</div>
                </div>
              ))}
            </div>
            {invoiceReviewOrders.length === 0 && <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 py-12 text-center"><Printer size={48} className="mx-auto mb-4 text-slate-700 opacity-20" /><p className="font-bold text-slate-400">لا توجد فواتير مطابقة أو بانتظار المراجعة</p></div>}
          </div>
  );
}

export function RepeatCustomersSection(props: Record<string, any>) {
  const { all, cancelled, completed, customer, date, details, filteredRepeatCustomers, name, order, orders,
    phone, repeatCustomerSearch, repeatCustomers, row, setRepeatCustomerSearch, start, status, summary, text,
    top, value } = props;
  return (
          <div className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-2"><Users className="text-emerald-400" /> العملاء المتكررون</h2>
                <p className="text-sm text-slate-400 mt-1">عملاء سجلوا أكثر من طلب صيانة، مرتبين حسب عدد الزيارات</p>
              </div>
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 text-center"><span className="block text-2xl font-black text-emerald-300">{repeatCustomers.length}</span><span className="text-xs text-emerald-200">عميل متكرر</span></div>
            </div>
            <div className="relative"><Search className="absolute right-3 top-3 text-slate-500" size={18} /><input value={repeatCustomerSearch} onChange={(event) => setRepeatCustomerSearch(event.target.value)} placeholder="ابحث باسم العميل أو رقم الهاتف" className="w-full bg-slate-900 border border-slate-700 rounded-2xl py-3 pr-10 pl-4 text-white outline-none focus:border-emerald-500" /></div>
            {filteredRepeatCustomers.length === 0 ? <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-slate-400">لا توجد بيانات لعملاء متكررين حتى الآن</div> : <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredRepeatCustomers.map((customer) => {
                const latest = customer.orders[0];
                const completed = customer.orders.filter((order) => order.status === 'completed').length;
                return <div key={customer.phone} className="rounded-2xl border border-emerald-500/20 bg-slate-900/70 p-4 space-y-4 hover:border-emerald-400/50 transition-all">
                  <div className="flex items-start justify-between gap-3"><div><h3 className="text-lg font-black text-white">{customer.name}</h3><p className="text-xs text-slate-500 mt-1" dir="ltr">{customer.phone}</p></div><span className="shrink-0 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-black text-emerald-300">✨ {customer.orders.length} أوردر</span></div>
                  <div className="grid grid-cols-2 gap-2 text-xs"><div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3"><span className="block text-slate-500 mb-1">مكتمل</span><strong className="text-emerald-300 text-lg">{completed}</strong></div><div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3"><span className="block text-slate-500 mb-1">آخر حالة</span><strong className="text-slate-200">{latest?.status === 'completed' ? 'مكتمل' : latest?.status === 'in-progress' ? 'قيد التنفيذ' : latest?.status === 'cancelled' ? 'ملغي' : 'قيد الانتظار'}</strong></div></div>
                  <div className="border-t border-slate-800 pt-3 text-xs text-slate-400 space-y-1"><p>آخر أوردر: <span className="text-slate-200">{latest?.order_number || '-'}</span></p><p>آخر زيارة: <span className="text-slate-200">{latest?.created_at ? new Date(latest.created_at).toLocaleDateString('ar-EG') : latest?.date || '-'}</span></p></div>
                  <details className="text-xs"><summary className="cursor-pointer text-emerald-300 font-bold">عرض سجل الأوردرات</summary><div className="mt-2 space-y-2">{customer.orders.map((order) => <div key={order.id} className="flex items-center justify-between rounded-lg bg-slate-950/50 px-3 py-2"><span className="text-slate-300">{order.order_number}</span><span className="text-slate-500">{order.status === 'completed' ? 'مكتمل' : order.status === 'cancelled' ? 'ملغي' : 'قيد المتابعة'}</span></div>)}</div></details>
                </div>;
              })}
            </div>}
          </div>
  );
}
