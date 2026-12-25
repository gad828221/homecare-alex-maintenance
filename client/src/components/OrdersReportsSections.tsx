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


export function ReportsSection(props: Record<string, any>) {
  const { Ic, all, amount, brand, busiestDay, cancelled, companyShare, completed, count, date, days,
    detailedStageReport, detailedTechnicianReport, end, endDate, expenses, exportToCSV,
    filterTechnicianReport, generateReport, hour, hours, income, index, invoiceTotal, month, monthCounts,
    monthlyMonth, monthlyPeriod, monthlyStats, monthlyYear, name, noWarrantyReport, order, parts, peakTimes,
    pending, periodEnd, periodStart, phone, reason, reportColumns, reportData, reportLoading, reportRows,
    reportSnapshot, reportType, row, setEndDate, setFilterTechnicianReport, setMonthlyMonth,
    setMonthlyPeriod, setMonthlyYear, setReportType, setStartDate, start, startDate, status, tech,
    technician, technicianShare, technicians, text, title, total, transport, val, value, warranty } = props;
  return (
          <div className="bg-slate-900 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap gap-4 items-end">
              <div><label className="block text-sm text-slate-400 mb-1">نوع التقرير</label>
                <select value={reportType} onChange={(e) => setReportType(e.target.value as any)} className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-white">
                  <option value="cash">الخزنة</option><option value="pending_orders">أوردرات غير منفذة (متأخرة)</option><option value="cancelled_orders">أوردرات ملغية</option>
                  <option value="tech_performance">أداء الفنيين</option><option value="profits">💰 أرباح الشركاء</option><option value="expenses">💸 المصروفات</option><option value="comparison">📊 مقارنة (إيرادات / مصروفات / أرباح)</option><option value="company_profit">🏢 صافي ربح الشركة</option>
                </select>
              </div>
              <div><label className="block text-sm text-slate-400 mb-1">من تاريخ</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">إلى تاريخ</label><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-white" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">الفني</label><select value={filterTechnicianReport} onChange={(e) => setFilterTechnicianReport(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-white min-w-[150px]"><option value="">الكل</option>{technicians.map(tech => <option key={tech.id} value={tech.name}>{tech.name}</option>)}</select></div>
              <button onClick={generateReport} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-bold">عرض التقرير</button>
              <button onClick={exportToCSV} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold"><Ic e="📎" /> تصدير CSV</button>
            </div>

            <div className="rounded-2xl border border-orange-500/20 bg-gradient-to-br from-slate-950/70 to-slate-900/60 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-black text-white">ملخص الإدارة للفترة</h3>
                  <p className="mt-1 text-[11px] text-slate-500">من {startDate || 'أول تسجيل'} إلى {endDate || 'اليوم'}{filterTechnicianReport ? ` · الفني: ${filterTechnicianReport}` : ''}</p>
                </div>
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[10px] font-black text-emerald-300">بيانات تشغيلية ومالية</span>
              </div>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-7">
                {[
                  ['إجمالي الأوردرات', reportSnapshot.total, 'text-orange-300'],
                  ['مكتمل', reportSnapshot.completed, 'text-emerald-300'],
                  ['قيد المتابعة', reportSnapshot.pending, 'text-blue-300'],
                  ['إجمالي الفواتير', `${reportSnapshot.invoiceTotal.toLocaleString()} ج.م`, 'text-white'],
                  ['قطع الغيار', `${reportSnapshot.parts.toLocaleString()} ج.م`, 'text-amber-300'],
                  ['المواصلات', `${reportSnapshot.transport.toLocaleString()} ج.م`, 'text-cyan-300'],
                  ['نصيب الفنيين', `${reportSnapshot.technicianShare.toLocaleString()} ج.م`, 'text-purple-300'],
                ].map(([label, value, color]) => <div key={String(label)} className="rounded-xl border border-slate-800 bg-slate-900/80 p-3"><p className="text-[10px] font-bold text-slate-500">{label}</p><p className={`mt-1 text-lg font-black ${color}`}>{value}</p></div>)}
              </div>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3"><p className="text-[10px] font-bold text-slate-500">نصيب الشركة</p><p className="mt-1 text-lg font-black text-emerald-300">{reportSnapshot.companyShare.toLocaleString()} ج.م</p></div>
                <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3"><p className="text-[10px] font-bold text-slate-500">دخل الخزنة</p><p className="mt-1 text-lg font-black text-blue-300">{reportSnapshot.income.toLocaleString()} ج.م</p></div>
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3"><p className="text-[10px] font-bold text-slate-500">مصروفات الخزنة</p><p className="mt-1 text-lg font-black text-rose-300">{reportSnapshot.expenses.toLocaleString()} ج.م</p></div>
                <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3"><p className="text-[10px] font-bold text-slate-500">صافي حركة الخزنة</p><p className="mt-1 text-lg font-black text-indigo-300">{reportSnapshot.netCash.toLocaleString()} ج.م</p></div>
              </div>
            </div>

            <div className="rounded-2xl border border-cyan-500/20 bg-slate-950/50 p-4 space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-base font-black text-white">حالة الأوردرات حسب المرحلة</h3><p className="mt-1 text-[11px] text-slate-500">توزيع الفترة المحددة حسب مراحل التشغيل. الإيراد الصافي = الفاتورة − قطع الغيار − المواصلات − نصيب الفني.</p></div><span className="rounded-full bg-cyan-500/10 px-3 py-1 text-[10px] font-black text-cyan-200">{reportRows.length} أوردر</span></div><div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-8">{detailedStageReport.map((stage) => <div key={stage.value} className={`rounded-xl border p-3 ${stage.value === '__unclassified__' ? 'border-amber-400/20 bg-amber-500/5' : 'border-slate-800 bg-slate-900/80'}`}><p className="truncate text-[10px] font-bold text-slate-400">{stage.label}</p><p className="mt-1 text-xl font-black text-cyan-300">{stage.total}</p><p className="mt-1 text-[9px] font-bold text-emerald-300">نشط: {stage.active}</p></div>)}</div><div className="overflow-x-auto rounded-xl border border-slate-800"><table className="w-full min-w-[760px] text-right text-xs"><thead className="bg-slate-800/80 text-slate-300"><tr><th className="p-3">الفني</th><th className="p-3">الإجمالي</th><th className="p-3">مكتمل</th><th className="p-3">متابعة</th><th className="p-3">ملغي</th><th className="p-3">الإنجاز</th><th className="p-3">الإيراد الصافي</th><th className="p-3">نصيبه</th></tr></thead><tbody>{detailedTechnicianReport.length === 0 ? <tr><td colSpan={8} className="p-6 text-center text-slate-500">لا توجد بيانات للفترة</td></tr> : detailedTechnicianReport.map((row) => <tr key={row.name} className="border-t border-slate-800 text-slate-200"><td className={`p-3 font-black ${row.name === 'بدون فني' ? 'text-amber-300' : 'text-white'}`}>{row.name}</td><td className="p-3 font-black">{row.total}</td><td className="p-3 text-emerald-300">{row.completed}</td><td className="p-3 text-blue-300">{row.pending}</td><td className="p-3 text-rose-300">{row.cancelled}</td><td className={`p-3 font-black ${row.success >= 70 ? 'text-emerald-300' : 'text-amber-300'}`}>{row.success}%</td><td className="p-3">{row.revenue.toLocaleString()} ج.م</td><td className="p-3 text-purple-300">{row.share.toLocaleString()} ج.م</td></tr>)}</tbody></table></div></div>

            <div className="rounded-2xl border border-rose-500/20 bg-slate-950/50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-base font-black text-white">أوردرات بدون ضمان وأسبابها</h3><p className="mt-1 text-[11px] text-slate-500">الضمان الافتراضي إجباري؛ «بدون ضمان» بتتسجل بسبب قصير من الفني أو المدير.</p></div><span className="rounded-full bg-rose-500/10 px-3 py-1 text-[10px] font-black text-rose-200">{noWarrantyReport.length} أوردر</span></div>
              {noWarrantyReport.length === 0 ? <p className="rounded-xl border border-dashed border-slate-800 px-3 py-6 text-center text-xs font-bold text-slate-500">مفيش أوردرات بدون ضمان في الفترة دي</p> : (
                <div className="overflow-x-auto rounded-xl border border-slate-800"><table className="w-full min-w-[640px] text-right text-xs"><thead className="bg-slate-800/80 text-slate-300"><tr><th className="p-3">الأوردر</th><th className="p-3">العميل</th><th className="p-3">الفني</th><th className="p-3">السبب</th><th className="p-3">التاريخ</th></tr></thead><tbody>{noWarrantyReport.map(({ order, reason }: any) => <tr key={`no-warranty-${order.id}`} className="border-t border-slate-800 text-slate-200"><td className="p-3 font-black text-white">#{order.order_number}</td><td className="p-3">{order.customer_name}</td><td className="p-3 text-orange-300">{order.technician || 'بدون فني'}</td><td className={`p-3 font-black ${reason ? 'text-rose-300' : 'text-amber-300'}`}>{reason || 'بدون سبب مسجل'}</td><td className="p-3 text-slate-400">{formatOrderDay(order.created_at || order.date)}</td></tr>)}</tbody></table></div>
              )}
            </div>

            <div className="rounded-2xl border border-orange-500/20 bg-slate-950/50 p-4 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-base font-black text-white">تحليل الشهر والسنة</h3>
                  <p className="text-[11px] text-slate-500 mt-1">اختر الشهر والفترة لمعرفة ضغط التسجيل ومقارنة الشهور</p>
                </div>
                <span className="text-[11px] font-black text-orange-300">أعلى شهر: {monthlyStats.busiestMonth?.label || '-'} ({monthlyStats.busiestMonth?.count || 0})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="text-xs text-slate-400">السنة<select value={monthlyYear} onChange={(event) => setMonthlyYear(Number(event.target.value))} className="mt-1 w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white"><option value={new Date().getFullYear() - 2}>{new Date().getFullYear() - 2}</option><option value={new Date().getFullYear() - 1}>{new Date().getFullYear() - 1}</option><option value={new Date().getFullYear()}>{new Date().getFullYear()}</option><option value={new Date().getFullYear() + 1}>{new Date().getFullYear() + 1}</option></select></label>
                <label className="text-xs text-slate-400">الشهر<select value={monthlyMonth} onChange={(event) => setMonthlyMonth(Number(event.target.value))} className="mt-1 w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white">{['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'].map((month, index) => <option key={month} value={index + 1}>{month}</option>)}</select></label>
                <label className="text-xs text-slate-400">الفترة<select value={monthlyPeriod} onChange={(event) => setMonthlyPeriod(event.target.value as typeof monthlyPeriod)} className="mt-1 w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white"><option value="all">الشهر بالكامل</option><option value="start">بداية الشهر (1 - 10)</option><option value="middle">منتصف الشهر (11 - 20)</option><option value="end">نهاية الشهر (21 - آخر الشهر)</option></select></label>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3"><p className="text-[10px] text-slate-500">الفترة المحددة</p><p className="text-sm font-black text-white mt-1">{monthlyStats.monthName}</p><p className="text-[10px] text-orange-300">{monthlyStats.periodStart} - {monthlyStats.periodEnd}</p></div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3"><p className="text-[10px] text-slate-500">إجمالي الأوردرات</p><p className="text-xl font-black text-orange-400 mt-1">{monthlyStats.total}</p></div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3"><p className="text-[10px] text-slate-500">مكتمل</p><p className="text-xl font-black text-emerald-400 mt-1">{monthlyStats.completed}</p></div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3"><p className="text-[10px] text-slate-500">قيد المتابعة</p><p className="text-xl font-black text-blue-400 mt-1">{monthlyStats.pending}</p></div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3"><p className="text-[10px] text-slate-500">أكثر يوم</p><p className="text-xl font-black text-purple-400 mt-1">{monthlyStats.busiestDay ? `يوم ${monthlyStats.busiestDay}` : '-'}</p></div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                <h4 className="text-sm font-black text-slate-200 mb-3">الأوردرات خلال شهور {monthlyYear}</h4>
                <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2 items-end min-h-[150px]">
                  {monthlyStats.monthCounts.map((item) => {
                    const height = monthlyStats.busiestMonth?.count ? Math.max(8, (item.count / monthlyStats.busiestMonth.count) * 100) : 8;
                    return <div key={item.month} className="flex flex-col items-center justify-end gap-1 h-32"><span className="text-[9px] text-slate-400">{item.count}</span><div className="w-full max-w-8 rounded-t-lg bg-gradient-to-t from-orange-600 to-amber-300" style={{ height: `${height}%` }} title={`${item.label}: ${item.count}`} /><span className="text-[9px] text-slate-500 truncate max-w-full">{item.label.slice(0, 3)}</span></div>;
                  })}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-500/20 bg-slate-950/50 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-2"><Clock size={18} className="text-orange-400" /> أوقات تسجيل الأوردرات</h3>
                  <p className="text-[11px] text-slate-500 mt-1">تحليل تلقائي من تاريخ تسجيل الأوردر، بتوقيت القاهرة</p>
                </div>
                <div className="text-[11px] text-slate-400">{peakTimes.totalWithTime} أوردر له وقت تسجيل</div>
              </div>
              {peakTimes.totalWithTime === 0 ? (
                <div className="rounded-xl bg-slate-900 p-4 text-center text-sm text-slate-500">لا توجد تواريخ تسجيل تحتوي على وقت يمكن تحليله.</div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                    <div className="flex items-center justify-between mb-3"><h4 className="text-sm font-black text-slate-200">أكثر الأيام ازدحاماً</h4><span className="text-[10px] text-orange-400">الأعلى: {peakTimes.days[0]?.label}</span></div>
                    <div className="space-y-2">
                      {peakTimes.days.map((item) => {
                        const width = peakTimes.days[0]?.count ? Math.max(4, (item.count / peakTimes.days[0].count) * 100) : 0;
                        return <div key={item.label} className="flex items-center gap-2 text-xs"><span className="w-16 text-slate-400">{item.label}</span><div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-l from-orange-500 to-amber-300" style={{ width: `${width}%` }} /></div><span className="w-8 text-left font-black text-slate-200">{item.count}</span></div>;
                      })}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                    <div className="flex items-center justify-between mb-3"><h4 className="text-sm font-black text-slate-200">ساعات الذروة</h4><span className="text-[10px] text-indigo-300">الأعلى: {peakTimes.hours[0] ? `${peakTimes.hours[0].hour}:00` : '-'}</span></div>
                    <div className="space-y-2">
                      {peakTimes.hours.slice(0, 8).map((item) => {
                        const width = peakTimes.hours[0]?.count ? Math.max(4, (item.count / peakTimes.hours[0].count) * 100) : 0;
                        const hourLabel = item.hour === 0 ? '12 ص' : item.hour < 12 ? `${item.hour} ص` : item.hour === 12 ? '12 م' : `${item.hour - 12} م`;
                        return <div key={item.hour} className="flex items-center gap-2 text-xs"><span className="w-12 text-slate-400">{hourLabel}</span><div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-l from-indigo-500 to-cyan-300" style={{ width: `${width}%` }} /></div><span className="w-8 text-left font-black text-slate-200">{item.count}</span></div>;
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {reportLoading && <div className="text-center py-8 text-slate-400">جاري تحميل البيانات...</div>}
            {!reportLoading && reportData.length === 0 && <div className="text-center py-8 text-slate-400">لا توجد بيانات للفترة المحددة</div>}
            {!reportLoading && reportData.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-slate-800">
                    <tr>
                      {reportColumns.map((col, idx) => (
                        <th key={idx} className="p-3 text-right border border-slate-700">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.map((row, idx) => (
                      <tr key={idx} className="border-b border-slate-800">
                        {reportColumns.map((col, colIdx) => {
                          let val = '';
                          if (col === 'التاريخ') val = row.date || '';
                          else if (col === 'النوع') val = row.type === 'income' ? 'دخل' : row.type === 'expense' ? 'مصروف' : row.type === 'profit_distribution' ? 'توزيع أرباح' : row.type || '';
                          else if (col === 'المبلغ (ج.م)') val = row.amount || '';
                          else if (col === 'الوصف') val = row.description || '';
                          else if (col === 'رقم الأوردر') val = row.order_number || '';
                          else if (col === 'العميل') val = row.customer_name || '';
                          else if (col === 'الهاتف') val = row.phone || '';
                          else if (col === 'الجهاز') val = row.device_type || '';
                          else if (col === 'الماركة') val = row.brand || '';
                          else if (col === 'الفني') val = row.technician || '';
                          else if (col === 'الحالة') val = row.status || '';
                          else if (col === 'سبب الإلغاء') val = row.technician_note || '';
                          else if (col === 'الشريك') val = row.name || '';
                          else if (col === 'إجمالي الأرباح (ج.م)') val = row.total || '';
                          else if (col === 'الإيرادات (ج.م)') val = row.الإيرادات || '';
                          else if (col === 'المصروفات (ج.م)') val = row.المصروفات || '';
                          else if (col === 'توزيع الأرباح (ج.م)') val = row.توزيع_الأرباح || '';
                          else if (col === 'صافي الربح (ج.م)') val = row.صافي_الربح || '';
                          else if (col === 'عدد الأوردرات') val = row.total_orders || '';
                          else if (col === 'إجمالي الفواتير (ج.م)') val = row.total_invoice || '';
                          else if (col === 'قطع الغيار (ج.م)') val = row.parts_cost || '';
                          else if (col === 'المواصلات (ج.م)') val = row.transport_cost || '';
                          else if (col === 'نصيب الفني (ج.م)') val = row.technician_share || '';
                          else if (col === 'صافي ربح الشركة (ج.م)') val = row.company_profit || '';
                          else if (col === 'إجمالي الأوردرات') val = row.total_orders || '';
                          else if (col === 'مكتمل') val = row.completed || '';
                          else if (col === 'ملغي') val = row.cancelled || '';
                          else if (col === 'متوسط الوقت (ساعات)') val = row.avg_hours || '';
                          return <td key={colIdx} className="p-3 border border-slate-800">{val}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
  );
}

export function AnalyticsSection(props: Record<string, any>) {
  const { Ic, all, archived, archivedOrders, brand, clearFilters, completed, count, counts, device, entries,
    isAdmin, name, orders, partsAlert, partsPercent, rows, sendExpenseWarning, setActiveTab,
    setFilterDeviceType, setFilterTechnician, setSearchTerm, sorted, start, successAlert, successRate, sum,
    technicianExpenseStats, technicians, text, total, totalInvoice, totalParts, totalTransport,
    transportAlert, transportPercent } = props;
  return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* أفضل الفنيين */}
              <div className="hidden bg-slate-900 p-6 rounded-[2rem] border border-slate-800 shadow-2xl" aria-hidden="true">
                <h3 className="text-lg font-black text-white mb-6 flex items-center gap-3"><Users className="text-blue-500" /> أفضل الفنيين</h3>
                <div className="space-y-4">
                  <div className="max-h-[780px] overflow-y-auto space-y-4 pr-1">
                  {technicianExpenseStats.map((t) => (
	                      <button type="button" onClick={() => { clearFilters(); setFilterTechnician(t.name); setActiveTab('orders'); }} key={t.id || t.name} className={`w-full text-right flex flex-col gap-3 bg-slate-950/50 p-4 rounded-2xl border ${t.partsAlert || t.transportAlert || t.successAlert ? 'border-rose-500/50' : 'border-slate-800/50'} hover:border-blue-500/50 transition-all active:scale-[0.98] group`}>
                        <div className="flex justify-between items-center">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-white">{t.name}</span>
                            {t.archived > 0 && <span className="text-[9px] text-rose-500 font-bold">⚠️ {t.archived} مهمل (أرشيف)</span>}
                          </div>
                          <span className="bg-blue-600/20 text-blue-400 px-3 py-1 rounded-full text-[10px] font-black">{t.completed} / {t.total} مكتمل</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-blue-500 h-full transition-all duration-1000" style={{ width: `${t.percentage}%` }}></div>
                          </div>
                          <span className="text-[10px] font-black text-slate-400">{t.percentage}%</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[9px] text-slate-500">
                          <span>إجمالي الفواتير: <b className="text-slate-300">{t.totalInvoice.toLocaleString()} ج.م</b></span>
                          <span>{t.total} أوردر</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          <div className={`bg-slate-900/50 p-2 rounded-xl border ${t.partsAlert ? 'border-rose-500/60' : 'border-slate-800/30'} relative overflow-hidden`}>
                            <div className="absolute bottom-0 left-0 h-0.5 bg-rose-500/30" style={{ width: `${t.partsPercent}%` }}></div>
                            <div className="flex justify-between items-start">
                              <p className="text-[8px] font-bold text-slate-500 mb-0.5"><Ic e="⚙️" /> قطع غيار</p>
                              <span className={`text-[7px] font-black ${t.partsAlert ? 'text-rose-400' : 'text-rose-500/50'}`}>{t.partsPercent.toFixed(1)}%</span>
                            </div>
                            <p className="text-[10px] font-black text-rose-400">{t.totalParts.toLocaleString()} ج.م</p>
                          </div>
                          <div className={`bg-slate-900/50 p-2 rounded-xl border ${t.transportAlert ? 'border-amber-500/60' : 'border-slate-800/30'} relative overflow-hidden`}>
                            <div className="absolute bottom-0 left-0 h-0.5 bg-amber-500/30" style={{ width: `${t.transportPercent}%` }}></div>
                            <div className="flex justify-between items-start">
                              <p className="text-[8px] font-bold text-slate-500 mb-0.5"><Ic e="🚗" /> مواصلات</p>
                              <span className={`text-[7px] font-black ${t.transportAlert ? 'text-amber-300' : 'text-amber-500/50'}`}>{t.transportPercent.toFixed(1)}%</span>
                            </div>
                            <p className="text-[10px] font-black text-amber-400">{t.totalTransport.toLocaleString()} ج.م</p>
                          </div>
                        </div>
                        {(t.partsAlert || t.transportAlert || t.successAlert) && (
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2">
                            <div className="flex items-center gap-2 text-[9px] text-rose-300 font-bold">
                              <AlertCircle size={14} />
                              <span>{[
                                t.partsAlert ? 'قطع الغيار أعلى من 40%' : '',
                                t.transportAlert ? 'المواصلات أعلى من 15%' : '',
                                t.successAlert ? `نسبة النجاح ${t.successRate}% (أقل من 70%)` : ''
                              ].filter(Boolean).join('، ')}</span>
                            </div>
                            {isAdmin && <button onClick={(e) => { e.stopPropagation(); sendExpenseWarning(t); }} className="shrink-0 bg-rose-600 hover:bg-rose-700 text-white px-2 py-1.5 rounded-lg text-[9px] font-black flex items-center gap-1"><Send size={12} /> إرسال إنذار</button>}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                  {technicians.length === 0 && <p className="text-center text-slate-500 py-4">لا يوجد فنيون مسجلون</p>}
                </div>
              </div>

              {/* توزيع الأجهزة */}
              <div className="bg-slate-900 p-6 rounded-[2rem] border border-slate-800 shadow-2xl">
                <h3 className="text-lg font-black text-white mb-6 flex items-center gap-3"><Cpu className="text-orange-500" /> توزيع الأجهزة</h3>
                <div className="space-y-4">
                  {(() => {
                    const allValidOrders = [...orders, ...archivedOrders];
                    const total = allValidOrders.length;
                    const counts = new Map<string, number>();
                    allValidOrders.forEach(o => {
                      const key = String(o?.device_type ?? '').trim();
                      if (!key) return;
                      counts.set(key, (counts.get(key) || 0) + 1);
                    });
                    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
                    const rows: Array<[string, number, boolean]> = sorted.slice(0, 8).map(([name, count]) => [name, count, false] as [string, number, boolean]);
                    const rest = sorted.slice(8).reduce((sum, [, count]) => sum + count, 0);
                    const withoutDevice = total - sorted.reduce((sum, [, count]) => sum + count, 0);
                    if (rest > 0) rows.push(['أنواع تانية', rest, true]);
                    if (withoutDevice > 0) rows.push(['بدون نوع مسجل', withoutDevice, true]);
                    if (!rows.length) return <p className="text-center text-slate-500 py-4">لا توجد بيانات متاحة</p>;
                    return rows.map(([device, count, noFilter]) => {
                      const percentage = total > 0 ? (count / total) * 100 : 0;
                      return (
                        <button type="button" onClick={() => { clearFilters(); if (!noFilter) setFilterDeviceType(device); setActiveTab('orders'); }} key={device} className="w-full text-right space-y-2 group active:scale-[0.98] transition-all">
                          <div className="flex justify-between text-xs font-bold group-hover:text-white transition-colors">
                            <span className="text-slate-400 group-hover:text-slate-200">{device}</span>
                            <span className="text-slate-200">{count} ({Math.round(percentage)}%)</span>
                          </div>
                          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-white/5">
                            <div className="bg-orange-500 h-full transition-all duration-1000 shadow-[0_0_8px_rgba(249,115,22,0.4)]" style={{ width: `${percentage}%` }}></div>
                          </div>
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* أكثر الماركات عطلاً */}
              <div className="bg-slate-900 p-6 rounded-[2rem] border border-slate-800 shadow-2xl">
                <h3 className="text-lg font-black text-white mb-6 flex items-center gap-3"><Star className="text-yellow-500" /> أكثر الماركات عطلاً</h3>
                <div className="flex flex-wrap gap-2">
                  {(() => {
                    const allValidOrders = [...orders, ...archivedOrders];
                    const counts = new Map<string, number>();
                    let withoutBrand = 0;
                    allValidOrders.forEach(o => {
                      const key = String(o?.brand ?? '').trim();
                      if (!key) { withoutBrand += 1; return; }
                      counts.set(key, (counts.get(key) || 0) + 1);
                    });
                    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
                    const rows: Array<[string, number, boolean]> = sorted.slice(0, 12).map(([name, count]) => [name, count, false] as [string, number, boolean]);
                    const rest = sorted.slice(12).reduce((sum, [, count]) => sum + count, 0);
                    if (rest > 0) rows.push(['ماركات تانية', rest, true]);
                    if (withoutBrand > 0) rows.push(['بدون ماركة', withoutBrand, true]);
                    if (!rows.length) return <p className="text-center text-slate-500 py-4">لا توجد بيانات متاحة</p>;
                    return rows.map(([brand, count, noFilter]) => (
                      <button type="button" onClick={() => { clearFilters(); if (!noFilter) setSearchTerm(brand); setActiveTab('orders'); }} key={brand} className="bg-slate-950/50 border border-slate-800 hover:border-yellow-500/50 px-4 py-3 rounded-2xl flex flex-col items-center min-w-[80px] flex-1 transition-all active:scale-95 group">
                        <span className="text-[10px] text-slate-500 font-bold group-hover:text-yellow-500 transition-colors">{brand}</span>
                        <span className="text-lg font-black text-white">{count}</span>
                      </button>
                    ));
                  })()}
                </div>
              </div>
            </div>
          </div>
  );
}

export function FeedbackSection(props: Record<string, any>) {
  const { Ic, action, all, d, details, feedbackOrders, fetchNotifications, loading, match, notification,
    notifications, orderValue, previous, showToast, start, sum, technician, text, title } = props;
  return (
          <div className="space-y-4">
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-black text-white"><Ic e="⭐" /> تقييمات العملاء</h2>
                <p className="text-sm text-slate-400 mt-2">تظهر هنا التقييمات التي يرسلها العملاء من رابط التقييم بعد إتمام الخدمة.</p>
              </div>
              <button
                onClick={() => { fetchNotifications(); showToast("🔄 جاري تحديث التقييمات...", "info"); }}
                className="p-3 bg-slate-800 hover:bg-slate-700 text-orange-500 rounded-xl transition-all active:scale-95"
                title="تحديث البيانات"
              >
                <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
            {(() => {
              const feedbackItems = notifications.filter((notification) => notification.action === 'تقييم عميل');
              const orderKeyOf = (details: string) => ((details || '').match(/(MG-[A-Za-z0-9-]+)/) || [])[1] || '';
              // تقييم واحد لكل أوردر: نفس الأوردر كان بيتقيّم أكتر من مرة فالمتوسط كان بيتحسب مكرر.
              const latestByOrder = new Map<string, any>();
              feedbackItems.forEach((item) => {
                const key = orderKeyOf(item.details || '') || `notification-${item.id}`;
                const previous = latestByOrder.get(key);
                if (!previous || new Date(item.created_at).getTime() > new Date(previous.created_at).getTime()) latestByOrder.set(key, item);
              });
              const uniqueRatings = Array.from(latestByOrder.values());
              const scores = uniqueRatings.map((notification) => Number((notification.details || '').match(/(\d+)\/5/)?.[1] || 0)).filter(Boolean);
              const average = scores.length ? (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1) : '-';
              return (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 text-center"><div className="text-3xl font-black text-yellow-400">{average}</div><div className="text-xs text-slate-400 mt-1">متوسط التقييم</div></div>
                    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 text-center"><div className="text-3xl font-black text-orange-400">{uniqueRatings.length}</div><div className="text-xs text-slate-400 mt-1">تقييمات (أوردر لكل تقييم)</div></div>
                  </div>
                  <div className="space-y-3">
                    {[...uniqueRatings].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((notification) => {
                      const details = notification.details || '';
                      const ratingMatch = details.match(/(\d+)\/5/);
                      const orderValue = (details.match(/(?:لأوردر|الأوردر)\s*[:#]?\s*([^:|]+)/) || details.match(/(MG-[A-Za-z0-9-]+)/) || [])[1]?.trim() || '';
                      const commentMatch = details.match(/التعليق:\s*([\s\S]*)$/);
                      const ratingValue = ratingMatch?.[1] || '-';
                      const commentValue = commentMatch?.[1]?.trim() || '';
                      return (
                        <div key={notification.id} className="bg-slate-900 rounded-2xl border border-slate-800 p-4">
                          <div className="flex flex-wrap justify-between gap-2 items-start">
                            <span className="flex items-center gap-2">
                              <span className="text-yellow-400 font-black">{ratingValue} / 5 ⭐</span>
                            </span>
                            <span className="text-xs text-slate-500">{new Date(notification.created_at).toLocaleString('ar-EG')}</span>
                          </div>
                          {orderValue && <div className="text-xs text-orange-400 mt-2">رقم الأوردر: {orderValue}</div>}
                          {orderValue && (
                            <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold">
                              <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-200">العميل: {feedbackOrders[orderValue]?.customer_name || 'غير معروف'}</span>
                              <span className="rounded-full bg-slate-800 px-3 py-1 text-orange-300">الفني: {feedbackOrders[orderValue]?.technician || 'غير محدد'}</span>
                            </div>
                          )}
                          <div className="mt-3 rounded-xl bg-slate-800/70 border border-slate-700/70 p-3">
                            <p className="text-[10px] text-slate-500 mb-1">تعليق العميل</p>
                            <p className="text-slate-200 leading-7 break-words">{commentValue || 'لم يكتب العميل تعليقاً نصياً.'}</p>
                          </div>
                        </div>
                      );
                    })}
                    {uniqueRatings.length === 0 && <div className="text-center py-10 text-slate-400">لا توجد تقييمات عملاء حتى الآن.</div>}
                  </div>
                </>
              );
            })()}
          </div>
  );
}
