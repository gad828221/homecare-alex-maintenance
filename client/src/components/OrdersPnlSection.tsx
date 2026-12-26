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


export function PnlSection(props: Record<string, any>) {
  const { archivedOrders, isAdmin, orders, partners, pnlCompare, pnlFrom, pnlFromB, pnlHiddenCats, pnlLedger,
    pnlShowOldPartners, pnlTech, pnlTo, pnlToB, setPnlCompare, setPnlFrom, setPnlFromB, setPnlHiddenCats,
    setPnlShowOldPartners, setPnlTech, setPnlTo, setPnlToB } = props;
  return (() => {
          const todayStr = getEgyptTodayString();
          const pad2 = (value: number) => String(value).padStart(2, '0');
          const fmtDate = (year: number, month: number, day: number) => `${year}-${pad2(month)}-${pad2(day)}`;
          const daysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();
          const [todayYear, todayMonth, todayDay] = todayStr.split('-').map(Number);

          const presetRange = (key: string): { from: string; to: string } | null => {
            if (key === 'today') return { from: todayStr, to: todayStr };
            if (key === 'week') {
              const weekday = new Date(todayYear, todayMonth - 1, todayDay).getDay();
              const back = (weekday + 1) % 7;
              const start = new Date(todayYear, todayMonth - 1, todayDay - back);
              return { from: fmtDate(start.getFullYear(), start.getMonth() + 1, start.getDate()), to: todayStr };
            }
            if (key === 'month') return { from: fmtDate(todayYear, todayMonth, 1), to: fmtDate(todayYear, todayMonth, daysInMonth(todayYear, todayMonth)) };
            if (key === 'lastMonth') {
              const month = todayMonth === 1 ? 12 : todayMonth - 1;
              const year = todayMonth === 1 ? todayYear - 1 : todayYear;
              return { from: fmtDate(year, month, 1), to: fmtDate(year, month, daysInMonth(year, month)) };
            }
            if (key === 'last3') {
              let month = todayMonth - 2;
              let year = todayYear;
              while (month < 1) { month += 12; year -= 1; }
              return { from: fmtDate(year, month, 1), to: fmtDate(todayYear, todayMonth, daysInMonth(todayYear, todayMonth)) };
            }
            if (key === 'year') return { from: fmtDate(todayYear, 1, 1), to: fmtDate(todayYear, 12, 31) };
            if (key === 'all') return { from: '2000-01-01', to: '2100-12-31' };
            return null;
          };
          const PRESETS = [
            { key: 'today', label: 'النهاردة' },
            { key: 'week', label: 'الأسبوع ده' },
            { key: 'month', label: 'الشهر ده' },
            { key: 'lastMonth', label: 'الشهر اللي فات' },
            { key: 'last3', label: 'آخر ٣ شهور' },
            { key: 'year', label: 'السنة دي' },
            { key: 'all', label: 'كل الفترة' },
          ];

          const from = pnlFrom || (presetRange('month') as { from: string; to: string }).from;
          const to = pnlTo || (presetRange('month') as { from: string; to: string }).to;
          const fromB = pnlFromB || (presetRange('lastMonth') as { from: string; to: string }).from;
          const toB = pnlToB || (presetRange('lastMonth') as { from: string; to: string }).to;

          const expenseCategory = (entry: any) => {
            const stored = String(entry?.category || '').trim();
            if (stored) return stored;
            const text = String(entry?.description || '');
            if (text.includes('اعلان') || text.includes('إعلان')) return 'إعلانات';
            if (text.includes('ايجار') || text.includes('إيجار') || text.includes('فهمى') || text.includes('لفهمى')) return 'إيجار';
            if (text.includes('جمعي') || text.includes('جمعية')) return 'جمعية';
            if (text.includes('مواصلات') || text.includes('نقل') || text.includes('بنزين')) return 'مواصلات';
            if (text.includes('قهو') || text.includes('ضياف')) return 'مستلزمات';
            if (text.includes('مرتجع') || text.includes('شكوى') || text.includes('مصنعي')) return 'أخرى';
            return 'أخرى';
          };

          const knownPartnerNames = new Set((partners || []).map((partner: any) => String(partner?.name || '').trim()).filter(Boolean));

          const computeRange = (rangeFrom: string, rangeTo: string) => {
            const inRange = (value: any) => { const day = String(value || '').slice(0, 10); return day >= rangeFrom && day <= rangeTo; };
            const completedAll = [...orders, ...archivedOrders].filter((order: any) => order.status === 'completed' && !order.deleted_at && inRange(order.created_at));
            // فلتر الفني بيأثر على كل المؤشرات اللي جاية من الأوردرات؛ المصاريف والتوزيعات على مستوى البزنس كله.
            const completed = pnlTech ? completedAll.filter((order: any) => String(order.technician || '').trim() === pnlTech) : completedAll;
            const sumBy = (list: any[], key: string) => list.reduce((total: any, item: any) => total + (Number(item?.[key]) || 0), 0);
            const numOf = (value: any) => Number(value) || 0;
            const revenue = sumBy(completed, 'total_amount');
            const parts = sumBy(completed, 'parts_cost');
            const transport = sumBy(completed, 'transport_cost');
            const techShare = sumBy(completed, 'technician_share');
            const companyShare = sumBy(completed, 'company_share');
            const ledger = (pnlLedger || []).filter((entry: any) => inRange(entry.date));
            const cashIncome = ledger.filter((e: any) => e.type === 'income').reduce((t: any, e: any) => t + (Number(e.amount) || 0), 0);
            const distributions = ledger.filter((e: any) => e.type === 'profit_distribution').reduce((t: any, e: any) => t + (Number(e.amount) || 0), 0);

            const expenseMap = new Map<string, { category: string; total: number; count: number }>();
            ledger.filter((e: any) => e.type === 'expense').forEach((entry: any) => {
              const rawKey = expenseCategory(entry);
              // مدير العمليات مش بيشوف بند الإعلانات لوحده — بيتجمع مع «أخرى» والمجموع يفضل صح.
              const key = !isAdmin && rawKey === 'إعلانات' ? 'أخرى' : rawKey;
              const current = expenseMap.get(key) || { category: key, total: 0, count: 0 };
              current.total += Number(entry.amount) || 0;
              current.count += 1;
              expenseMap.set(key, current);
            });
            const expenseRows = Array.from(expenseMap.values()).sort((a: any, b: any) => b.total - a.total);
            const expenseTotal = expenseRows.reduce((t: any, row: any) => t + row.total, 0);

            const partnerMap = new Map<string, { name: string; total: number; count: number }>();
            ledger.filter((e: any) => e.type === 'profit_distribution').forEach((entry: any) => {
              const name = String(entry.description || '').replace(/.*توزيع أرباح:\s*/, '').replace(/\s*\(.*/, '').trim() || 'غير محدد';
              const current = partnerMap.get(name) || { name, total: 0, count: 0 };
              current.total += Number(entry.amount) || 0;
              current.count += 1;
              partnerMap.set(name, current);
            });
            const partnerRows = Array.from(partnerMap.values()).sort((a: any, b: any) => b.total - a.total);
            const visiblePartnerRows = pnlShowOldPartners || knownPartnerNames.size === 0
              ? partnerRows
              : partnerRows.filter((row: any) => knownPartnerNames.has(String(row.name || '').trim()));

            const incomeMap = new Map<string, { key: string; total: number; count: number }>();
            ledger.filter((e: any) => e.type === 'income').forEach((entry: any) => {
              const text = String(entry.description || '');
              const key = text.includes('عقد') ? 'أرباح عقود' : text.includes('أوردر') ? 'أرباح أوردرات' : 'دخل يدوي / أخرى';
              const current = incomeMap.get(key) || { key, total: 0, count: 0 };
              current.total += Number(entry.amount) || 0;
              current.count += 1;
              incomeMap.set(key, current);
            });
            const incomeRows = Array.from(incomeMap.values()).sort((a: any, b: any) => b.total - a.total);

            const sourceMap = new Map<string, { source: string; count: number; revenue: number; company: number }>();
            let assumedAdsCount = 0;
            let assumedRevenue = 0;
            let assumedCompany = 0;
            completed.forEach((order: any) => {
              if ((order as any).source_assumed) {
                assumedAdsCount += 1;
                assumedRevenue += numOf(order.total_amount);
                assumedCompany += numOf(order.company_share);
                return;
              }
              const key = String((order as any).source || '').trim() || 'غير معروف';
              const current = sourceMap.get(key) || { source: key, count: 0, revenue: 0, company: 0 };
              current.count += 1;
              current.revenue += numOf(order.total_amount);
              current.company += numOf(order.company_share);
              sourceMap.set(key, current);
            });
            const sourceRows = Array.from(sourceMap.values()).sort((a: any, b: any) => b.revenue - a.revenue);

            const netProfit = revenue - parts - transport - techShare - expenseTotal;
            const cashNet = cashIncome - distributions - expenseTotal;
            const avgOrder = completed.length ? revenue / completed.length : 0;
            const adsTotal = isAdmin ? (expenseRows.find((row: any) => row.category === 'إعلانات')?.total || 0) : 0;

            // عدد الأيام الفعلي في الفترة: أيام التقويم، ومحدود بأول حركة مسجلة وآخر يوم ليه بيانات.
            const dayMs = 86400000;
            const toMs = (value: string) => new Date(String(value || '').slice(0, 10) + 'T00:00:00').getTime();
            const activityMs = [
              ...completed.map((order: any) => toMs(order.created_at)),
              ...ledger.map((entry: any) => toMs(entry.date)),
            ].filter((value: any) => Number.isFinite(value) && value > 0);
            const rangeStartMs = toMs(rangeFrom);
            const rangeEndMs = Math.min(toMs(rangeTo), toMs(getEgyptTodayString()));
            const effectiveStartMs = activityMs.length ? Math.max(rangeStartMs, Math.min(...activityMs)) : rangeStartMs;
            const daysSpan = Math.max(1, Math.round((Math.max(rangeEndMs, effectiveStartMs) - effectiveStartMs) / dayMs) + 1);

            return {
              from: rangeFrom, to: rangeTo, completed, revenue, parts, transport, techShare, companyShare, cashIncome,
              distributions, expenseRows, expenseTotal, partnerRows, visiblePartnerRows, incomeRows, netProfit, cashNet,
              avgOrder, adsTotal, daysSpan, sourceRows, assumedAdsCount, assumedRevenue, assumedCompany,
              dailyRevenue: revenue / daysSpan,
              dailyAds: adsTotal / daysSpan,
              dailyExpenses: expenseTotal / daysSpan,
              dailyTech: techShare / daysSpan,
              dailyProfit: netProfit / daysSpan,
              dailyOrders: completed.length / daysSpan,
            };
          };

          const monthlySeries = (() => {
            const scoped = [...orders, ...archivedOrders].filter((order: any) => order.status === 'completed' && !order.deleted_at && (!pnlTech || String(order.technician || '').trim() === pnlTech));
            const buckets = new Map<string, { month: string; label: string; revenue: number; expenses: number; parts: number; transport: number; tech: number; profit: number }>();
            const touch = (month: string) => {
              if (!buckets.has(month)) {
                const [year, monthNumber] = month.split('-').map(Number);
                const label = new Date(year, monthNumber - 1, 1).toLocaleDateString('ar-EG', { month: 'short', year: '2-digit' });
                buckets.set(month, { month, label, revenue: 0, expenses: 0, parts: 0, transport: 0, tech: 0, profit: 0 });
              }
              return buckets.get(month)!;
            };
            scoped.forEach((order: any) => {
              const month = String(order.created_at || '').slice(0, 7);
              if (!month) return;
              const row = touch(month);
              row.revenue += Number(order.total_amount) || 0;
              row.parts += Number(order.parts_cost) || 0;
              row.transport += Number(order.transport_cost) || 0;
              row.tech += Number(order.technician_share) || 0;
            });
            (pnlLedger || []).forEach((entry: any) => {
              if (entry.type !== 'expense') return;
              const month = String(entry.date || '').slice(0, 7);
              if (!month) return;
              touch(month).expenses += Number(entry.amount) || 0;
            });
            return Array.from(buckets.values())
              .sort((a: any, b: any) => a.month.localeCompare(b.month))
              .map((row: any) => ({ ...row, profit: row.revenue - row.parts - row.transport - row.tech - row.expenses }));
          })();

          const shiftPeriod = (rangeFrom: string, rangeTo: string) => {
            const dayMs = 86400000;
            const start = new Date(rangeFrom + 'T00:00:00').getTime();
            const end = new Date(rangeTo + 'T00:00:00').getTime();
            const span = Math.max(1, Math.round((end - start) / dayMs) + 1);
            const prevEnd = new Date(start - dayMs);
            const prevStart = new Date(prevEnd.getTime() - (span - 1) * dayMs);
            const fmt = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            return { from: fmt(prevStart), to: fmt(prevEnd) };
          };

          const A = computeRange(from, to);
          const B = computeRange(fromB, toB);
          const current = A;
          const completed = current.completed;
          const revenue = current.revenue;
          const parts = current.parts;
          const transport = current.transport;
          const techShare = current.techShare;
          const companyShare = current.companyShare;
          const cashIncome = current.cashIncome;
          const distributions = current.distributions;
          const expenseRows = current.expenseRows;
          const expenseTotal = current.expenseTotal;
          const partnerRows = current.partnerRows;
          const visiblePartnerRows = current.visiblePartnerRows;
          const incomeRows = current.incomeRows;
          const netProfit = current.netProfit;
          const cashNet = current.cashNet;
          const expensesShown = expenseRows.filter((row: any) => !pnlHiddenCats.includes(row.category)).reduce((t: any, row: any) => t + row.total, 0);
          const hasOldPartnerNames = partnerRows.some((row: any) => !knownPartnerNames.has(String(row.name || '').trim()));
          const monthsSpan = Math.max(1, (Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + (Number(to.slice(5, 7)) - Number(from.slice(5, 7))) + 1);

          const pct = (value: number, base: number) => (base > 0 ? (Math.round((value / base) * 1000) / 10) + '%' : '—');
          const money = (value: number) => Math.round(value).toLocaleString('ar-EG');
          const card = (label: string, value: number, tone = 'text-white', hint?: string) => (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="text-[11px] font-bold text-slate-400">{label}</p>
              <p className={'mt-1 text-xl font-black ' + tone}>{money(value)} <span className="text-[11px] font-bold text-slate-500">ج.م</span></p>
              {hint && <p className="mt-1 text-[10px] font-bold text-slate-500">{hint}</p>}
            </div>
          );
          const pctCard = (label: string, value: number, tone = 'text-white', hint?: string) => (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="text-[11px] font-bold text-slate-400">{label}</p>
              <p className={'mt-1 text-xl font-black ' + tone}>{(Math.round(value * 10) / 10).toLocaleString('ar-EG')}%</p>
              {hint && <p className="mt-1 text-[10px] font-bold text-slate-500">{hint}</p>}
            </div>
          );
          const countCard = (label: string, value: number, tone = 'text-white', hint?: string) => (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="text-[11px] font-bold text-slate-400">{label}</p>
              <p className={'mt-1 text-xl font-black ' + tone}>{Math.round(value).toLocaleString('ar-EG')}</p>
              {hint && <p className="mt-1 text-[10px] font-bold text-slate-500">{hint}</p>}
            </div>
          );
          const decCard = (label: string, value: number, tone = 'text-white', hint?: string) => (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="text-[11px] font-bold text-slate-400">{label}</p>
              <p className={'mt-1 text-xl font-black ' + tone}>{(Math.round(value * 10) / 10).toLocaleString('ar-EG')}</p>
              {hint && <p className="mt-1 text-[10px] font-bold text-slate-500">{hint}</p>}
            </div>
          );
          const sectionTitle = (title: string, hint: string) => (
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-black text-white">{title}</h3>
              <p className="text-[10.5px] font-bold text-slate-500">{hint}</p>
            </div>
          );
          const presetBar = (currentFrom: string, currentTo: string, apply: (range: { from: string; to: string }) => void) => (
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESETS.map((preset: any) => {
                const range = presetRange(preset.key);
                const active = !!range && currentFrom === range.from && currentTo === range.to;
                return (
                  <button key={preset.key} type="button" onClick={() => range && apply(range)} className={'rounded-full border px-3 py-1.5 text-[11px] font-black transition ' + (active ? 'border-orange-400 bg-orange-500/20 text-orange-200' : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500 hover:text-slate-200')}>
                    {preset.label}
                  </button>
                );
              })}
            </div>
          );

          const compareRows: { label: string; a: number; b: number; better: 'up' | 'down' | 'neutral'; money: boolean }[] = [
            { label: 'الإيرادات (فواتير الأوردرات المكتملة)', a: A.revenue, b: B.revenue, better: 'up', money: true },
            { label: 'نصيب الشركة من الأوردرات', a: A.companyShare, b: B.companyShare, better: 'up', money: true },
            { label: 'قطع الغيار', a: A.parts, b: B.parts, better: 'down', money: true },
            { label: 'المواصلات', a: A.transport, b: B.transport, better: 'down', money: true },
            { label: 'نصيب الفنيين (تكلفة العمالة)', a: A.techShare, b: B.techShare, better: 'down', money: true },
            ...Array.from(new Set([...A.expenseRows.map((row: any) => row.category), ...B.expenseRows.map((row: any) => row.category)])).map((category: any) => ({
              label: 'مصروف: ' + category,
              a: A.expenseRows.find((row: any) => row.category === category)?.total || 0,
              b: B.expenseRows.find((row: any) => row.category === category)?.total || 0,
              better: 'down' as const,
              money: true,
            })),
            { label: 'إجمالي المصاريف', a: A.expenseTotal, b: B.expenseTotal, better: 'down', money: true },
            { label: 'الربح التشغيلي', a: A.netProfit, b: B.netProfit, better: 'up', money: true },
            { label: 'توزيعات الأرباح', a: A.distributions, b: B.distributions, better: 'neutral', money: true },
            { label: 'صافي حركة الخزنة', a: A.cashNet, b: B.cashNet, better: 'up', money: true },
            { label: 'عدد الأوردرات المكتملة', a: A.completed.length, b: B.completed.length, better: 'up', money: false },
            { label: 'متوسط قيمة الأوردر', a: A.avgOrder, b: B.avgOrder, better: 'up', money: true },
            { label: 'متوسط الإيرادات في اليوم', a: A.dailyRevenue, b: B.dailyRevenue, better: 'up', money: true },
            { label: 'متوسط الإعلانات في اليوم', a: A.dailyAds, b: B.dailyAds, better: 'down', money: true },
            { label: 'متوسط المصاريف في اليوم', a: A.dailyExpenses, b: B.dailyExpenses, better: 'down', money: true },
            { label: 'متوسط نصيب الفنيين في اليوم', a: A.dailyTech, b: B.dailyTech, better: 'down', money: true },
            { label: 'متوسط الربح التشغيلي في اليوم', a: A.dailyProfit, b: B.dailyProfit, better: 'up', money: true },
            { label: 'متوسط عدد الأوردرات في اليوم', a: A.dailyOrders, b: B.dailyOrders, better: 'up', money: false },
          ];
          const diffTone = (row: { a: number; b: number; better: 'up' | 'down' | 'neutral' }) => {
            const diff = row.b - row.a;
            if (Math.abs(diff) < 0.005 || row.better === 'neutral') return 'text-slate-400';
            const good = row.better === 'up' ? diff > 0 : diff < 0;
            return good ? 'text-emerald-300' : 'text-rose-300';
          };
          const periodLabel = (range: { from: string; to: string }) => range.from === range.to ? range.from : range.from + ' → ' + range.to;

          return (
            <div className="space-y-5">
              <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-white">الأرباح والخسائر</h2>
                    <p className="mt-1 text-[11px] font-bold text-slate-400">كل رقم هنا جاي من حاجة محددة: أوردرات مكتملة، أو قيود الخزنة، أو توزيعات الشركاء. عرض فقط — مفيش أي تعديل على أي مبلغ.</p>
                  </div>
                  <button type="button" onClick={() => setPnlCompare((value: any) => !value)} className={'rounded-full border px-4 py-2 text-[11px] font-black transition ' + (pnlCompare ? 'border-orange-400 bg-orange-500/20 text-orange-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500')}>
                    {pnlCompare ? 'إلغاء المقارنة' : 'قارن فترتين'}
                  </button>
                </div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[11px] font-black text-slate-300">{pnlCompare ? 'الفترة أ' : 'الفترة'}</p>
                      <select value={pnlTech} onChange={(event: any) => setPnlTech(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-black text-slate-200">
                        <option value="">كل الفنيين</option>
                        {Array.from(new Set([...orders, ...archivedOrders].map((order: any) => String(order.technician || '').trim()).filter(Boolean))).sort().map((name: any) => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </select>
                      <button type="button" onClick={() => { const previous = shiftPeriod(from, to); setPnlFromB(previous.from); setPnlToB(previous.to); setPnlCompare(true); }} className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-black text-slate-300 hover:border-slate-500">قارن بالفترة السابقة</button>
                    </div>
                    {presetBar(from, to, (range: any) => { setPnlFrom(range.from); setPnlTo(range.to); })}
                    {pnlTech && <p className="text-[10px] font-bold text-amber-300">فلتر الفني شغال: المؤشرات الجاية من الأوردرات بس، والمصاريف والتوزيعات إجمالي البزنس.</p>}
                  </div>
                  <div className="flex flex-wrap items-end gap-2">
                    <label className="text-[11px] font-bold text-slate-400">من تاريخ
                      <input type="date" value={from} onChange={(e: any) => setPnlFrom(e.target.value)} className="mt-1 block rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white" />
                    </label>
                    <label className="text-[11px] font-bold text-slate-400">إلى تاريخ
                      <input type="date" value={to} onChange={(e: any) => setPnlTo(e.target.value)} className="mt-1 block rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white" />
                    </label>
                  </div>
                </div>
                {pnlCompare && (
                  <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-orange-400/20 bg-orange-500/5 p-3">
                    <div className="space-y-2">
                      <p className="text-[11px] font-black text-orange-200">الفترة ب</p>
                      {presetBar(fromB, toB, (range: any) => { setPnlFromB(range.from); setPnlToB(range.to); })}
                    </div>
                    <div className="flex flex-wrap items-end gap-2">
                      <label className="text-[11px] font-bold text-slate-400">من تاريخ
                        <input type="date" value={fromB} onChange={(e: any) => setPnlFromB(e.target.value)} className="mt-1 block rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white" />
                      </label>
                      <label className="text-[11px] font-bold text-slate-400">إلى تاريخ
                        <input type="date" value={toB} onChange={(e: any) => setPnlToB(e.target.value)} className="mt-1 block rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white" />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {pnlCompare ? (
                <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                  {sectionTitle('مقارنة الفترتين', 'الفرق = الفترة ب ناقص الفترة أ. أخضر = أحسن، أحمر = أوحش. زيادة أي مصروف بتتحسب أوحش، وزيادة الإيراد والربح بتتحسب أحسن.')}
                  <div className="overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full min-w-[720px] text-right text-xs">
                      <thead className="bg-slate-800/80 text-slate-300">
                        <tr>
                          <th className="p-2.5">المؤشر</th>
                          <th className="p-2.5">الفترة أ<div className="text-[10px] font-bold text-slate-400">{periodLabel(A)}</div></th>
                          <th className="p-2.5">الفترة ب<div className="text-[10px] font-bold text-slate-400">{periodLabel(B)}</div></th>
                          <th className="p-2.5">الفرق</th>
                          <th className="p-2.5">النسبة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {compareRows.map((row: any) => {
                          const diff = row.b - row.a;
                          const tone = diffTone(row);
                          const fmtValue = (value: number) => row.money ? money(value) + ' ج.م' : Math.round(value).toLocaleString('ar-EG');
                          return (
                            <tr key={row.label} className="border-t border-slate-800 text-slate-200">
                              <td className="p-2.5 font-black text-white">{row.label}</td>
                              <td className="p-2.5">{fmtValue(row.a)}</td>
                              <td className="p-2.5">{fmtValue(row.b)}</td>
                              <td className={'p-2.5 font-black ' + tone}>{(diff > 0 ? '+' : '') + fmtValue(diff)}</td>
                              <td className={'p-2.5 font-black ' + tone}>{row.a === 0 ? (row.b === 0 ? '—' : 'جديد') : (diff > 0 ? '+' : '') + (Math.round((diff / row.a) * 1000) / 10) + '%'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[10.5px] font-bold text-slate-500">«توزيعات الأرباح» مالوش لون لأنها مش مكسب ولا خسارة — هي فلوس خرجت للشركاء.</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                    {sectionTitle('الاتجاه الشهري', pnlTech ? 'إيراد الفني المختار مقابل مصاريف البزنس — شهريًا' : 'الإيراد والمصاريف والربح شهر بشهر من أول يوم فيه بيانات')}
                    <div className="h-64 w-full" dir="ltr">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={monthlySeries} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                          <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                          <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(value: number) => Math.round(value / 1000) + 'k'} />
                          <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, direction: 'rtl' }} formatter={(value: any) => Math.round(Number(value)).toLocaleString('ar-EG') + ' ج.م'} />
                          <Legend wrapperStyle={{ fontSize: 11 }} />
                          <Bar dataKey="profit" name="الربح التشغيلي" fill="#f97316" radius={[6, 6, 0, 0]} />
                          <Line type="monotone" dataKey="revenue" name="الإيراد" stroke="#34d399" strokeWidth={2.5} dot={false} />
                          <Line type="monotone" dataKey="expenses" name="المصاريف" stroke="#fb7185" strokeWidth={2.5} dot={false} />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                    <p className="text-[10px] font-bold text-slate-500">الربح التشغيلي في الرسم = إيراد الأوردرات ناقص قطع الغيار والمواصلات ونصيب الفنيين ومصاريف الخزنة في نفس الشهر — نفس معادلة كارت «صافي الربح التشغيلي» في القسم اللي تحت.</p>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                    {sectionTitle('١) الفلوس دخلت منين', 'من الأوردرات المكتملة في الفترة + قيود الدخل في الخزنة')}
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {card('إجمالي فواتير الأوردرات المكتملة', revenue, 'text-emerald-300', completed.length + ' أوردر مكتمل')}
                      {card('نصيب الشركة من الأوردرات', companyShare, 'text-cyan-300', 'المبلغ المسجل كحق الشركة')}
                      {card('دخل الخزنة المسجل', cashIncome, 'text-emerald-300', (pnlLedger || []).filter((e: any) => { const day = String(e.date || '').slice(0, 10); return day >= from && day <= to && e.type === 'income'; }).length + ' قيد دخل')}
                      {card('متوسط قيمة الأوردر', completed.length ? revenue / completed.length : 0, 'text-white', 'إيراد الأوردرات ÷ عددها')}
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-slate-800">
                      <table className="w-full min-w-[520px] text-right text-xs">
                        <thead className="bg-slate-800/80 text-slate-300"><tr><th className="p-2.5">مصدر الدخل</th><th className="p-2.5">عدد القيود</th><th className="p-2.5">المبلغ</th><th className="p-2.5">من دخل الخزنة</th></tr></thead>
                        <tbody>
                          {incomeRows.length === 0 ? <tr><td colSpan={4} className="p-4 text-center text-slate-500">مفيش دخل مسجل في الفترة</td></tr> : incomeRows.map((row: any) => (
                            <tr key={row.key} className="border-t border-slate-800 text-slate-200"><td className="p-2.5 font-bold">{row.key}</td><td className="p-2.5">{row.count}</td><td className="p-2.5 text-emerald-300">{money(row.total)}</td><td className="p-2.5">{pct(row.total, cashIncome)}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                    {sectionTitle('٢) طلعت في إيه', 'قيود المصروفات في الخزنة مجمّعة بنوع المصروف — اضغط على البند تخفيه أو ترجّعه')}
                    <div className="flex flex-wrap gap-2">
                      {expenseRows.map((row: any) => {
                        const hidden = pnlHiddenCats.includes(row.category);
                        return (
                          <button key={row.category} type="button" onClick={() => setPnlHiddenCats((currentCats: any) => hidden ? currentCats.filter((item: any) => item !== row.category) : [...currentCats, row.category])} className={'rounded-full border px-3 py-1 text-[11px] font-black transition ' + (hidden ? 'border-slate-700 bg-slate-900 text-slate-500 line-through' : 'border-rose-400/40 bg-rose-500/10 text-rose-200')}>
                            {row.category}
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {card('المصاريف المعروضة', expensesShown, 'text-rose-300', expenseRows.filter((r: any) => !pnlHiddenCats.includes(r.category)).reduce((t: any, r: any) => t + r.count, 0) + ' قيد')}
                      {card('إجمالي كل المصاريف', expenseTotal, 'text-rose-300', expenseRows.reduce((t: any, r: any) => t + r.count, 0) + ' قيد')}
                      {pctCard('نسبة المصاريف من الإيرادات', revenue ? (expensesShown / revenue) * 100 : 0, 'text-amber-300', 'المصاريف ÷ إيراد الأوردرات')}
                      {pctCard('نسبة المصاريف من دخل الخزنة', cashIncome ? (expensesShown / cashIncome) * 100 : 0, 'text-amber-300', 'المصاريف ÷ دخل الخزنة')}
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-slate-800">
                      <table className="w-full min-w-[640px] text-right text-xs">
                        <thead className="bg-slate-800/80 text-slate-300"><tr><th className="p-2.5">البند</th><th className="p-2.5">المبلغ</th><th className="p-2.5">عدد القيود</th><th className="p-2.5">من المصاريف</th><th className="p-2.5">من الإيرادات</th><th className="p-2.5">المتوسط الشهري</th></tr></thead>
                        <tbody>
                          {expenseRows.length === 0 ? <tr><td colSpan={6} className="p-4 text-center text-slate-500">مفيش مصروفات مسجلة في الفترة</td></tr> : expenseRows.map((row: any) => (
                            <tr key={row.category} className={'border-t border-slate-800 text-slate-200 ' + (pnlHiddenCats.includes(row.category) ? 'opacity-40' : '')}>
                              <td className="p-2.5 font-black text-white">{row.category}</td>
                              <td className="p-2.5 text-rose-300">{money(row.total)}</td>
                              <td className="p-2.5">{row.count}</td>
                              <td className="p-2.5">{pct(row.total, expenseTotal)}</td>
                              <td className="p-2.5">{pct(row.total, revenue)}</td>
                              <td className="p-2.5 text-slate-300">{money(row.total / monthsSpan)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-[10.5px] font-bold text-slate-500">التجميع من «نوع المصروف» المسجل على القيد. القيود القديمة اللي من غير نوع بتتصنّف من نص الوصف لحد ما تتحدّث.</p>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                    {sectionTitle('٣) فضل كام', 'من الأوردرات: الإيراد ناقص قطع الغيار والمواصلات ونصيب الفنيين والمصاريف. نصيب الفنيين هو تكلفة العمالة الحقيقية (نسبة الفني من كل أوردر) ومفيش مرتبات ثابتة. ومن الخزنة: الدخل ناقص المصروفات والتوزيعات')}
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {card('قطع الغيار', parts, 'text-amber-300', pct(parts, revenue) + ' من الإيرادات')}
                      {card('المواصلات', transport, 'text-amber-300', pct(transport, revenue) + ' من الإيرادات')}
                      {card('نصيب الفنيين', techShare, 'text-purple-300', pct(techShare, revenue) + ' من الإيرادات · ده تكلفة العمالة الحقيقية مش مرتبات')}
                      {card('صافي الربح التشغيلي', netProfit, netProfit >= 0 ? 'text-emerald-300' : 'text-rose-300', 'بعد خصم المصروفات المعروضة')}
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {card('توزيعات الأرباح', distributions, 'text-rose-300', visiblePartnerRows.length + ' شريك')}
                      {card('صافي حركة الخزنة', cashNet, cashNet >= 0 ? 'text-emerald-300' : 'text-rose-300', 'دخل − مصروفات − توزيعات')}
                      {countCard('أوردرات مكتملة', completed.length, 'text-white', 'في الفترة المحددة')}
                      {card('متوسط صافي ربح الأوردر', completed.length ? netProfit / completed.length : 0, 'text-white', 'صافي الربح ÷ عدد الأوردرات')}
                    </div>
                    <p className="text-[10.5px] font-bold text-slate-500">الربح التشغيلي = نصيب الشركة من الأوردرات ناقص مصاريف الخزنة. صافي حركة الخزنة = اللي دخل الخزنة فعلاً ناقص اللي خرج منها (مصاريف وتوزيعات).</p>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                    {sectionTitle('٤) المتوسط اليومي', 'محسوب على ' + current.daysSpan + ' يوم فعلي في الفترة المختارة — وجنب كل متوسط إجمالي الفترة')}
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {card('متوسط الإيرادات في اليوم', current.dailyRevenue, 'text-emerald-300', 'إجمالي الفترة: ' + money(revenue) + ' ج.م')}
                      {card('متوسط الإعلانات في اليوم', current.dailyAds, 'text-rose-300', 'إجمالي الإعلانات: ' + money(current.adsTotal) + ' ج.م')}
                      {card('متوسط المصاريف في اليوم', current.dailyExpenses, 'text-rose-300', 'إجمالي المصاريف: ' + money(expenseTotal) + ' ج.م')}
                      {card('متوسط نصيب الفنيين في اليوم', current.dailyTech, 'text-purple-300', 'إجمالي نصيب الفنيين: ' + money(techShare) + ' ج.م')}
                      {card('متوسط الربح التشغيلي في اليوم', current.dailyProfit, current.dailyProfit >= 0 ? 'text-emerald-300' : 'text-rose-300', 'إجمالي الربح التشغيلي: ' + money(netProfit) + ' ج.م')}
                      {decCard('متوسط عدد الأوردرات في اليوم', current.dailyOrders, 'text-white', 'إجمالي الأوردرات: ' + completed.length + ' أوردر')}
                      {card('متوسط قيمة الأوردر', current.avgOrder, 'text-white', 'إجمالي الفواتير: ' + money(revenue) + ' ج.م')}
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                    {sectionTitle('٥) الأوردرات حسب المصدر', isAdmin ? 'من حقل «مصدر الأوردر» المسجل على كل أوردر — الأوردرات القديمة مسجلة «غير معروف»' : 'إجمالي الإيرادات فقط')}
                    {isAdmin && current.assumedAdsCount > 0 && (
                      <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-3 text-[11px] font-bold text-amber-200">
                        تقديري — {current.assumedAdsCount} أوردر قديم اتحول لجوجل ادس بتقدير المدير مش بتسجيل فعلي: إيراد {money(current.assumedRevenue)} ج.م · نصيب شركة {money(current.assumedCompany)} ج.م.
                        <span className="block text-[10px] font-bold text-amber-300/80">السطر ده مستثنى من الأرقام المؤكدة فوق، ومن تكلفة الأوردر الإعلانية.</span>
                      </div>
                    )}
                    {!isAdmin ? (
                      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                        <p className="text-[11px] font-bold text-slate-400">إجمالي إيرادات الأوردرات المكتملة</p>
                        <p className="mt-1 text-xl font-black text-emerald-300">{money(revenue)} <span className="text-[11px] font-bold text-slate-500">ج.م</span></p>
                        <p className="mt-1 text-[10px] font-bold text-slate-500">تفصيل المصادر وصرف الإعلانات متاح لمدير النظام فقط.</p>
                      </div>
                    ) : (
                    <>
                    <div className="overflow-x-auto rounded-xl border border-slate-800">
                      <table className="w-full min-w-[620px] text-right text-xs">
                        <thead className="bg-slate-800/80 text-slate-300"><tr><th className="p-2.5">المصدر</th><th className="p-2.5">عدد الأوردرات</th><th className="p-2.5">الإيراد</th><th className="p-2.5">نصيب الشركة</th><th className="p-2.5">متوسط الأوردر</th><th className="p-2.5">من الإيراد</th></tr></thead>
                        <tbody>
                          {current.sourceRows.length === 0 ? <tr><td colSpan={6} className="p-4 text-center text-slate-500">{current.assumedAdsCount > 0 ? 'مفيش أوردرات مصدرها مسجل فعليًا في الفترة — الموجود تقديري في السطر تحت' : 'مفيش أوردرات مكتملة في الفترة'}</td></tr> : current.sourceRows.map((row: any) => (
                            <tr key={row.source} className="border-t border-slate-800 text-slate-200">
                              <td className="p-2.5 font-black text-white">{row.source}</td>
                              <td className="p-2.5">{row.count}</td>
                              <td className="p-2.5 text-emerald-300">{money(row.revenue)}</td>
                              <td className="p-2.5 text-cyan-300">{money(row.company)}</td>
                              <td className="p-2.5">{money(row.count ? row.revenue / row.count : 0)}</td>
                              <td className="p-2.5">{pct(row.revenue, revenue)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-[11px] font-bold text-slate-300">
                      صرف إعلانات جوجل في نفس الفترة: <span className="text-rose-300">{money(current.adsTotal)} ج.م</span>
                      {(() => {
                        const adsOrders = current.sourceRows.find((row: any) => row.source === 'جوجل ادس');
                        if (!adsOrders || !adsOrders.count) return <span className="text-slate-500"> · مفيش أوردرات مسجلة من جوجل ادس في الفترة</span>;
                        return <> · أوردرات جوجل ادس: {adsOrders.count} · تكلفة إعلانية لكل أوردر: <span className="text-amber-300">{money(current.adsTotal / adsOrders.count)} ج.م</span> · نصيب الشركة من أوردرات جوجل ادس: <span className="text-cyan-300">{money(adsOrders.company)} ج.م</span></>;
                      })()}
                    </div>
                    </>
                    )}
                  </div>

                  <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                    {sectionTitle('٦) كل شريك خد كام', 'من قيود «توزيع أرباح» في الخزنة داخل الفترة')}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-black text-emerald-300">إجمالي التوزيعات في الفترة: {money(distributions)} ج.م</p>
                      {hasOldPartnerNames && knownPartnerNames.size > 0 && (
                        <button type="button" onClick={() => setPnlShowOldPartners((value: any) => !value)} className={'rounded-full border px-3 py-1 text-[11px] font-black transition ' + (pnlShowOldPartners ? 'border-slate-600 bg-slate-800 text-slate-200' : 'border-slate-700 bg-slate-900 text-slate-400')}>
                          {pnlShowOldPartners ? 'اخفي الأسماء القديمة' : 'اعرض الأسماء القديمة'}
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {visiblePartnerRows.length === 0 ? <p className="text-xs font-bold text-slate-500">مفيش توزيعات في الفترة</p> : visiblePartnerRows.map((row: any) => (
                        <div key={row.name} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                          <p className="text-[11px] font-bold text-slate-400">{row.name}</p>
                          <p className="mt-1 text-xl font-black text-emerald-300">{money(row.total)} <span className="text-[11px] font-bold text-slate-500">ج.م</span></p>
                          <p className="mt-1 text-[10px] font-bold text-slate-500">{row.count} قيد · {pct(row.total, distributions)} من التوزيعات</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          );
  })();
}
