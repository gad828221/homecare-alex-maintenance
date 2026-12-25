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


export function CashSection(props: Record<string, any>) {
  const { Ic, amount, canEditDelete, canManageCash, cashBalance, cashFilterDate, closeCashDay, date,
    deleteCashEntry, entries, getCashEntryTechnician, handleDistributeSelectedProfit,
    handleSendReportForDate, income, incomeToday, isAdmin, isCashDateClosed, isCollectionPending, name,
    order, orders, reportDate, selectedProfitDate, setCashFilterDate, setCashForm, setEditingCash,
    setReportDate, setSelectedProfitDate, setShowCashModal, text, total, value, visibleCashLedger } = props;
  return (
          <div className="space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-3">
              <div className="bg-emerald-500/20 p-4 rounded-xl border border-emerald-500/20"><p className="text-slate-400">صافي نصيب الخزنة (المحل)</p><p className="text-3xl font-bold text-emerald-400">{cashBalance.toLocaleString()} ج.م</p><p className="text-[11px] text-slate-500 mt-1">الربع المخصص للخزنة بعد خصم المصروفات والتوزيعات</p></div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black text-slate-400">عرض الخزنة:</span>
                <input type="date" value={cashFilterDate} onChange={e=>setCashFilterDate(e.target.value)} className="p-2 bg-slate-800 border border-slate-700 rounded-lg text-white"/>
                <button onClick={()=>setCashFilterDate(getEgyptTodayString())} className="bg-emerald-700/70 text-white px-3 py-2 rounded-lg text-sm">اليوم</button>
                <button onClick={()=>setCashFilterDate('')} className="bg-slate-700 text-white px-3 py-2 rounded-lg text-sm">كل السجل</button>
                {canManageCash && <button onClick={()=>{setEditingCash(null); setCashForm({type:'expense',amount:0,description:'',date:new Date().toISOString().split('T')[0],category:''}); setShowCashModal(true);}} className="bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus size={16}/> حركة جديدة</button>}
                {isAdmin && <button onClick={closeCashDay} disabled={!cashFilterDate || isCashDateClosed(cashFilterDate)} className="bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"><CheckCircle2 size={16}/> {isCashDateClosed(cashFilterDate) ? 'اليوم مغلق' : 'إغلاق اليوم'}</button>}
              </div>
            </div>
            <div className="bg-purple-600/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 border border-purple-500/30">
              <div className="flex flex-col gap-1"><p className="text-sm font-semibold text-purple-300"><Ic e="📅" /> توزيع أرباح الشركاء</p><p className="text-xs text-slate-400">يتم توزيع صافي دخل اليوم على الشركاء حسب النسب، ويبقى ربع الخزنة للمحل وتُخصم المصروفات منه.</p></div>
              <div className="flex flex-wrap items-center gap-3"><input type="date" value={selectedProfitDate} onChange={e=>setSelectedProfitDate(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"/>{canManageCash && <button onClick={handleDistributeSelectedProfit} className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg text-sm font-bold flex items-center gap-2"><DollarSign size={16}/> توزيع الأرباح المستحقة حتى التاريخ</button>}</div>
            </div>
            <div className="bg-blue-600/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 border border-blue-500/30">
              <div className="flex flex-col gap-1"><p className="text-sm font-semibold text-blue-300"><Ic e="📊" /> إرسال تقرير الخزنة للشركاء</p><p className="text-xs text-slate-400">اختر التاريخ ثم اضغط زر الإرسال ليظهر التقرير داخل البرنامج فقط</p></div>
              <div className="flex flex-wrap items-center gap-3"><input type="date" value={reportDate} onChange={e=>setReportDate(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"/>{canEditDelete() && <button onClick={handleSendReportForDate} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-bold flex items-center gap-2"><Send size={16}/> حفظ التقرير داخل البرنامج</button>}</div>
            </div>
            {(() => {
              const sumByType = (type: string) => visibleCashLedger.filter((entry: any) => entry.type === type).reduce((total: number, entry: any) => total + (Number(entry.amount) || 0), 0);
              const incomeToday = sumByType('income');
              const expenseToday = sumByType('expense');
              const distributedToday = sumByType('profit_distribution');
              const incomeByTechnician: Record<string, number> = {};
              visibleCashLedger.filter((entry: any) => entry.type === 'income').forEach((entry: any) => { const name = getCashEntryTechnician(entry) || 'بدون فني'; incomeByTechnician[name] = (incomeByTechnician[name] || 0) + (Number(entry.amount) || 0); });
              const stillOwed = orders.filter((order: any) => isCollectionPending(order));
              const stillOwedTotal = stillOwed.reduce((total: number, order: any) => total + (Number(order.total_amount) || 0), 0);
              return <section className="rounded-[1.5rem] border border-orange-400/30 bg-slate-950/45 p-4 shadow-lg" aria-label="ملخص اليوم">
                <h3 className="mb-3 text-sm font-black text-white">ملخص {cashFilterDate ? `يوم ${cashFilterDate}` : 'كل السجل'}</h3>
                <div className="grid gap-2 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-700 p-3"><div className="text-lg font-black text-white">{incomeToday.toLocaleString()} ج.م</div><div className="text-[10px] font-bold text-slate-400">اللي اتحصّل</div></div>
                  <div className="rounded-xl border border-slate-700 p-3"><div className="text-lg font-black text-white">{expenseToday.toLocaleString()} ج.م</div><div className="text-[10px] font-bold text-slate-400">المصروفات</div></div>
                  <div className="rounded-xl border border-slate-700 p-3"><div className="text-lg font-black text-white">{distributedToday.toLocaleString()} ج.م</div><div className="text-[10px] font-bold text-slate-400">توزيع الأرباح</div></div>
                  <div className="rounded-xl border border-orange-400/30 p-3"><div className="text-lg font-black text-white">{stillOwed.length} أوردر · {stillOwedTotal.toLocaleString()} ج.م</div><div className="text-[10px] font-bold text-slate-400">لسه متحصّلش (كل الأوردرات المفتوحة)</div></div>
                </div>
                {Object.keys(incomeByTechnician).length > 0 && <div className="mt-3 flex flex-wrap gap-2">{Object.entries(incomeByTechnician).map(([name, amount]) => <span key={name} className="rounded-full border border-slate-700 px-3 py-1 text-[10px] font-black text-slate-200">{name}: {amount.toLocaleString()} ج.م</span>)}</div>}
              </section>;
            })()}
            <div className="bg-slate-900 rounded-xl overflow-x-auto">
              <table className="w-full text-sm"><thead className="bg-slate-800"><tr><th className="p-3">التاريخ</th><th>النوع</th><th>المبلغ</th><th>الفني</th><th>الوصف</th><th>إجراءات</th></tr></thead>
              <tbody>{visibleCashLedger.map((entry) => (
                <tr key={entry.id} className="border-b border-slate-800">
                  <td className="p-3 text-slate-300">{entry.date}</td>
                  <td className="text-slate-300">{entry.type==='income'?'💰 دخل':entry.type==='expense'?'💸 مصروف':'📤 توزيع أرباح'}</td>
                  <td className={entry.type==='income'?'text-green-400':'text-red-400'}>{entry.amount} ج.م</td>
                  <td className="whitespace-nowrap text-orange-300 font-black">{getCashEntryTechnician(entry) || '—'}</td>
                  <td className="max-w-xs break-words text-slate-300">{entry.description}</td>
                  <td>{isAdmin && <button onClick={()=>deleteCashEntry(entry.id)} className="text-red-400" aria-label="حذف قيد الخزنة"><Trash2 size={16}/></button>}</td>
                </tr>
              ))}</tbody></table>
            </div>
          </div>
  );
}

export function TechniciansSection(props: Record<string, any>) {
  const { action, all, canEditDelete, canManageTechnicians, copiedId, copyTechLink, deleteTechnician,
    filterTechStatus, filteredTechnicians, name, notifications, phone, sendOldOrdersReminderToTechnician,
    setEditingTech, setFilterTechStatus, setShowTechModal, setTechForm, tech, text, title,
    toggleTechnicianActive, top, updateAllPendingOrdersProfit, username } = props;
  return (
          <div className="bg-slate-900 rounded-xl p-4">
            <div className="flex justify-between items-center mb-4">
              <div className="flex gap-2">
                <button onClick={() => setFilterTechStatus('active')} className={`px-3 py-1 rounded-full text-sm ${filterTechStatus==='active'?'bg-orange-600 text-white':'bg-slate-800 text-slate-300'}`}>النشطون</button>
                <button onClick={() => setFilterTechStatus('inactive')} className={`px-3 py-1 rounded-full text-sm ${filterTechStatus==='inactive'?'bg-orange-600 text-white':'bg-slate-800 text-slate-300'}`}>غير النشطون</button>
                <button onClick={() => setFilterTechStatus('all')} className={`px-3 py-1 rounded-full text-sm ${filterTechStatus==='all'?'bg-orange-600 text-white':'bg-slate-800 text-slate-300'}`}>الجميع</button>
              </div>
              {canManageTechnicians && <button onClick={() => { setEditingTech(null); setTechForm({ name: '', phone: '', specialization: '', is_active: true, username: '', password: '', profit_percentage: 50 }); setShowTechModal(true); }} className="bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus size={18} /> إضافة فني</button>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredTechnicians.map(tech => (
                <div key={tech.id} className="bg-slate-800 rounded-xl p-4 text-center border border-slate-700 relative overflow-hidden">
                  {/* مؤشر حالة الإشعارات الذكي */}
                  {(() => {
                    const lastHeartbeat = notifications.find(n => n.user_name === tech.name && n.action === "🔔 جاهز للاستلام");
                    const isActiveNotif = lastHeartbeat && (new Date().getTime() - new Date(lastHeartbeat.created_at).getTime() < 24 * 60 * 60 * 1000);
                    return (
                      <div className={`absolute top-2 right-2 p-1.5 rounded-lg border ${isActiveNotif ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-700/30 border-slate-600/30 text-slate-500'}`} title={isActiveNotif ? 'الإشعارات نشطة ومفعلة' : 'الإشعارات غير مفعلة أو لم يتم استقبال إشارة منذ 24 ساعة'}>
                        <Bell size={12} className={isActiveNotif ? 'animate-bounce' : ''} />
                      </div>
                    );
                  })()}
                  <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-3"><Users className="w-8 h-8 text-orange-500" /></div>
                  <h3 className="font-bold text-white">{tech.name}</h3>
                  <p className="text-xs text-slate-400">{tech.specialization}</p>
                  <p className="text-xs text-slate-400 mt-1">نسبة الأرباح: {tech.profit_percentage ?? 50}%</p>
                   <div className="mt-3 space-y-2">
                     <div className="flex gap-2">
                       <button onClick={() => copyTechLink(tech)} className="flex-1 bg-slate-700 text-slate-300 py-2 rounded text-[10px] flex items-center justify-center gap-1"><span>{copiedId===tech.id?<Check size={14}/>:<Copy size={14}/>}</span> نسخ</button>
                       {canEditDelete() && <button onClick={() => sendOldOrdersReminderToTechnician(tech)} disabled={!tech.phone} className="flex-[1.5] bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 py-2 rounded text-[10px] font-black flex items-center justify-center gap-1" title={tech.phone ? 'إرسال قائمة الأوردرات القديمة للفني عبر واتساب' : 'لا يوجد رقم هاتف مسجل'}><Send size={13} /> واتساب المتأخرات</button>}
                     </div>
                     {canManageTechnicians && <div className="flex items-center justify-center gap-3 border-t border-slate-700/50 pt-2">
                       <button onClick={() => { setEditingTech(tech); setTechForm(tech); setShowTechModal(true); }} className="p-1 text-blue-500"><Edit size={16} /></button>
                       <button onClick={() => deleteTechnician(tech.id, tech.name)} className="p-1 text-red-500"><Trash2 size={16} /></button>
                       <button onClick={() => toggleTechnicianActive(tech)} className={`p-1 ${tech.is_active!==false?'text-green-500':'text-red-500'}`}>{tech.is_active!==false?'نشط':'تعطيل'}</button>
                       <button onClick={() => updateAllPendingOrdersProfit(tech.name, tech.profit_percentage ?? 50)} className="p-1 text-purple-500 hover:text-purple-400" title="تحديث نسب الأوردرات غير المكتملة لهذا الفني"><RefreshCw size={16}/></button>
                     </div>}
                   </div>
                </div>
              ))}
            </div>
          </div>
  );
}

export function NotificationsSection(props: Record<string, any>) {
  const { Ic, action, all, count, deleteAllNotifications, deleteNotification, details,
    isActionableNotification, markAllNotificationsRead, notifView, notifViewCounts, notificationCategory,
    notificationSearch, notifications, openNotificationTarget, orders, readNotificationIds, role, row,
    setNotifView, setNotificationCategory, setNotificationSearch, setVisibleNotificationsCount,
    smartNotifications, text, title, userRole, value, visibleNotificationsCount } = props;
  return (
          <div className="space-y-3 w-full max-w-full overflow-hidden">
            <div className="flex flex-col gap-3 bg-slate-900/50 border border-slate-800 p-4 rounded-2xl">
              <div className="flex justify-between items-center">
              <div><h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2"><Ic e="🔔" /> مركز الإشعارات الذكي</h2><p className="mt-1 text-[11px] font-bold text-slate-400">الجديد يظهر أولًا، واضغط على الإشعار لفتح الحدث المرتبط</p></div>
              {userRole === 'admin' && notifView === 'log' && notifications.length > 0 && (
                <button
                  onClick={deleteAllNotifications}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-lg active:scale-95"
                >
                  <Trash size={14}/> مسح الكل (فوري)
                </button>
              )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => { setNotifView('action'); setVisibleNotificationsCount(20); }} className={`rounded-xl px-3 py-2.5 text-xs font-black transition ${notifView === 'action' ? 'bg-orange-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}><Ic e="⚡" /> مطلوب إجراء{notifViewCounts.actionUnread > 0 ? ` (${notifViewCounts.actionUnread} جديد)` : ` (${notifViewCounts.action})`}</button>
                <button type="button" onClick={() => { setNotifView('log'); setVisibleNotificationsCount(20); }} className={`rounded-xl px-3 py-2.5 text-xs font-black transition ${notifView === 'log' ? 'bg-orange-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}><Ic e="🗂️" /> سجل النشاط ({notifViewCounts.log})</button>
              </div>
              {(() => {
                const unreadInView = notifications.filter(n => (notifView === 'action') === isActionableNotification(n) && !readNotificationIds.has(Number(n.id))).length;
                return unreadInView > 0 ? (
                  <button type="button" onClick={markAllNotificationsRead} className="w-full rounded-xl bg-orange-600 px-3 py-2.5 text-xs font-black text-white transition hover:bg-orange-700">✓ تعليم الكل كمقروء ({unreadInView})</button>
                ) : null;
              })()}
            </div>
            <div className="hidden">
              <div className="rounded-2xl border border-orange-400/30 bg-orange-500/10 p-3"><div className="text-2xl font-black text-orange-300">{notifications.filter(n => !readNotificationIds.has(Number(n.id))).length}</div><div className="text-[10px] font-bold text-orange-200/70">غير مقروء</div></div>
              <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3"><div className="text-2xl font-black text-rose-300">{notifications.filter(n => `${n.action || ''} ${n.details || ''}`.includes('تحصيل') || `${n.action || ''} ${n.details || ''}`.includes('متأخر')).length}</div><div className="text-[10px] font-bold text-rose-200/70">عاجل</div></div>
              <div className="rounded-2xl border border-blue-400/30 bg-blue-500/10 p-3"><div className="text-2xl font-black text-blue-300">{notifications.filter(n => `${n.action || ''} ${n.details || ''}`.includes('أوردر') || `${n.action || ''} ${n.details || ''}`.includes('طلب')).length}</div><div className="text-[10px] font-bold text-blue-200/70">أوردرات</div></div>
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-3"><div className="text-2xl font-black text-emerald-300">{notifications.length}</div><div className="text-[10px] font-bold text-emerald-200/70">كل السجل</div></div>
            </div>
            <div className="flex flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-950/40 p-3 md:flex-row md:items-center">
              <input value={notificationSearch} onChange={event => { setNotificationSearch(event.target.value); setVisibleNotificationsCount(20); }} placeholder="ابحث برقم الأوردر أو اسم الفني أو نوع الحدث..." className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-orange-500" />
              <div className="flex flex-wrap gap-1.5">{([['all','الكل'],['urgent','عاجل'],['orders','أوردرات'],['money','مالي'],['system','نظام']] as const).map(([value, label]) => <button key={value} type="button" onClick={() => { setNotificationCategory(value); setVisibleNotificationsCount(20); }} className={`rounded-xl px-3 py-2 text-[10px] font-black transition ${notificationCategory === value ? 'bg-orange-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{label}</button>)}</div>
            </div>
            <div className="space-y-2.5">
              {smartNotifications.slice(0, visibleNotificationsCount).map(notif=>{
                const isLogin = notif.action?.includes('دخول');
                const isOrder = notif.action?.includes('أوردر') || notif.action?.includes('طلب');
                const isMoney = notif.action?.includes('خزنة') || notif.action?.includes('أرباح');

                return (
                  <div key={notif.id} onClick={() => openNotificationTarget(notif)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') openNotificationTarget(notif); }} className={`${readNotificationIds.has(Number(notif.id)) ? 'bg-slate-900/60' : 'bg-slate-900'} rounded-2xl p-4 flex justify-between items-center border-l-4 w-full cursor-pointer hover:bg-slate-800/90 active:scale-[0.99] transition-all ${
                    isLogin ? 'border-blue-500' : isOrder ? 'border-orange-500' : isMoney ? 'border-emerald-500' : 'border-slate-700'
                  }`}>
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${
                        isLogin ? 'bg-blue-500/10 text-blue-400' : isOrder ? 'bg-orange-500/10 text-orange-400' : isMoney ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {isLogin ? <LogIn size={18} /> : isMoney ? <DollarSign size={18} /> : <Bell size={18} />}
                      </div>
                      <div className="overflow-hidden">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                            isLogin ? 'bg-blue-500/20 text-blue-400' : isOrder ? 'bg-orange-500/20 text-orange-400' : isMoney ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {notif.action}
                          </span>
                          <span className="text-[11px] font-bold text-slate-400">{new Date(notif.created_at).toLocaleString('ar-EG')}</span>{!readNotificationIds.has(Number(notif.id)) && <span className="rounded-full bg-orange-500/20 px-2 py-0.5 text-[11px] font-black text-orange-300">جديد</span>}
                        </div>
                        <p className="text-[13px] md:text-sm text-slate-200 mt-1 font-medium leading-6 line-clamp-2 break-words">{notif.details}</p>
                      </div>
                    </div>
                    {userRole === 'admin' && (
                      <button onClick={(event)=>{ event.stopPropagation(); deleteNotification(notif.id); }} className="w-9 h-9 shrink-0 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-500 hover:bg-rose-600 hover:text-white transition-all flex items-center justify-center ml-2" title="حذف الإشعار">
                        <Trash2 size={14}/>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {smartNotifications.length === 0 && <div className="text-center py-12 text-slate-500 text-sm">{notifView === 'action' ? '✅ لا توجد إجراءات مطلوبة الآن' : 'لا توجد إشعارات مطابقة'}</div>}
            {smartNotifications.length > visibleNotificationsCount && <button type="button" onClick={() => setVisibleNotificationsCount(count => count + 20)} className="w-full rounded-2xl border border-slate-800 bg-slate-900 py-3 text-xs font-black text-orange-300 hover:bg-slate-800">عرض المزيد ({smartNotifications.length - visibleNotificationsCount})</button>}
          </div>
  );
}

export function PartnersSection(props: Record<string, any>) {
  const { canManagePartners, deletePartner, end, name, partners, phone, setEditingPartner, setPartnerForm,
    setShowPartnerModal, text } = props;
  return (
          <div className="space-y-4">
            <div className="flex justify-end">{canManagePartners && <button onClick={()=>{setEditingPartner(null); setPartnerForm({name:'',share_percentage:0,phone:'',is_active:true}); setShowPartnerModal(true);}} className="bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"><UserPlus size={16}/> إضافة شريك</button>}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {partners.map(partner => (
                <div key={partner.id} className="bg-slate-900 rounded-xl p-4 border border-slate-800">
                  <div className="flex justify-between"><h3 className="font-bold text-white">{partner.name}</h3><span className={`text-xs px-2 py-1 rounded-full ${partner.is_active?'bg-green-500/20 text-green-400':'bg-red-500/20 text-red-400'}`}>{partner.is_active?'نشط':'غير نشط'}</span></div>
                  <p className="text-2xl font-bold text-orange-500 mt-2">{partner.share_percentage}%</p>
                  <p className="text-sm text-slate-400">📞 {partner.phone||'لا يوجد'}</p>
                  {canManagePartners && <div className="flex gap-2 mt-3"><button onClick={()=>{setEditingPartner(partner); setPartnerForm(partner); setShowPartnerModal(true);}} className="text-blue-500"><Edit size={16}/></button><button onClick={()=>deletePartner(partner.id, partner.name)} className="text-red-500"><Trash2 size={16}/></button></div>}
                </div>
              ))}
            </div>
          </div>
  );
}

export function SystemHealthSection(props: Record<string, any>) {
  const { Ic, action, activeOrders, archivedOrders, auditEntries, bookingFailures24h, details,
    exportSystemBackup, orders, record, restoreAuditEntry, systemHealthStats, technicians, text, users,
    value } = props;
  return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-emerald-500/20 bg-slate-900/70 p-5">
              <div><h2 className="flex items-center gap-2 text-xl font-black text-white"><ShieldCheck className="text-emerald-400" /> صحة النظام والنسخ الاحتياطي</h2><p className="mt-1 text-xs font-bold text-slate-500">مراقبة القراءة فقط وتصدير نسخة دون تغيير أي بيانات</p></div>
              <button type="button" onClick={exportSystemBackup} className="rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-black text-white shadow-lg hover:bg-emerald-500"><Download size={16} className="ml-1 inline" /> تنزيل نسخة احتياطية</button>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[[systemHealthStats.totalOrders,'كل الأوردرات'],[systemHealthStats.activeOrders,'الأوردرات النشطة'],[systemHealthStats.archivedOrders,'الأرشيف'],[systemHealthStats.cashEntries,'قيود الخزنة'],[systemHealthStats.technicians,'الفنيون'],[systemHealthStats.activeTechnicians,'الفنيون النشطون'],[systemHealthStats.users,'حسابات المستخدمين'],[systemHealthStats.unreadNotifications,'إشعارات غير مقروءة'],[bookingFailures24h,'محاولات حجز فاشلة (٢٤ ساعة)']].map(([value,label]) => <div key={String(label)} className="rounded-2xl border border-slate-800 bg-slate-900 p-4"><div className="text-2xl font-black text-emerald-300">{value}</div><div className="mt-1 text-[10px] font-bold text-slate-500">{label}</div></div>)}
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4"><h3 className="font-black text-white">حالة البيانات</h3><p className="mt-2 text-xs font-bold text-emerald-300"><Ic e="✓" /> البيانات محملة داخل اللوحة</p><p className="mt-1 text-[11px] text-slate-500">الأوردرات والخزنة والإشعارات محفوظة دون تغيير.</p></div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4"><h3 className="font-black text-white">آخر نشاط</h3><p className="mt-2 text-xs text-slate-400">آخر إشعار: {systemHealthStats.lastNotificationAt ? new Date(systemHealthStats.lastNotificationAt).toLocaleString('ar-EG') : 'لا يوجد'}</p><p className="mt-1 text-xs text-slate-400">آخر قيد خزنة: {systemHealthStats.lastCashAt ? new Date(systemHealthStats.lastCashAt).toLocaleString('ar-EG') : 'لا يوجد'}</p></div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4"><div className="mb-3 flex items-center justify-between"><h3 className="font-black text-white">سجل التعديلات</h3><span className="text-[10px] font-bold text-slate-500">آخر {auditEntries.length} عملية</span></div>{auditEntries.length === 0 ? <p className="text-xs text-slate-500">ستظهر هنا تعديلات الأوردرات والخزنة والفواتير الجديدة.</p> : <div className="space-y-2">{auditEntries.map((entry: any) => { let record: any = {}; try { record = JSON.parse(String(entry.details || '{}')); } catch { record = {}; } const canRestore = record.entity_id && record.entity_id !== 'new' && record.before && ['orders', 'cash_ledger'].includes(record.entity); return <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3"><div><div className="text-xs font-black text-slate-200">{String(entry.action).replace('تدقيق: ', '')}</div><div className="mt-1 text-[10px] text-slate-500">{entry.user_name || 'المدير'} · {entry.created_at ? new Date(entry.created_at).toLocaleString('ar-EG') : ''} · {record.entity_id || '—'}</div></div>{canRestore && <button type="button" onClick={() => restoreAuditEntry(entry)} className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[10px] font-black text-amber-300 hover:bg-amber-500/20">استرجاع السابق</button>}</div>; })}</div>}</div>
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-xs font-bold text-amber-200">النسخة الاحتياطية تُنزّل على جهازك بصيغة JSON للقراءة والاسترجاع اليدوي، ولا تحذف أو تعدّل أي سجل داخل Supabase. سجلات التدقيق تُحفظ داخل سجل الإشعارات ولا تُحذف عند استدعاء العرض.</div>
          </div>
  );
}

export function PerformanceSection(props: Record<string, any>) {
  const { TechnicianPerformanceAdmin, archivedOrders, clearFilters, completed, delayed, orders, setActiveTab,
    setFilterDelay, setFilterStatus, setFilterTechnician, setShowCompletedOrders, status, tech, technician,
    technicians, value } = props;
  return (
          <TechnicianPerformanceAdmin 
            orders={[...orders, ...archivedOrders]} 
            technicians={technicians} 
            onFilter={(type, value) => {
              clearFilters();
              if (type === 'status') {
                if (value === 'completed') setShowCompletedOrders(true);
                setFilterStatus(value);
              } else if (type === 'technician') {
                setFilterTechnician(value);
              } else if (type === 'tech-status') {
                if (value.status === 'completed') setShowCompletedOrders(true);
                setFilterTechnician(value.tech);
                setFilterStatus(value.status);
              } else if (type === 'tech-delay') {
                setFilterTechnician(value);
                setFilterDelay('delayed');
              }
              setActiveTab('orders');
            }}
          />
  );
}

export function PermissionsSection(props: Record<string, any>) {
  const { AdminPermissions, deleteUserAccount, name, role, setEditingUserAccount, setShowUserModal,
    setUserForm, syncTechniciansToUsers, toggleUserAccountStatus, userRole, username, users } = props;
  return (
          <AdminPermissions
            users={users}
            canEdit={userRole === 'admin'}
            onEdit={(u) => { setEditingUserAccount(u); setUserForm(u || { name: '', username: '', password: '', role: 'viewer', is_active: true }); setShowUserModal(true); }}
            onDelete={deleteUserAccount}
            onToggle={toggleUserAccountStatus}
            onSync={syncTechniciansToUsers}
          />
  );
}
