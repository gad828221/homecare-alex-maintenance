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
const TechnicianPerformanceAdmin = React.lazy(() => import('./TechnicianPerformanceAdmin'));
import { Zap as IcZap, Wrench as IcWrench, Search as IcSearch, CheckCircle2 as IcCheckCircle2, XCircle as IcXCircle, Clock as IcClock, AlertTriangle as IcAlertTriangle, AlertCircle as IcAlertCircle, Wallet as IcWallet, Receipt as IcReceipt, BarChart3 as IcBarChart3, Building2 as IcBuilding2, Download as IcDownload, Calendar as IcCalendar, Check as IcCheck, Bell as IcBell, Star as IcStar, Settings as IcSettings, Car as IcCar, Sparkles as IcSparkles, FolderOpen as IcFolderOpen } from 'lucide-react';
const EMOJI_ICONS: Record<string, any> = { '⚡': IcZap, '🔧': IcWrench, '🔍': IcSearch, '✅': IcCheckCircle2, '❌': IcXCircle, '⏰': IcClock, '⚠️': IcAlertTriangle, '🚨': IcAlertCircle, '💰': IcWallet, '💸': IcReceipt, '📊': IcBarChart3, '🏢': IcBuilding2, '📎': IcDownload, '📅': IcCalendar, '✓': IcCheck, '🔔': IcBell, '⭐': IcStar, '⚙️': IcSettings, '🚗': IcCar, '✨': IcSparkles, '🗂️': IcFolderOpen };
// Line icon in place of a decorative emoji (display only). Unknown emoji render unchanged.
const Ic = ({ e }: { e: string }) => { const Icon = EMOJI_ICONS[e]; return Icon ? <Icon className="inline-block h-[1.15em] w-[1.15em] align-[-0.2em]" strokeWidth={2.25} aria-hidden="true" /> : <>{e}</>; };
import ScrollButtons from './ScrollButtons';
import IOSPushEnablePrompt from './IOSPushEnablePrompt';

import { findTechnicianByIdentity, getTechnicianDisplayName, getTechnicianPhotoUrl, getTechnicianSpecialty, getDeviceSpecialty, parseTechnicianProfileNotification } from '../utils/technicianProfile';
import { clearAuthSession, readAuthSession } from '../utils/authSession';
import { getOneSignalExternalId, syncOneSignalIdentity } from '../utils/oneSignalIdentity';
import { ORDER_WORKFLOW_ACTIONS, ORDER_WORKFLOW_STAGES, getOrderWorkflowStageMeta, normalizeOrderWorkflowStage } from '../utils/orderWorkflow';
import { DEVICE_TYPES, BRAND_OPTIONS } from '../constants/catalog';

// ==================== الإعدادات الأساسية ====================
const supabaseUrl = 'https://hjrnfsdvrrwgyppqhwml.supabase.co';

const REPORT_TIME_OFFSET_MS = 8 * 60 * 60 * 1000;
const ORDER_ARCHIVE_AFTER_DAYS = 15;
const OPERATION_STAGES = ORDER_WORKFLOW_STAGES;
const getOperationStageLabel = (value: any) => value ? getOrderWorkflowStageMeta(value).label : 'غير محدد';
const playNavigationClick = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(520, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(760, context.currentTime + 0.045);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.07);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.075);
    window.setTimeout(() => void context.close(), 120);
  } catch {
    // بعض المتصفحات تمنع Web Audio؛ الحركة البصرية تعمل بدون صوت.
  }
};
const getCashClosingDate = (notification: any) => {
  if (notification?.action !== 'إغلاق يومي للخزنة') return null;
  try {
    const parsed = JSON.parse(String(notification.details || '{}'));
    return parsed?.close_date ? String(parsed.close_date) : null;
  } catch {
    const match = String(notification?.details || '').match(/(?:\"|\\\")close_date(?:\"|\\\")\s*:\s*(?:\"|\\\")([^\"\\]+)(?:\"|\\\")/);
    return match?.[1] || null;
  }
};
const getReportingDate = (timestamp: any) => {
  if (!timestamp) return null;
  const date = new Date(String(timestamp));
  if (Number.isNaN(date.getTime())) return null;
  return new Date(date.getTime() + REPORT_TIME_OFFSET_MS);
};
const normalizeCustomerPhone = (phone: any) => {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.startsWith('20') ? `0${digits.slice(2)}` : digits;
};
const getAdditionalCustomerPhones = (adminNotes: any): string[] => {
  const match = String(adminNotes || '').match(/\[أرقام إضافية للعميل:\s*([^\]]+)\]/);
  return match?.[1]?.split('|').map((phone) => phone.trim()).filter(Boolean) || [];
};

type FollowUpData = {
  stage: string;
  nextAction: string;
  followUpDate: string;
  blocker: string;
  owner: string;
};
const EMPTY_FOLLOW_UP: FollowUpData = { stage: 'new', nextAction: '', followUpDate: '', blocker: '', owner: '' };
const FOLLOW_UP_MARKER = 'بيانات المتابعة:';
// حماية تكرار أرباح الأوردر: القيد الحقيقي في قاعدة البيانات (trigger على cash_ledger)
// بيرفض أي قيد أرباح تاني لنفس الأوردر، والرسالة دي بقت تظهر للمستخدم زي ما هي.
const DUPLICATE_ORDER_PROFIT_MESSAGE = 'أرباح الأوردر ده مسجلة بالفعل';
const isDuplicateOrderProfitError = (err: unknown) => String((err as any)?.message || err || '').includes(DUPLICATE_ORDER_PROFIT_MESSAGE);

const getFollowUpData = (adminNotes: any): FollowUpData => {
  const text = String(adminNotes || '');
  const match = text.match(/\[بيانات المتابعة:\s*(\{.*?\})\]/);
  if (!match) return { ...EMPTY_FOLLOW_UP, stage: '' };
  try {
    const parsed = JSON.parse(match[1]);
    return {
      stage: parsed?.stage ? normalizeOrderWorkflowStage(parsed.stage) : '',
      nextAction: String(parsed?.nextAction || ''),
      followUpDate: String(parsed?.followUpDate || ''),
      blocker: String(parsed?.blocker || ''),
      owner: String(parsed?.owner || '')
    };
  } catch {
    return { ...EMPTY_FOLLOW_UP };
  }
};
const removeFollowUpMarker = (adminNotes: any) => String(adminNotes || '')
  .replace(/\n?\[بيانات المتابعة:\s*\{.*?\}\]/g, '')
  .trim();
const buildFollowUpMarker = (data: FollowUpData) => {
  const cleaned = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, String(value || '').trim()]));
  const hasData = Object.values(cleaned).some(Boolean);
  return hasData ? `\n[${FOLLOW_UP_MARKER} ${JSON.stringify(cleaned)}]` : '';
};
const getRelativeEgyptDate = (offsetDays = 0) => {
  const [year, month, day] = getEgyptTodayString().split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + offsetDays));
  return date.toISOString().slice(0, 10);
};
const normalizeLedgerDate = (value: any) => {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const slashMatch = raw.match(/^(\d{1,2})[\\/.-](\d{1,2})[\\/.-](\d{4})$/);
  if (slashMatch) {
    const [, day, month, year] = slashMatch;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? raw : parsed.toISOString().slice(0, 10);
};
const getDistributablePartners = (rows: any[]) => rows
  .filter((partner) => {
    const activeValue = String(partner?.is_active ?? '').trim().toLowerCase();
    const isExplicitlyInactive = partner?.is_active === false || activeValue === 'false' || activeValue === '0' || activeValue === 'غير نشط';
    return !isExplicitlyInactive && Number(partner?.share_percentage) > 0;
  })
  .map((partner) => ({ ...partner, share_percentage: Number(partner.share_percentage) }));
const descriptionReferencesLedgerDate = (description: any, targetDate: string) => {
  const text = String(description || '');
  if (text.includes(targetDate)) return true;
  const dateTokens = text.match(/\d{1,4}[\\/.-]\d{1,2}[\\/.-]\d{1,4}/g) || [];
  return dateTokens.some((token) => normalizeLedgerDate(token) === targetDate);
};

// ==================== إدارة المستخدمين والصلاحيات (النسخة المتكاملة) ====================
function AdminPermissions({ users, onEdit, onDelete, onToggle, canEdit, onSync }: { users: any[], onEdit: (u: any) => void, onDelete: (id: number, name: string) => void, onToggle: (u: any) => void, canEdit: boolean, onSync: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/50 border border-slate-800 p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <ShieldCheck className="text-orange-500" /> إدارة صلاحيات النظام
          </h2>
          <p className="text-xs text-slate-500 mt-1">إدارة حسابات الموظفين، المديرين، ومدخلي البيانات.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          {canEdit && (
            <>
              <button
                onClick={onSync}
                className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-[10px] font-black flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95"
              >
                <RefreshCw size={14} /> مزامنة الفنيين
              </button>
              <button
                onClick={() => onEdit(null)}
                className="flex-1 md:flex-none bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl text-[10px] font-black flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95"
              >
                <UserPlus size={14} /> إضافة مستخدم
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map(user => (
          <div key={user.id} className={`bg-slate-900 rounded-[1.5rem] border-2 ${user.is_active ? 'border-slate-800' : 'border-red-900/30 opacity-60'} p-5 transition-all hover:border-orange-500/30`}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-white ${
                  user.role === 'admin' ? 'bg-orange-600' : user.role === 'manager' ? 'bg-blue-600' : 'bg-slate-700'
                }`}>
                  {user.name?.substring(0, 1)}
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">{user.name}</h3>
                </div>
              </div>
              <div className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                user.role === 'admin' ? 'bg-orange-500/20 text-orange-400' :
                user.role === 'manager' ? 'bg-blue-500/20 text-blue-400' :
                user.role === 'data-entry' ? 'bg-emerald-500/20 text-emerald-400' :
                user.role === 'tech' ? 'bg-indigo-500/20 text-indigo-400' :
                'bg-slate-800 text-slate-400'
              }`}>
                {user.role === 'admin' ? 'مدير عام' : user.role === 'manager' ? 'مدير فرع' : user.role === 'data-entry' ? 'مدخل بيانات' : user.role === 'tech' ? 'فني' : 'مشاهد'}
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-500">كلمة المرور:</span>
                <span className="text-slate-300 font-mono">{user.password || '••••••'}</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-500">الحالة:</span>
                <span className={user.is_active ? 'text-emerald-400' : 'text-red-400'}>
                  {user.is_active ? '● نشط' : '○ معطل'}
                </span>
              </div>
            </div>

            {canEdit && (
              <div className="flex gap-2 pt-4 border-t border-slate-800">
                <button onClick={() => onEdit(user)} className="flex-1 h-9 bg-slate-800 hover:bg-blue-600 text-blue-400 hover:text-white rounded-xl flex items-center justify-center gap-2 transition-all text-[10px] font-bold">
                  <Edit size={14} /> تعديل
                </button>
                <button onClick={() => onToggle(user)} className={`flex-1 h-9 rounded-xl flex items-center justify-center gap-2 transition-all text-[10px] font-bold ${user.is_active ? 'bg-slate-800 text-amber-400 hover:bg-amber-600 hover:text-white' : 'bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white'}`}>
                  {user.is_active ? 'إيقاف' : 'تفعيل'}
                </button>
                <button onClick={() => onDelete(user.id, user.name)} className="w-9 h-9 bg-slate-800 hover:bg-rose-600 text-rose-400 hover:text-white rounded-xl flex items-center justify-center transition-all">
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function TechnicianPerformance({ orders, technicians }: { orders: any[], technicians: any[] }) {
  const techStats = technicians.map(tech => {
    const techOrders = orders.filter(o => o.technician === tech.name);
    const completed = techOrders.filter(o => o.status === 'completed').length;
    const pending = techOrders.filter(o => o.status === 'pending' || o.status === 'in-progress').length;
    const cancelled = techOrders.filter(o => o.status === 'cancelled').length;
    const totalIncome = techOrders.filter(o => o.status === 'completed').reduce((sum, o) => sum + (o.total_amount || 0), 0);
    const techShare = techOrders.filter(o => o.status === 'completed').reduce((sum, o) => sum + (o.technician_share || 0), 0);

    return {
      name: tech.name,
      total: techOrders.length,
      completed,
      pending,
      cancelled,
      totalIncome,
      techShare,
      successRate: techOrders.length > 0 ? Math.round((completed / techOrders.length) * 100) : 0
    };
  }).sort((a, b) => b.completed - a.completed);

  return (
    <div className="bg-slate-900 rounded-xl p-6 text-white">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
        <Users className="text-orange-500" /> إحصائيات أداء الفنيين
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {techStats.map(stat => (
          <div key={stat.name} className="bg-slate-800 rounded-xl p-4 border border-slate-700 hover:border-orange-500/50 transition-all">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-lg">{stat.name}</h3>
              <span className="bg-orange-600/20 text-orange-400 text-xs px-2 py-1 rounded-full font-bold">
                نجاح: {stat.successRate}%
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="text-center p-2 bg-slate-900/50 rounded-lg">
                <div className="text-blue-400 font-bold">{stat.total}</div>
                <div className="text-[10px] text-slate-500">إجمالي</div>
              </div>
              <div className="text-center p-2 bg-slate-900/50 rounded-lg">
                <div className="text-green-400 font-bold">{stat.completed}</div>
                <div className="text-[10px] text-slate-500">مكتمل</div>
              </div>
              <div className="text-center p-2 bg-slate-900/50 rounded-lg">
                <div className="text-red-400 font-bold">{stat.cancelled}</div>
                <div className="text-[10px] text-slate-500">ملغي</div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">إجمالي التحصيل:</span>
                <span className="text-white font-bold">{stat.totalIncome} ج.م</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">مستحقات الفني:</span>
                <span className="text-orange-400 font-bold">{stat.techShare} ج.م</span>
              </div>
              <div className="w-full bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-green-500 h-full transition-all duration-500"
                  style={{ width: `${stat.successRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const invoiceService = {
  sendInvoiceViaWhatsApp: (data: any) => {
    console.log('محاكاة إرسال الفاتورة:', data);
  }
};

// ==================== دوال الواتساب المحلية ====================
const invoiceHref = (order: any) => `/invoice?id=${encodeURIComponent(String(order?.id))}`; // staff open: full row incl. id (needed by manager save)
const ADMIN_PHONE = '201558625259';
const formatPhoneForWhatsApp = (phone: string) => {
  if (!phone) return '';
  let cleaned = phone.toString().replace(/[^\d]/g, '');
  if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
  if (cleaned.length === 10) cleaned = '20' + cleaned;
  return cleaned;
};
const openWhatsApp = (phone: string, message: string) => {
  const cleanedPhone = formatPhoneForWhatsApp(phone);
  if (!cleanedPhone) return;
  const waUrl = `https://wa.me/${cleanedPhone}?text=${encodeURIComponent(message)}`;

  // لا نستبدل صفحة التطبيق برابط واتساب؛ افتحه في نافذة/تبويب مستقل حتى تبقى جلسة المدير ثابتة.
  const popup = window.open(waUrl, '_blank', 'noopener,noreferrer');
  if (!popup) {
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
};

// واتساب مخصص للعميل فقط. تم إيقاف رسائل واتساب الداخلية للإدارة والفنيين.
const notifyAdmin = (_message: string) => undefined;
const notifyTechnician = (_techPhone: string, _techName: string, _message: string) => undefined;

const sendWhatsApp = (phoneNumber: string, message: string) => {
  openWhatsApp(phoneNumber, message);
};

// ==================== دالة جلب محسّنة ====================
const fetchAPI = async (endpoint: string, options?: RequestInit) => {
  try {
    const url = `${supabaseUrl}/rest/v1/${endpoint}`;
    const res = await fetch(url, {
      cache: 'no-store',
      ...options,
      headers: {
        ...(await authedHeaders()),
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        ...(options?.headers || {})
      }
    });
    if (!res.ok) {
      console.error(`fetchAPI HTTP ${res.status}:`, await res.text());
      return null;
    }
    if (res.status === 204 || options?.method === 'DELETE') return [];
    const text = await res.text();
    if (!text) return [];
    return JSON.parse(text);
  } catch (e) {
    console.error("fetchAPI error:", e);
    return null;
  }
};
const calculateCashLedgerBalance = (entries: any[]) => entries.reduce((total: number, entry: any) => {
  const amount = Number(entry.amount) || 0;
  if (entry.type === 'income') return total + amount;
  if (entry.type === 'expense' || entry.type === 'profit_distribution') return total - amount;
  return total;
}, 0);

// يضاف للدخل اليدوي الجديد فقط؛ القيود القديمة لا تحمل العلامة حتى لا تدخل التوزيعات بأثر رجعي.
const DISTRIBUTABLE_MANUAL_INCOME_MARKER = '[دخل يدوي قابل للتوزيع]';

// أنواع المصروفات الثابتة — نفس القيم المفروضة بقيد على عمود cash_ledger.category.
const EXPENSE_CATEGORIES = ['إعلانات', 'إيجار', 'مرتبات', 'مواصلات', 'قطع غيار', 'جمعية', 'مستلزمات', 'أخرى'];
const CUMULATIVE_DISTRIBUTION_MARKER = 'توزيع تراكمي';

const fetchAllCashLedgerEntries = async () => {
  const pageSize = 1000;
  const allEntries: any[] = [];
  for (let offset = 0; offset < 100000; offset += pageSize) {
    const page = await fetchAPI(`cash_ledger?select=*&order=date.desc,created_at.desc&limit=${pageSize}&offset=${offset}`);
    if (!Array.isArray(page)) return allEntries;
    allEntries.push(...page);
    if (page.length < pageSize) break;
  }
  return allEntries;
};

const fetchAPIWithRetry = async (endpoint: string, attempts = 3) => {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const result = await fetchAPI(endpoint);
    if (result !== null) return result;
    if (attempt < attempts) await new Promise(resolve => window.setTimeout(resolve, 500 * attempt));
  }
  return null;
};
// قراءة الأوردرات كلها بصفحات: REST بيرجع 1000 صف كحد أقصى للطلب الواحد،
// والبرنامج كان بيقرا أول 1000 بس فباقي الأوردرات كانت بتغيب عن كل الأرقام.
const fetchAllOrdersPaged = async (select: string) => {
  const pageSize = 1000;
  const maxPages = 40;
  const collected: any[] = [];
  const seen = new Set<string>();
  for (let page = 0; page < maxPages; page += 1) {
    const start = page * pageSize;
    let rows = await fetchAPI(`orders?select=${select}&order=created_at.desc,id.desc`, {
      headers: { 'Range-Unit': 'items', Range: `${start}-${start + pageSize - 1}` },
    });
    if (rows === null) rows = await fetchAPI(`orders?select=${select}&order=created_at.desc,id.desc`, {
      headers: { 'Range-Unit': 'items', Range: `${start}-${start + pageSize - 1}` },
    });
    if (!Array.isArray(rows)) return collected.length ? collected : null;
    rows.forEach((row: any) => {
      const key = String(row?.id ?? row?.order_number ?? '');
      if (key && seen.has(key)) return;
      if (key) seen.add(key);
      collected.push(row);
    });
    if (rows.length < pageSize) break;
  }
  return collected;
};
const addNotification = async (action: string, details: string, userName = 'المدير') => {
  try {
    await fetch('https://hjrnfsdvrrwgyppqhwml.supabase.co/rest/v1/notifications', {
      method: 'POST',
      headers: { ...(await authedHeaders()) },
      body: JSON.stringify({ action, details, user_name: userName, created_at: new Date().toISOString() })
    });
  } catch (err) { console.error(err); }
};
const addAuditLog = async (operation: string, entity: string, entityId: string | number, before: any, after: any, userName = 'المدير') => {
  const details = JSON.stringify({ audit: true, entity, entity_id: entityId, operation, before, after, changed_at: new Date().toISOString() });
  await addNotification(`تدقيق: ${operation}`, details, userName);
};

const sendSmartAlertOnce = async (key: string, action: string, details: string, push: { title: string; message: string; data?: Record<string, any> }) => {
  if (typeof window === 'undefined' || localStorage.getItem(key)) return false;
  localStorage.setItem(key, new Date().toISOString());
  await addNotification(action, details);
  void sendExternalPush({ event: 'system_alert', title: push.title, message: push.message, targetRoles: ['admin', 'manager'], data: push.data });
  return true;
};

// ==================== المكون الرئيسي ====================
export default function ProtectedOrders() {
  const { enabled: wakeLockEnabled, isLocked: wakeLockActive, supported: wakeLockSupported, toggle: toggleWakeLock } = useScreenWakeLock();
  const [orders, setOrders] = useState<any[]>([]);
  const [clockNow, setClockNow] = useState(() => Date.now());
  const [archivedOrders, setArchivedOrders] = useState<any[]>([]);
  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const [repeatCustomerSearch, setRepeatCustomerSearch] = useState('');
  const previousCustomerPhones = useMemo(() => {
    const counts = new Map<string, number>();
    [...orders, ...archivedOrders].forEach((order) => {
      const phone = normalizeCustomerPhone(order.phone);
      if (phone.length >= 10) counts.set(phone, (counts.get(phone) || 0) + 1);
    });
    return new Set(Array.from(counts.entries()).filter(([, count]) => count > 1).map(([phone]) => phone));
  }, [archivedOrders, orders]);
  const customerOrderCounts = useMemo(() => {
    const counts = new Map<string, number>();
    [...orders, ...archivedOrders].forEach((order) => {
      const phone = normalizeCustomerPhone(order.phone);
      if (phone.length >= 10) counts.set(phone, (counts.get(phone) || 0) + 1);
    });
    return counts;
  }, [archivedOrders, orders]);
  const repeatCustomers = useMemo(() => {
    const groups = new Map<string, { phone: string; name: string; orders: any[] }>();
    [...orders, ...archivedOrders].forEach((order) => {
      const phone = normalizeCustomerPhone(order.phone);
      if (phone.length < 10) return;
      const current: { phone: string; name: string; orders: any[] } = groups.get(phone) || { phone, name: order.customer_name || 'عميل بدون اسم', orders: [] };
      current.orders.push(order);
      if ((!current.name || current.name === 'عميل بدون اسم') && order.customer_name) current.name = order.customer_name;
      groups.set(phone, current);
    });
    return Array.from(groups.values())
      .filter((customer) => customer.orders.length > 1)
      .map((customer) => ({
        ...customer,
        orders: [...customer.orders].sort((a, b) => (parseOrderDate(b.created_at || b.date)?.getTime() || 0) - (parseOrderDate(a.created_at || a.date)?.getTime() || 0)),
      }))
      .sort((a, b) => b.orders.length - a.orders.length);
  }, [archivedOrders, orders]);
  const filteredRepeatCustomers = repeatCustomers.filter((customer) => {
    const query = repeatCustomerSearch.trim().toLowerCase();
    return !query || customer.name.toLowerCase().includes(query) || customer.phone.includes(query);
  });
  const getPhotoUrl = (note: string, type: 'OLD' | 'NEW') => {
    if (!note) return null;
    const regex = new RegExp(`\\[${type}_PARTS:(.*?)\\]`);
    const match = note.match(regex);
    return match ? match[1] : null;
  };

  const [technicians, setTechnicians] = useState<any[]>([]);
  const [technicianProfiles, setTechnicianProfiles] = useState<Record<string, any>>({});
  const [notifications, setNotifications] = useState<any[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<Set<number>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem('mg_read_notification_ids') || '[]')); } catch { return new Set(); }
  });
  const [partners, setPartners] = useState<any[]>([]);
  const [cashLedger, setCashLedger] = useState<any[]>([]);
  // لحظة التحصيل الفعلية لكل أوردر، مقروءة من قيد الخزنة المرتبط به (وليس من تاريخ تسجيل الأوردر).
  const [settlementDates, setSettlementDates] = useState<Record<string, string>>({});
  const [cashBalance, setCashBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [showAllPriority, setShowAllPriority] = useState(false);
  const [showReviewQueue, setShowReviewQueue] = useState(false);
  const [confirmingTransferId, setConfirmingTransferId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'archived' | 'technicians' | 'reports' | 'repeatCustomers' | 'invoicesReview' | 'cash' | 'partners' | 'notifications' | 'permissions' | 'performance' | 'analytics' | 'feedback' | 'systemHealth' | 'contracts' | 'inquiries' | 'ads' | 'pnl'>('orders');
  const [managerWarrantyReason, setManagerWarrantyReason] = useState('');
  const [showMoreNav, setShowMoreNav] = useState(false);
  // أسماء العميل والفني لكل تقييم (للمدير فقط، بدون أرقام هواتف)
  const [feedbackOrders, setFeedbackOrders] = useState<Record<string, { customer_name?: string; technician?: string }>>({});
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const DEVICE_ICONS: Record<string, string> = {
    'غسالة': '🧺',
    'ثلاجة': '❄️',
    'بوتاجاز': '🔥',
    'سخان': '♨️',
    'تكييف': '🌬️',
    'شاشة': '📺',
    'ميكروويف': '⏲️',
    'مكنسة': '🧹',
    'أخرى': '⚙️'
  };

  const [showTechModal, setShowTechModal] = useState(false);
  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [showManualPushModal, setShowManualPushModal] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [manualPushTarget, setManualPushTarget] = useState('all');
  const [manualPushTitle, setManualPushTitle] = useState('رسالة من الإدارة');
  const [manualPushMessage, setManualPushMessage] = useState('');
  const [manualPushSending, setManualPushSending] = useState(false);
  const [showCashModal, setShowCashModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [editingTech, setEditingTech] = useState<any>(null);
  const [editingPartner, setEditingPartner] = useState<any>(null);
  const [editingCash, setEditingCash] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [bookingFailures24h, setBookingFailures24h] = useState(0);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUserAccount, setEditingUserAccount] = useState<any>(null);
  const [userForm, setUserForm] = useState({ name: '', username: '', password: '', role: 'viewer', is_active: true });
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [trackingShareOrderId, setTrackingShareOrderId] = useState<number | null>(null);
  const [expandedOrderIds, setExpandedOrderIds] = useState<Set<number>>(new Set());
  const [focusedPriorityOrderId, setFocusedPriorityOrderId] = useState<string | null>(null);
  const [pendingPriorityOrderId, setPendingPriorityOrderId] = useState<string | null>(null);
  const [showWorkAnalysis, setShowWorkAnalysis] = useState(false);
  const [showTechnicianDistribution, setShowTechnicianDistribution] = useState(false);
  const [showQuickAnalysis, setShowQuickAnalysis] = useState(false);
  const [showStageSummary, setShowStageSummary] = useState(false);
  const [showDaySummary, setShowDaySummary] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('mg_manager_day_summary');
      if (stored === 'open') return true;
      if (stored === 'closed') return false;
    } catch {}
    return typeof window !== 'undefined' ? window.innerWidth >= 768 : true;
  });
  // يُحفظ التفضيل فقط عندما يبدّله المستخدم بنفسه، لا عند التحميل الأول
  const toggleDaySummary = () => setShowDaySummary(value => {
    const next = !value;
    try { localStorage.setItem('mg_manager_day_summary', next ? 'open' : 'closed'); } catch {}
    return next;
  });
  const [showCommandCenter, setShowCommandCenter] = useState(false);
  const [filterTechStatus, setFilterTechStatus] = useState<'all' | 'active' | 'inactive'>('active');
  const [pnlLedger, setPnlLedger] = useState<any[] | null>(null);
  const [pnlFrom, setPnlFrom] = useState('');
  const [pnlTo, setPnlTo] = useState('');
  const [pnlHiddenCats, setPnlHiddenCats] = useState<string[]>([]);
  const [pnlShowOldPartners, setPnlShowOldPartners] = useState(false);
  const [pnlTech, setPnlTech] = useState('');
  const [pnlCompare, setPnlCompare] = useState(false);
  const [pnlFromB, setPnlFromB] = useState('');
  const [pnlToB, setPnlToB] = useState('');
  const [cashFilterDate, setCashFilterDate] = useState(() => getEgyptTodayString());
  const [cashForm, setCashForm] = useState({ type: 'expense', amount: 0, description: '', date: new Date().toISOString().split('T')[0], category: '' });
  const [partnerForm, setPartnerForm] = useState({ name: '', share_percentage: 0, phone: '', is_active: true });
  const [searchTerm, setSearchTerm] = useState('');
  // إبقاء الكتابة فورية وتأجيل الفلترة الثقيلة حتى لا يتجمد الكيبورد مع كل حرف.
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [archiveSearchTerm, setArchiveSearchTerm] = useState('');
  const [archiveDateFilter, setArchiveDateFilter] = useState('');
  const [filterStatus, setFilterStatus] = useState('live');
  const [filterOperationStage, setFilterOperationStage] = useState('');
  const [filterTechnician, setFilterTechnician] = useState('');
  const [filterDeviceType, setFilterDeviceType] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterDelay, setFilterDelay] = useState<'all' | 'delayed'>('all');
  const [quickFilter, setQuickFilter] = useState<'' | 'due' | 'transfer'>('');
  const [filterWarranty, setFilterWarranty] = useState<'all' | 'active' | 'expired' | 'expiring'>('all');
  const [showCompletedOrders, setShowCompletedOrders] = useState(false);
  const [visibleOrdersCount, setVisibleOrdersCount] = useState(15);
  const [visibleCompletedCount, setVisibleCompletedCount] = useState(15);
  const [visibleArchivedCount, setVisibleArchivedCount] = useState(15);
  const [visibleNotificationsCount, setVisibleNotificationsCount] = useState(20);
  const [notificationCategory, setNotificationCategory] = useState<'all' | 'urgent' | 'orders' | 'money' | 'system'>('all');
  const [notificationSearch, setNotificationSearch] = useState('');
  const [notifView, setNotifView] = useState<'action' | 'log'>(() => {
    try { return localStorage.getItem('mg_notif_view') === 'log' ? 'log' : 'action'; } catch { return 'action'; }
  });
  useEffect(() => {
    try { localStorage.setItem('mg_notif_view', notifView); } catch {}
  }, [notifView]);
  const [invoiceSearchTerm, setInvoiceSearchTerm] = useState('');
  const [invoiceDateFilter, setInvoiceDateFilter] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [pinnedOrderIds, setPinnedOrderIds] = useState<Set<number>>(new Set());
  const [deletedOrders, setDeletedOrders] = useState<any[]>([]);
  const [customDevice, setCustomDevice] = useState('');
  const [customBrand, setCustomBrand] = useState('');
  const [isOtherDevice, setIsOtherDevice] = useState(false);
  const [isOtherBrand, setIsOtherBrand] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: '', phone: '', device_type: '', address: '', brand: '', problem_description: '', technician: '',
    status: 'pending', total_amount: 0, parts_cost: 0, transport_cost: 0, net_amount: 0, company_share: 0, technician_share: 0, is_paid: false,
    invoice_approved: false, warranty_period: '6 أشهر', invoice_date: new Date().toISOString().split('T')[0], parts_used: '',
    date: new Date().toLocaleDateString("ar-EG"), source: 'غير معروف', contact_released: false
  });
  const [previousCustomer, setPreviousCustomer] = useState<any>(null);
  const [customerLookupLoading, setCustomerLookupLoading] = useState(false);
  const [additionalPhones, setAdditionalPhones] = useState<string[]>([]);
  const [followUpForm, setFollowUpForm] = useState<FollowUpData>({ ...EMPTY_FOLLOW_UP });

  useEffect(() => {
    if (editingOrder) {
      setPreviousCustomer(null);
      setCustomerLookupLoading(false);
      return;
    }
    const phone = String(formData.phone || '').trim();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setPreviousCustomer(null);
      setCustomerLookupLoading(false);
      return;
    }
    const variants = Array.from(new Set([phone, digits, digits.startsWith('0') ? `+20${digits.slice(1)}` : '', digits.startsWith('0') ? `20${digits.slice(1)}` : '', digits.startsWith('20') ? `0${digits.slice(2)}` : ''].filter(Boolean)));
    let cancelled = false;
    setCustomerLookupLoading(true);
    Promise.all(variants.map((variant) => supabase.from('orders').select('customer_name,address,phone').eq('phone', variant).order('created_at', { ascending: false }).limit(1)))
      .then((responses) => {
        if (cancelled) return;
        setPreviousCustomer(responses.map((response) => response.data?.[0]).find(Boolean) || null);
      })
      .catch(() => { if (!cancelled) setPreviousCustomer(null); })
      .finally(() => { if (!cancelled) setCustomerLookupLoading(false); });
    return () => { cancelled = true; };
  }, [editingOrder, formData.phone]);
  const [techForm, setTechForm] = useState({
    name: '', phone: '', specialization: '', is_active: true,
    username: '', password: '', profit_percentage: 50
  });
  const [stats, setStats] = useState({ pending: 0, inProgress: 0, completed: 0, cancelled: 0, totalIncome: 0 });
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [onlineUsers, setOnlineUsers] = useState<any[]>([]);
  const orderModalScrollRef = useRef<HTMLDivElement | null>(null);
  const previousUrgentTaskSignatureRef = useRef<string | null>(null);
  const lastUrgentTaskAlertRef = useRef<{ signature: string; at: number } | null>(null);

  useEffect(() => {
    if (!showOrderModal) return;
    // v3.8.9: منع إعادة التصفير للخطوة 1 إذا كان الأوردر موجوداً بالفعل (حالة التعديل أو التعيين السريع)
    if (!editingOrder) {
      setAdditionalPhones([]);
      setFollowUpForm({ ...EMPTY_FOLLOW_UP });
      setFormStep(1);
      setFormData({
        customer_name: '',
        phone: '',
        address: '',
        device_type: '',
        brand: '',
        problem_description: '',
        technician: '',
        total_amount: 0,
        parts_cost: 0,
        transport_cost: 0,
        net_amount: 0,
        technician_share: 0,
        company_share: 0,
        status: 'pending',
        is_paid: false,
        invoice_approved: false,
        warranty_period: '6 أشهر',
        invoice_date: new Date().toISOString().split('T')[0],
        parts_used: '',
        date: new Date().toLocaleDateString('ar-EG')
      });
      setIsOtherDevice(false);
      setIsOtherBrand(false);
      setCustomDevice('');
      setCustomBrand('');
    } else {
      setAdditionalPhones(getAdditionalCustomerPhones(editingOrder.admin_notes));
      setFollowUpForm(getFollowUpData(editingOrder.admin_notes));
    }
    requestAnimationFrame(() => orderModalScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' }));
  }, [showOrderModal, editingOrder]);


  const [userRole, setUserRole] = useState<string>('');
  const [staffNightMode, setStaffNightMode] = useState(() => localStorage.getItem('mg_staff_theme') === 'night');
  useEffect(() => {
    localStorage.setItem('mg_staff_theme', staffNightMode ? 'night' : 'day');
    document.documentElement.classList.toggle('staff-night-theme', staffNightMode);
  }, [staffNightMode]);
  const [isUrgentAlert, setIsUrgentAlert] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const notificationAudioRef = useRef<HTMLAudioElement | null>(null);
  const alertInterval = useRef<any>(null);
  const lastCheckedOrderId = useRef<number | null>(null);
  const lastCheckedOrderCreatedAtRef = useRef<number | null>(null);
  const lastGoodOrdersRef = useRef<any[] | null>(null);
  const lastGoodNotificationsRef = useRef<any[] | null>(null);
  const latestFetchRequestRef = useRef(0);
  const alertBaselineReadyRef = useRef(false);
  const delayedAlertIdsRef = useRef<Set<number>>(new Set());
  const escalationAlertIdsRef = useRef<Set<number>>(new Set());
  const cashProfitLocksRef = useRef<Set<number>>(new Set());
  const cashClosingLocksRef = useRef<Set<string>>(new Set());
  const profitDistributionLockRef = useRef(false);
  const expiringWarrantyIdsRef = useRef<Set<number>>(new Set());
  const highExpenseAlertIdsRef = useRef<Set<number>>(new Set());

  const [showSettleModal, setShowSettleModal] = useState(false);
  const [closeTechPicker, setCloseTechPicker] = useState<{ id: number; newStatus: string; extraData: any } | null>(null);
  const [closeTechChoice, setCloseTechChoice] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedOrderForReturn, setSelectedOrderForReturn] = useState<any>(null);
  const [returnReason, setReturnReason] = useState("");
  const [settleForm, setSettleForm] = useState({
    total_amount: 0,
    parts_cost: 0,
    transport_cost: 0,
    net_amount: 0,
    technician_share: 0,
    company_share: 0
  });

  const [selectedProfitDate, setSelectedProfitDate] = useState(() => getRelativeEgyptDate(-1));
  const [reportDate, setReportDate] = useState(() => getRelativeEgyptDate(-1));

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [monthlyYear, setMonthlyYear] = useState(new Date().getFullYear());
  const [monthlyMonth, setMonthlyMonth] = useState(new Date().getMonth() + 1);
  const [monthlyPeriod, setMonthlyPeriod] = useState<'all' | 'start' | 'middle' | 'end'>('all');

  const peakTimes = useMemo(() => {
    const dayNames: Record<string, string> = { Sun: 'الأحد', Mon: 'الاثنين', Tue: 'الثلاثاء', Wed: 'الأربعاء', Thu: 'الخميس', Fri: 'الجمعة', Sat: 'السبت' };
    const dayCounts: Record<string, number> = { الأحد: 0, الاثنين: 0, الثلاثاء: 0, الأربعاء: 0, الخميس: 0, الجمعة: 0, السبت: 0 };
    const hourCounts: Record<number, number> = {};
    const allOrders = [...orders, ...archivedOrders];
        allOrders.forEach((order) => {
      const localDate = getReportingDate(order.created_at || order.createdAt);
      if (!localDate) return;
      const dayNameEn = localDate.toLocaleDateString('en-US', { weekday: 'short' });
      const hour = localDate.getHours();
      if (dayNameEn && dayNames[dayNameEn]) dayCounts[dayNames[dayNameEn]] += 1;
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    const days = Object.entries(dayCounts).map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
    const hours = Object.entries(hourCounts).map(([hour, count]) => ({ hour: Number(hour), count })).sort((a, b) => b.count - a.count);
    return { days, hours, totalWithTime: hours.reduce((sum, item) => sum + item.count, 0) };
  }, [archivedOrders, orders]);

  const monthlyStats = useMemo(() => {
    const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const allOrders = [...orders, ...archivedOrders];
    const daysInMonth = new Date(monthlyYear, monthlyMonth, 0).getDate();
    const periodStart = monthlyPeriod === 'start' ? 1 : monthlyPeriod === 'middle' ? 11 : monthlyPeriod === 'end' ? 21 : 1;
    const periodEnd = monthlyPeriod === 'start' ? 10 : monthlyPeriod === 'middle' ? 20 : monthlyPeriod === 'end' ? daysInMonth : daysInMonth;
    const ordersInSelectedPeriod = allOrders.filter((order) => {
      const date = getReportingDate(order.created_at || order.createdAt);
      return date && date.getFullYear() === monthlyYear && date.getMonth() + 1 === monthlyMonth && date.getDate() >= periodStart && date.getDate() <= periodEnd;
    });
    const monthCounts = monthNames.map((label, index) => ({
      label,
      month: index + 1,
      count: allOrders.filter((order) => {
        const date = getReportingDate(order.created_at || order.createdAt);
        return date && date.getFullYear() === monthlyYear && date.getMonth() === index;
      }).length
    }));
    const dayCounts: Record<number, number> = {};
    ordersInSelectedPeriod.forEach((order) => {
      const date = getReportingDate(order.created_at || order.createdAt);
      if (date) dayCounts[date.getDate()] = (dayCounts[date.getDate()] || 0) + 1;
    });
    const busiestDay = Object.entries(dayCounts).sort((a, b) => Number(b[1]) - Number(a[1]))[0];
    return {
      monthName: monthNames[monthlyMonth - 1],
      periodStart,
      periodEnd,
      orders: ordersInSelectedPeriod,
      total: ordersInSelectedPeriod.length,
      completed: ordersInSelectedPeriod.filter((order) => order.status === 'completed').length,
      pending: ordersInSelectedPeriod.filter((order) => ['pending', 'in-progress'].includes(order.status)).length,
      cancelled: ordersInSelectedPeriod.filter((order) => order.status === 'cancelled').length,
      busiestDay: busiestDay ? Number(busiestDay[0]) : null,
      monthCounts,
      busiestMonth: [...monthCounts].sort((a, b) => b.count - a.count)[0]
    };
  }, [archivedOrders, monthlyMonth, monthlyPeriod, monthlyYear, orders]);

  const [reportType, setReportType] = useState<'cash' | 'pending_orders' | 'cancelled_orders' | 'tech_performance' | 'profits' | 'expenses' | 'comparison' | 'company_profit'>('cash');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [reportData, setReportData] = useState<any[]>([]);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportColumns, setReportColumns] = useState<string[]>([]);
  const [filterTechnicianReport, setFilterTechnicianReport] = useState<string>('');
  const [reportRangeInitialized, setReportRangeInitialized] = useState(false);

  useEffect(() => {
    if (reportRangeInitialized || (!orders.length && !archivedOrders.length)) return;
    const dates = [...orders, ...archivedOrders]
      .map((order) => getReportingDate(order.created_at || order.createdAt || order.date)?.getTime())
      .filter((value): value is number => Number.isFinite(value))
      .sort((a, b) => a - b);
    if (!dates.length) return;
    setStartDate(new Date(dates[0]).toISOString().split('T')[0]);
    setEndDate(new Date().toISOString().split('T')[0]);
    setReportRangeInitialized(true);
  }, [orders, archivedOrders, reportRangeInitialized]);

  const reportSnapshot = useMemo(() => {
    const start = parseOrderDate(startDate);
    const end = parseOrderDate(`${endDate}T23:59:59`);
    const uniqueOrders = Array.from(new Map([...orders, ...archivedOrders].map((order) => [String(order.id || order.order_number), order])).values());
    const rows = uniqueOrders.filter((order) => {
      const date = parseOrderDate(order.created_at || order.createdAt || order.date);
      return Boolean(date && start && end && date >= start && date <= end && (!filterTechnicianReport || order.technician === filterTechnicianReport));
    });
    const completed = rows.filter((order) => order.status === 'completed');
    const sum = (field: string) => completed.reduce((total, order) => total + (Number(order[field]) || 0), 0);
    const income = cashLedger.filter((entry) => entry.type === 'income' && entry.date >= startDate && entry.date <= endDate).reduce((total, entry) => total + (Number(entry.amount) || 0), 0);
    const expenses = cashLedger.filter((entry) => entry.type === 'expense' && entry.date >= startDate && entry.date <= endDate).reduce((total, entry) => total + (Number(entry.amount) || 0), 0);
    const profitDistribution = cashLedger.filter((entry) => entry.type === 'profit_distribution' && entry.date >= startDate && entry.date <= endDate).reduce((total, entry) => total + (Number(entry.amount) || 0), 0);
    const invoiceTotal = sum('total_amount');
    const parts = sum('parts_cost');
    const transport = sum('transport_cost');
    const technicianShare = sum('technician_share');
    const companyShare = completed.reduce((total, order) => total + (Number(order.company_share) || (Number(order.total_amount) || 0) - (Number(order.parts_cost) || 0) - (Number(order.transport_cost) || 0) - (Number(order.technician_share) || 0)), 0);
    return { total: rows.length, completed: completed.length, pending: rows.filter((order) => !['completed', 'cancelled', 'canceled'].includes(order.status)).length, cancelled: rows.filter((order) => ['cancelled', 'canceled'].includes(order.status)).length, invoiceTotal, parts, transport, technicianShare, companyShare, income, expenses, profitDistribution, netCash: income - expenses - profitDistribution };
  }, [orders, archivedOrders, cashLedger, startDate, endDate, filterTechnicianReport]);

  const reportRows = useMemo(() => {
    const start = parseOrderDate(startDate); const end = parseOrderDate(`${endDate}T23:59:59`);
    const uniqueOrders = Array.from(new Map([...orders, ...archivedOrders].map((order) => [String(order.id || order.order_number), order])).values());
    return uniqueOrders.filter((order) => { const date = parseOrderDate(order.created_at || order.createdAt || order.date); return Boolean(date && start && end && date >= start && date <= end && (!filterTechnicianReport || order.technician === filterTechnicianReport)); });
  }, [orders, archivedOrders, startDate, endDate, filterTechnicianReport]);
  const detailedTechnicianReport = useMemo(() => {
    const grouped = new Map<string, any>();
    reportRows.forEach((order) => { const name = String(order.technician || '').trim() || 'بدون فني'; const row = grouped.get(name) || { name, total: 0, completed: 0, pending: 0, cancelled: 0, revenue: 0, share: 0 }; row.total += 1; if (order.status === 'completed') { row.completed += 1; row.revenue += (Number(order.total_amount) || 0) - (Number(order.parts_cost) || 0) - (Number(order.transport_cost) || 0) - (Number(order.technician_share) || 0); row.share += Number(order.technician_share) || 0; } else if (['cancelled', 'canceled'].includes(String(order.status || '').toLowerCase())) row.cancelled += 1; else row.pending += 1; grouped.set(name, row); });
    return Array.from(grouped.values()).map((row) => ({ ...row, success: row.total ? Math.round((row.completed / row.total) * 100) : 0 })).sort((a, b) => b.total - a.total || b.completed - a.completed);
  }, [reportRows]);
  const detailedStageReport = useMemo(() => [...OPERATION_STAGES.map((stage) => ({ ...stage, total: reportRows.filter((order) => getFollowUpData(order.admin_notes).stage === stage.value).length, active: reportRows.filter((order) => getFollowUpData(order.admin_notes).stage === stage.value && !['completed', 'cancelled', 'canceled'].includes(String(order.status || '').toLowerCase())).length })), { value: '__unclassified__', label: 'غير مصنف', total: reportRows.filter((order) => !getFollowUpData(order.admin_notes).stage).length, active: reportRows.filter((order) => !getFollowUpData(order.admin_notes).stage).length }], [reportRows]);
  // أوردرات «بدون ضمان» وأسبابها — بتظهر في تقرير الفترة عشان المدير يراجع الحالات الاستثنائية.
  const noWarrantyReport = useMemo(() => reportRows
    .filter((order: any) => String(order.status || '').toLowerCase() === 'completed' && String(order.warranty_period || '').includes('بدون'))
    .map((order: any) => ({
      order,
      reason: getWarrantyReason(order.admin_notes) || (String(order.parts_used || '').includes('كشف/زيارة') ? 'كشف/زيارة فقط' : ''),
    })), [reportRows]);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    if (type === 'success' || type === 'info') playDing();
    setTimeout(() => setToast(null), 3000);
  };

  const initAudio = () => {
    try {
      const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtor();
      }
      
      const ctx = audioContextRef.current;
      
      // v3.2.7: iOS Audio Unlock Sequence
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Create and play a silent buffer to "warm up" iOS audio
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);

      setAudioEnabled(true);
      sessionStorage.setItem('audio_forced_enabled', 'true');
      
      // Play a confirmation sound
      setTimeout(() => playDing(false), 100);
    } catch (e) { 
      console.error("Audio init error", e);
      // Fallback for extreme cases
      setAudioEnabled(true);
    }
  };

  const playDing = async (isUrgent = false) => {
    try {
      // ملف WAV محلي ثابت لتقليل فشل الصوت بعد تغيّر حالة الصفحة.
      if (!notificationAudioRef.current) notificationAudioRef.current = new Audio('/sounds/notification.wav');
      const audio = notificationAudioRef.current;
      audio.volume = isUrgent ? 1 : 0.75;
      audio.currentTime = 0;
      await audio.play();
      if (isUrgent && 'vibrate' in navigator) navigator.vibrate?.([260, 100, 260, 100, 260]);
      return;
    } catch (mp3Error) {
      console.warn('MP3 playback unavailable, trying Web Audio:', mp3Error);
    }
    try {
      const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtor) return;
      
      // Always ensure we have a context and it's resumed (crucial for iOS)
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtor();
      }
      const ctx = audioContextRef.current;
      
            if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (ctx.state !== 'running') return;
      const tones = isUrgent
        ? [{ frequency: 1040, offset: 0, duration: 0.28 }, { frequency: 1320, offset: 0.22, duration: 0.28 }, { frequency: 1040, offset: 0.44, duration: 0.28 }]
        : [{ frequency: 880, offset: 0, duration: 0.5 }];
      
      const now = ctx.currentTime;
      tones.forEach(({ frequency, offset, duration }) => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        oscillator.frequency.value = frequency;
        oscillator.type = isUrgent ? 'square' : 'sine';
        
        // iOS requires very specific timing for gain nodes
        const start = now + offset;
        const volume = isUrgent ? 0.48 : 0.2;
        
        gainNode.gain.setValueAtTime(0.0001, start);
        gainNode.gain.exponentialRampToValueAtTime(volume, start + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        
        oscillator.start(start);
        oscillator.stop(start + duration + 0.05);
      });
      
      if (isUrgent && 'vibrate' in navigator) {
        navigator.vibrate?.([260, 100, 260, 100, 260]);
      }
    } catch (e) { 
      console.warn('Audio playback error', e); 
    }
  };

  const startUrgentAlert = () => {
    if (alertInterval.current) return;
    setIsUrgentAlert(true);
    void playDing(true);
    alertInterval.current = window.setInterval(() => { void playDing(true); }, 1500);
  };

  const stopUrgentAlert = () => {
    if (alertInterval.current) {
      clearInterval(alertInterval.current);
      alertInterval.current = null;
    }
    navigator.vibrate?.(0);
    setIsUrgentAlert(false);
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    const role = localStorage.getItem('userRole');
    // We let App.tsx handle the redirect to login if session is truly missing.
    // This prevents immediate kick-out during slow storage hydration.
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
      setUserRole(role || 'user');
    }

    // ✅ التحقق إذا كان الصوت قد تم تفعيله مسبقاً في هذه الجلسة
    if (sessionStorage.getItem('audio_forced_enabled') === 'true') {
      setAudioEnabled(true);
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = ctx;
      if (ctx.state === 'suspended') ctx.resume();
    }
  }, []);

  useEffect(() => {
    if (!showOrderModal) return;
    const notes = (editingOrder as any)?.admin_notes || (formData as any)?.admin_notes || '';
    setManagerWarrantyReason(getWarrantyReason(notes));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showOrderModal, (editingOrder as any)?.id]);

  useEffect(() => {
    if (userRole === 'viewer' && viewerBlockedTabs.includes(activeTab)) {
      setActiveTab('orders');
    }
    // ✅ جلب الإشعارات والتقييمات فوراً عند فتح التبويب الخاص بها لضمان المزامنة
    if (activeTab === 'feedback' || activeTab === 'notifications') {
      fetchNotifications();
    }
  }, [userRole, activeTab]);

  // شاشة التقييمات: نجيب اسم العميل والفني من الأوردر المرتبط بالتقييم (بدون أي بيانات اتصال).
  useEffect(() => {
    if (activeTab !== 'feedback') return;
    const numbers = notifications
      .filter((notification: any) => notification.action === 'تقييم عميل')
      .map((notification: any) => (String(notification.details || '').match(/(?:لأوردر|الأوردر)\s*[:#]?\s*([^:|]+)/) || String(notification.details || '').match(/(MG-[A-Za-z0-9-]+)/) || [])[1]?.trim())
      .filter(Boolean) as string[];
    const missing = Array.from(new Set(numbers)).filter(number => !feedbackOrders[number]).slice(0, 50);
    if (!missing.length) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase.from('orders').select('order_number,customer_name,technician').in('order_number', missing);
      if (cancelled || !Array.isArray(data)) return;
      setFeedbackOrders(previous => {
        const next = { ...previous };
        data.forEach((order: any) => { if (order?.order_number) next[String(order.order_number)] = order; });
        return next;
      });
    })();
    return () => { cancelled = true; };
  }, [activeTab, notifications, feedbackOrders]);

  // صفحة الأرباح والخسائر بتحتاج كل قيود الخزنة، مش قيود اليوم المختار بس.
  useEffect(() => {
    if (activeTab !== 'pnl' || pnlLedger !== null) return;
    let cancelled = false;
    void (async () => {
      const entries = await fetchAllCashLedgerEntries();
      if (!cancelled) setPnlLedger(Array.isArray(entries) ? entries : []);
    })();
    return () => { cancelled = true; };
  }, [activeTab, pnlLedger]);

  // كارت الشركاء في صفحة الأرباح والخسائر بيفرّق بين الشريك المسجل والأسماء القديمة.
  useEffect(() => {
    if (activeTab !== 'pnl') return;
    let cancelled = false;
    void (async () => {
      const partnerRows = await fetchAPI('partners?select=*');
      if (!cancelled && Array.isArray(partnerRows)) setPartners(partnerRows);
    })();
    return () => { cancelled = true; };
  }, [activeTab]);

  const canEditDelete = () => {
    const role = userRole?.toLowerCase() || '';
    return role === 'admin' || role === 'manager';
  };
  const isAdmin = userRole?.toLowerCase() === 'admin';
  const canManageTechnicians = isAdmin;
  const canManageCash = isAdmin;
  const canManagePartners = isAdmin;
  const isViewer = userRole?.toLowerCase() === 'viewer';
  const viewerBlockedTabs = ['technicians', 'reports', 'invoicesReview', 'partners', 'performance', 'feedback', 'permissions', 'systemHealth'];

  const saveUserAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userRole !== 'admin') return showToast("ليس لديك صلاحية", "error");

    // 🛡️ حماية من التكرار
    const isDuplicate = !editingUserAccount && users.some(u =>
      u.username.toLowerCase() === userForm.username.toLowerCase() ||
      u.name.toLowerCase() === userForm.name.toLowerCase()
    );
    if (isDuplicate) return showToast("⚠️ هذا المستخدم موجود بالفعل بنفس الاسم أو اسم المستخدم", "error");

    try {
      if (editingUserAccount) {
        // Post-flip: password+username are auth-owned. The table PATCH carries
        // neither; password changes go through the reset RPC per context.
        const { password: userPw, username: _u0, ...userBody } = userForm as any;
        await fetchAPI(`users?id=eq.${editingUserAccount.id}`, { method: 'PATCH', body: JSON.stringify(userBody) });
        if (userPw) {
          const { error: pwErr } = await supabase.rpc('manager_set_staff_password', {
            p_context: 's', p_username: editingUserAccount.username, p_new_password: userPw
          });
          if (pwErr) throw new Error(pwErr.message);
        }

        if (userForm.role === 'tech') {
          const techData = { name: userForm.name, is_active: userForm.is_active };
          const existingTechs = await fetchAPI(`technicians?username=eq.${encodeURIComponent(userForm.username)}`);
          if (existingTechs && existingTechs.length > 0) {
            await fetchAPI(`technicians?id=eq.${existingTechs[0].id}`, { method: 'PATCH', body: JSON.stringify(techData) });
            if (userPw) {
              const { error: tPwErr } = await supabase.rpc('manager_set_staff_password', {
                p_context: 't', p_username: userForm.username, p_new_password: userPw
              });
              if (tPwErr) throw new Error(tPwErr.message);
            }
          } else {
            // No fixed fallback password: use the entered one, else a
            // generated one-time temp shown to the admin once.
            const techPw = userPw || generateTempPassword();
            const { error: tCreateErr } = await supabase.rpc('manager_create_staff', {
              p_username: userForm.username, p_name: userForm.name,
              p_password: techPw, p_role: 'tech', p_is_active: userForm.is_active
            });
            if (tCreateErr) throw new Error(tCreateErr.message);
            if (!userPw) alert(`بيانات دخول الفني المؤقتة (تظهر مرة واحدة فقط):\n\n${userForm.name}: ${userForm.username} / ${techPw}`);
            const created = await fetchAPI(`technicians?username=eq.${encodeURIComponent(userForm.username)}`);
            if (created && created.length > 0) {
              await fetchAPI(`technicians?id=eq.${created[0].id}`, { method: 'PATCH', body: JSON.stringify({ specialization: 'عام', profit_percentage: 50 }) });
            }
          }
        }
        showToast("✅ تم تحديث المستخدم", "success");
      } else {
        // Post-flip: create goes through the provisioning RPC (auth + row,
        // bcrypt on both sides) - a direct table insert would leave the new
        // account unable to log in.
        const { error: createErr } = await supabase.rpc('manager_create_staff', {
          p_username: userForm.username, p_name: userForm.name, p_password: userForm.password,
          p_role: userForm.role, p_is_active: userForm.is_active, p_context: 's'
        });
        if (createErr) throw new Error(createErr.message);

        if (userForm.role === 'tech') {
          const { error: tErr } = await supabase.rpc('manager_create_staff', {
            p_username: userForm.username, p_name: userForm.name, p_password: userForm.password,
            p_role: 'tech', p_is_active: userForm.is_active
          });
          if (tErr) throw new Error(tErr.message);
          const createdTechs = await fetchAPI(`technicians?username=eq.${encodeURIComponent(userForm.username)}`);
          if (createdTechs && createdTechs.length > 0) {
            await fetchAPI(`technicians?id=eq.${createdTechs[0].id}`, { method: 'PATCH', body: JSON.stringify({ specialization: 'عام', profit_percentage: 50 }) });
          }
        }
        showToast("✅ تم إضافة المستخدم بنجاح", "success");
      }
      setShowUserModal(false);
      fetchData();
    } catch (err) { console.error(err); showToast("❌ حدث خطأ أثناء الحفظ", "error"); }
  };

  const deleteUserAccount = async (id: number, name: string) => {
    if (userRole !== 'admin') return showToast("ليس لديك صلاحية", "error");
    if (confirm(`هل أنت متأكد من حذف حساب ${name}؟`)) {
      try {
        await fetchAPI(`users?id=eq.${id}`, { method: 'DELETE' });
        showToast("✅ تم حذف الحساب", "success");
        fetchData();
      } catch (err) { console.error(err); }
    }
  };

  const syncTechnicianLoginStatus = async (account: any, isActive: boolean) => {
    if (account?.role !== 'tech') return true;
    const username = String(account.username || '').trim();
    if (!username) return true;
    const { error } = await supabase.rpc('manager_set_staff_active', {
      p_context: 't', p_username: username, p_active: isActive
    });
    return !error;
  };

  const toggleUserAccountStatus = async (user: any) => {
    if (userRole !== 'admin') return showToast("ليس لديك صلاحية", "error");
    try {
      const nextIsActive = !user.is_active;
      const { error } = await supabase.rpc('manager_set_staff_active', {
        p_context: 's', p_username: user.username, p_active: nextIsActive
      });
      if (error) return showToast("❌ تعذر تحديث حساب الموظف", "error");
      const technicianSynced = await syncTechnicianLoginStatus(user, nextIsActive);
      if (!technicianSynced) return showToast("⚠️ تم تحديث الحساب لكن تعذر مزامنة دخول الفني", "error");
      showToast(nextIsActive ? "✅ تم تفعيل الحساب ودخول الفني" : "⚠️ تم إيقاف الحساب ودخول الفني", "info");
      fetchData();
    } catch (err) { console.error(err); }
  };

  // One-time temporary passwords for RPC-provisioned accounts: CSPRNG only
  // (crypto.getRandomValues), shown to the admin exactly once, never stored
  // or logged. The technicians password column is unreadable post-flip, so a
  // fixed fallback ('123456'/'000000') would be the only credential - forbidden.
  const generateTempPassword = () => {
    const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const buf = new Uint32Array(12);
    crypto.getRandomValues(buf);
    return 'mg-' + Array.from(buf, n => chars[n % chars.length]).join('');
  };

  const syncTechniciansToUsers = async () => {
    if (userRole !== 'admin') return;
    setLoading(true);
    let syncCount = 0;
    try {
      const issued: string[] = [];
      const failed: string[] = [];
      for (const tech of technicians) {
        // التحقق إذا كان الفني موجود بالفعل في جدول المستخدمين
        const existingUser = users.find(u => u.username === tech.username || u.name === tech.name);
        if (!existingUser) {
          // Non-blocking: one failure must not strand the remaining
          // technicians (or the accounts already created in this run).
          try {
            const tempPassword = generateTempPassword();
            const uname = tech.username || tech.name.replace(/\s+/g, '_').toLowerCase();
            const { error } = await supabase.rpc('manager_create_staff', {
              p_username: uname, p_name: tech.name, p_password: tempPassword,
              p_role: 'tech', p_is_active: tech.is_active !== false, p_context: 's'
            });
            if (error) throw new Error(error.message);
            issued.push(`${tech.name}: ${uname} / ${tempPassword}`);
            syncCount++;
          } catch (itemErr) {
            console.error('sync failed for technician', tech?.name, itemErr);
            failed.push(String(tech?.name || '?'));
          }
        }
      }
      if (issued.length > 0) alert(`بيانات دخول مؤقتة (تظهر مرة واحدة فقط):\n\n${issued.join('\n')}`);
      if (failed.length > 0) showToast(`⚠️ تعذر إنشاء ${failed.length} حساب: ${failed.join('، ')}`, "error");
      if (syncCount > 0) {
        showToast(`✅ تم مزامنة ${syncCount} فني بنجاح`, "success");
        fetchData();
      } else {
        showToast("ℹ️ كافة الفنيين لديهم حسابات بالفعل", "info");
      }
    } catch (err) {
      console.error(syncCount, err);
      showToast("❌ فشل مزامنة بعض الفنيين", "error");
    } finally {
      setLoading(false);
    }
  };
  const sendFeedbackRequest = (order: any) => {
    if (!canEditDelete()) return showToast("ليس لديك صلاحية", "error");
    if (!order.phone || !order.order_number) return showToast("بيانات العميل غير مكتملة", "error");
    const feedbackUrl = `${window.location.origin}/feedback?order=${encodeURIComponent(order.order_number)}`;
    const message = `مرحباً أ/ ${order.customer_name || 'عميلنا العزيز'}،\n\nنرجو مشاركتنا تقييمك لخدمة الصيانة للأوردر رقم ${order.order_number}.\n\n⭐ قيّم الخدمة من هنا:\n${feedbackUrl}\n\nشكراً لثقتك في Maintenance Guide.`;
    sendWhatsApp(order.phone, message);
  };
	  const handleLogout = () => {
	    clearAuthSession();
	    window.location.replace('/login');
	  };

  const sendWhatsAppToCustomerOnCreate = (order: any) => {
    if (isViewer) return;
    const trackingUrl = `https://www.maintenanceguide.life/track/${order.public_token}`;
    const message = `📝 *تم استلام طلب الصيانة بنجاح* 📝\n━━━━━━━━━━━━━━━━━━━━━━\n🔢 *رقم الأوردر:* ${order.order_number}\n👤 *العميل:* ${order.customer_name}\n🔧 *الجهاز:* ${order.device_type} - ${order.brand}\n📍 *العنوان:* ${order.address || 'غير محدد'}\n\n✅ تم تسجيل طلبك وسيتم التواصل معك قريباً.\n\n📍 *يمكنك تتبع حالة طلبك من هنا:*\n${trackingUrl}`;
    openWhatsApp(order.phone, message);
  };

  const getOrderTechnicianProfile = (technicianIdentity: any) => {
    const technician = findTechnicianByIdentity(technicians, technicianIdentity);
    const lookupKeys = [
      technicianIdentity,
      technician?.id,
      technician?.username,
      technician?.code,
      technician?.name,
      getTechnicianDisplayName(technician || { name: technicianIdentity })
    ].filter(Boolean).map((value) => String(value).trim().toLowerCase());
    const storedProfile = lookupKeys.map((key) => technicianProfiles[key]).find(Boolean);
    return {
      technician,
      displayName: getTechnicianDisplayName(technician || { name: technicianIdentity }),
      photoUrl: storedProfile?.photoUrl || getTechnicianPhotoUrl(technician),
      specialty: getTechnicianSpecialty(technician, undefined)
    };
  };

  const sendTechnicianAssignmentToCustomer = (order: any, technicianIdentity: any) => {
    if (!['admin', 'manager'].includes(userRole?.toLowerCase() || '') || !order?.phone || !technicianIdentity) return false;
    const profile = getOrderTechnicianProfile(technicianIdentity);
    // تخصص الرسالة للعميل يتبع جهاز هذا الأوردر، وليس التخصص العام المسجل في ملف الفني.
    const specialty = getDeviceSpecialty(order.device_type);
    const trackingUrl = `https://www.maintenanceguide.life/track/${order.public_token}`;
    const photoLine = profile.photoUrl ? `🖼️ *صورة الفني:*\n${profile.photoUrl}\n` : '';
    const message = `👨‍🔧 *تم تعيين الفني المسؤول عن طلبك* 👨‍🔧\n━━━━━━━━━━━━━━━━━━━━━━\n🔢 *رقم الأوردر:* ${order.order_number}\n👤 *العميل:* ${order.customer_name}\n\n✅ *الفني المتوجه إليك:* ${profile.displayName}\n🛠️ *التخصص:* متخصص ${specialty}\n${photoLine}\n📍 سيقوم الفني بالتواصل معك والتوجه إلى العنوان المسجل في الطلب.\n\n📍 *تتبع طلبك والضمان من هنا:*\n${trackingUrl}\n\n🏢 *Maintenance Guide (MG)*\nشكراً لثقتكم.`;
    openWhatsApp(order.phone, message);
    return true;
  };

  const normalizeArabicDigits = (value: unknown) => String(value ?? '')
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .trim();

  // بحث موحد: الاسم أو رقم الأوردر أو الهاتف بأي صيغة (أرقام عربية، مسافات، +20). الهاتف لا يتوفر إلا لمن يراه أصلاً.
  const matchesAnyOrderQuery = (o: any, term: string) => {
    const q = String(term || '').trim().toLowerCase();
    if (!q) return true;
    const qd = normalizeArabicDigits(q).replace(/\D/g, '');
    const phoneDigits = normalizeArabicDigits(o?.phone).replace(/\D/g, '');
    return String(o?.customer_name || '').toLowerCase().includes(q)
      || String(o?.order_number || '').toLowerCase().includes(q)
      || (qd.length >= 3 && phoneDigits.length > 0 && (phoneDigits.includes(qd) || (qd.startsWith('20') && qd.length >= 11 && phoneDigits.includes(qd.slice(2)))));
  };

  // نعتمد على أعمدة موجودة فعلياً في Supabase. لا نستخدم updated_at لأنها غير موجودة
  // في جدول orders وقد تجعل الأرشيف يبدو فارغاً أو تفشل استعلامات بعض الأدوار.
  const getOrderReferenceDate = (order: any) => {
    if (order?.status === 'completed') {
      return order?.completed_at || order?.actual_completion_date || order?.created_at || order?.date || '';
    }
    return order?.created_at || order?.date || order?.action_date || order?.createdAt || '';
  };

  // تاريخ التحصيل الحقيقي = لحظة القيد في الخزنة المرتبط بالأوردر، ثم وقت الإغلاق، ثم تاريخ التسجيل كآخر حل.
  // عرض فقط: لا يمس أي مبلغ أو رصيد أو توزيع.
  const getOrderSettlementValue = (order: any): string | null => {
    if (!order?.is_paid) return null;
    const fromLedger = settlementDates[String(order?.id ?? '')];
    return fromLedger || order?.completed_at || order?.created_at || null;
  };

  const getDaysDifference = (dateStr: string, status: string) => {
    if (status === 'inspected') return 0;
    const orderDate = parseOrderDate(dateStr);
    if (!orderDate) return 0;

    // v3.8.7: حساب الفرق الدقيق بالأيام والساعات
    const now = new Date();
    const diffMs = now.getTime() - orderDate.getTime();
    
    // تحويل الملي ثانية إلى أيام (يوم = 24 ساعة)
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    return days;
  };

  const isDelayed = (order: any) => {
    if (order.status === 'completed' || order.status === 'cancelled') return false;
    if (order.status === 'inspected') return false;
    return getDaysDifference(getOrderReferenceDate(order), order.status) > 2;
  };

  const normalizeTechnicianIdentity = (value: unknown) => String(value ?? '').trim().toLowerCase().replace(/[.\s_-]/g, '');

  const technicianMatchesOrder = (technician: any, order: any) => {
    const orderIdentity = normalizeTechnicianIdentity(order?.technician);
    if (!orderIdentity) return false;
    const technicianIdentities = [technician?.id, technician?.name, technician?.username, technician?.code, technician?.techName]
      .filter(Boolean)
      .map(normalizeTechnicianIdentity);
    if (technicianIdentities.includes(orderIdentity)) return true;
    const resolvedTechnician = findTechnicianByIdentity(technicians, order?.technician);
    return Boolean(resolvedTechnician && String(resolvedTechnician.id) === String(technician?.id));
  };

  const getOpenOrdersForTechnician = (technician: any) => {
    const openStatuses = new Set(['pending', 'in-progress', 'in_progress', 'deferred']);
    const uniqueOrders = new Map<string, any>();
    [...orders, ...archivedOrders]
      .filter((order: any) => technicianMatchesOrder(technician, order) && openStatuses.has(String(order.status || '').toLowerCase()))
      .forEach((order: any) => {
        const key = String(order.id ?? order.order_number ?? `${order.technician}-${order.date}`);
        if (!uniqueOrders.has(key)) {
          uniqueOrders.set(key, { ...order, ageDays: getDaysDifference(getOrderReferenceDate(order), order.status) });
        }
      });
    return Array.from(uniqueOrders.values());
  };

  const getOldOpenOrdersForTechnician = (technician: any) =>
    getOpenOrdersForTechnician(technician)
      .filter((order: any) => order.ageDays > 2)
      .sort((a: any, b: any) => b.ageDays - a.ageDays);

  const isOldAndShouldArchive = (order: any) => {
    // الأرشفة تعتمد على آخر نشاط معروف لجميع الحالات بلا استثناء.
    // إذا لم يحدث نشاط للطلب لمدة 15 يوماً، يظهر في الأرشيف حتى لو ظل غير مكتمل أو غير محصل.
    const referenceDate = parseOrderDate(getOrderReferenceDate(order));
    const ageDays = referenceDate
      ? Math.floor((Date.now() - referenceDate.getTime()) / (1000 * 60 * 60 * 24))
      : 0;
    if (ageDays >= ORDER_ARCHIVE_AFTER_DAYS) return true;

    // الحالات النهائية المحسومة تنظّم لوحة التشغيل فوراً.
    if (order.status === 'cancelled' || order.status === 'inspected') return true;
    // الأوردر المكتمل المحصل يُؤرشف فورًا بعد اعتماد التحصيل.
    // غير المحصل يبقى للمتابعة المالية حتى يبلغ 15 يومًا.
    if (order.status === 'completed') return Boolean(order.is_paid);
    return false;
  };

  const isNewOrder = (order: any) => {
    if (!order.created_at) return false;
    const created = parseOrderDate(order.created_at);
    if (!created) return false;
    const now = new Date();
    const diffHours = (now.getTime() - created.getTime()) / (1000 * 60 * 60);
    return diffHours < 1; // أوردر جديد خلال آخر ساعة
  };

  const getOrderCreatedAt = (order: any) => {
    if (order.created_at) {
      const date = parseOrderDate(order.created_at);
      if (date) return date;
    }
    if (order.date && typeof order.date === 'string') {
      const date = parseOrderDate(order.date);
      if (date) return date;
    }
        return null;
  };
  const isOrderToday = (order: any) => {
    const createdAt = getOrderCreatedAt(order);
    if (!createdAt) return false;
    const cairoDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(createdAt);
    return cairoDate === getEgyptTodayString();
  };
  const getWarrantyStatus = (order: any) => {
    if (!order.invoice_approved || !order.warranty_period || order.status !== 'completed') {
      return { status: 'none', text: 'لا يوجد ضمان', color: 'slate' };
    }

    // استخدام تاريخ الفاتورة أو تاريخ الإكمال أو تاريخ الإنشاء
    const dateSource = order.invoice_date || order.completed_at || order.created_at || order.date;
    if (!dateSource) return { status: 'none', text: 'لا يوجد ضمان', color: 'slate' };

    const orderDate = parseOrderDate(dateSource);
    if (!orderDate) return { status: 'none', text: 'تاريخ غير صالح', color: 'slate' };

    if (order.warranty_period === 'بدون ضمان') {
      return { status: 'none', text: 'بدون ضمان', color: 'slate' };
    }
    const months = parseWarrantyMonths(order.warranty_period) || 6;

    const endDate = new Date(orderDate);
    endDate.setMonth(endDate.getMonth() + months);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endCompare = new Date(endDate);
    endCompare.setHours(0, 0, 0, 0);

    if (today > endCompare) return { status: 'expired', text: 'منتهي', color: 'red' };

    const diffTime = endCompare.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 7 && diffDays >= 0) return { status: 'expiring', text: `ينتهي خلال ${diffDays} يوم`, color: 'orange' };
    return { status: 'active', text: 'ساري', color: 'emerald' };
  };

  // تواريخ الضمان: البداية من تاريخ الفاتورة/الإكمال، والنهاية محسوبة من فترة الضمان.
  const getWarrantyDates = (order: any) => {
    if (!order.invoice_approved || !order.warranty_period || order.status !== 'completed') return null;
    if (order.warranty_period === 'بدون ضمان') return null;
    const dateSource = order.invoice_date || order.completed_at || order.created_at || order.date;
    const start = parseOrderDate(dateSource);
    if (!start) return null;
    const months = parseWarrantyMonths(order.warranty_period) || 6;
    const end = new Date(start);
    end.setMonth(end.getMonth() + months);
    const fmt = (value: Date) => new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(value);
    return { startText: fmt(start), endText: fmt(end) };
  };
  const sendDailyReportToApp = async () => {
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(o => (o.created_at || o.date).includes(today));
    const completedToday = todayOrders.filter(o => o.status === 'completed').length;
    const incomeToday = todayOrders.filter(o => o.status === 'completed').reduce((sum, o) => sum + (o.total_amount || 0), 0);
    const pendingCount = orders.filter(o => o.status === 'pending' || o.status === 'in-progress').length;
    const delayedCount = orders.filter(o => isDelayed(o)).length;
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const stillOpen = new Set(['pending', 'in-progress', 'in_progress', 'inspected', 'deferred', 'returned']);
    const staleReminderCount = [...orders, ...archivedOrders].filter(order => {
      const registeredAt = parseOrderDate(order.created_at);
      return !order.deleted_at && stillOpen.has(String(order.status)) && registeredAt !== null && registeredAt.getTime() < sevenDaysAgo;
    }).length;
    const noTechCount = orders.filter(o => !o.technician || o.technician === '-' || o.technician === '').length;

    const message = `📊 *ملخص سير العمل اليومي* 📊\n━━━━━━━━━━━━━━━━━━━━━━\n📅 *التاريخ:* ${new Date().toLocaleDateString('ar-EG')}\n\n✅ *إحصائيات الإنجاز:* \n🔹 طلبات جديدة: ${todayOrders.length}\n🔹 طلبات مكتملة: ${completedToday}\n💰 إجمالي التحصيل: ${incomeToday.toLocaleString()} ج.م\n\n⚠️ *حالة الطلبات القائمة:* \n🔸 قيد العمل: ${pendingCount}\n🚨 طلبات متأخرة: ${delayedCount}\n👤 بدون فني: ${noTechCount}\n📌 أوردرات لسه مفتوحة بعد ٧ أيام: ${staleReminderCount} (للعلم فقط)\n━━━━━━━━━━━━━━━━━━━━━━\n🚀 *نعمل معاً لتقديم أفضل خدمة عملاء.*`;

    // إرسال Push أولًا حتى لا يتعطل التقرير إذا تأخر حفظ سجل الإشعارات.
    const signedInStaff = readAuthSession().user;
    const currentStaffExternalId = getOneSignalExternalId(signedInStaff, signedInStaff?.role);
    const pushResult = await sendExternalPush({
      event: 'system_alert',
      title: '📊 تقرير العمليات اليومي',
      message,
      targetRoles: ['admin', 'manager'],
      targetUserIds: currentStaffExternalId ? [currentStaffExternalId] : [],
      data: { focus: 'notifications' }
    });
    // حفظ نسخة داخلية في الخلفية دون تعطيل نتيجة الإرسال الخارجي.
    void addNotification('تقرير العمليات اليومي', message);
    if (pushResult.ok) {
      showToast('✅ تم إرسال التقرير داخل البرنامج وPush بنجاح', 'success');
    } else {
      const errorMsg = pushResult.error || 'فشل غير معروف';
      showToast(`✅ تم الحفظ داخلياً (فشل Push: ${errorMsg}). تأكد من الجرس أسفل الشاشة.`, 'info');
      console.warn('Push failed:', errorMsg);
    }
  };

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await fetchAPI('notifications?select=*&action=neq.employee_chat&order=created_at.desc');
      if (!Array.isArray(data)) return;
      // لا نمسح سجل الإشعارات بسبب فشل شبكة أو رد فارغ عابر أثناء التحديث.
      if (data.length === 0 && lastGoodNotificationsRef.current?.length) return;
      if (data.length > 0) lastGoodNotificationsRef.current = data;
      setNotifications(data);
    } catch (err) { console.error(err); }
  }, []);

  const fetchPartners = useCallback(async () => {
    try {
      const data = await fetchAPI('partners?select=*&order=created_at.desc');
      setPartners(data || []);
    } catch (err) { console.error(err); }
  }, []);

  const deletePartner = async (id: number, name: string) => {
    if (!canManagePartners) return showToast('ليس لديك صلاحية حذف الشركاء', 'error');
    if (!confirm(`هل تريد حذف الشريك ${name} نهائياً؟`)) return;
    try {
      await fetchAPI(`partners?id=eq.${id}`, { method: 'DELETE' });
      await addNotification('حذف شريك', `تم حذف الشريك ${name}`);
      await fetchPartners();
    } catch (err) {
      console.error(err);
      showToast('تعذر حذف الشريك', 'error');
    }
  };

  const fetchCashLedger = useCallback(async () => {
    try {
      const all = await fetchAllCashLedgerEntries();
      setCashBalance(Number(calculateCashLedgerBalance(all).toFixed(2)));
      setCashLedger(all);
    } catch (err) { console.error(err); }
  }, [cashFilterDate]);
  const fetchCashBalance = useCallback(async () => {
    try {
      const entries = await fetchAllCashLedgerEntries();
      setCashBalance(Number(calculateCashLedgerBalance(entries).toFixed(2)));
    } catch (err) {
      console.error('فشل تحميل رصيد الخزنة المختصر:', err);
    }
  }, []);
  const loadedSectionsRef = useRef<Set<string>>(new Set());
  const loadingSectionsRef = useRef<Set<string>>(new Set());
  const [loadingSection, setLoadingSection] = useState<string | null>(null);
  const ensureSectionData = useCallback(async (section: string) => {
    if (loadedSectionsRef.current.has(section) || loadingSectionsRef.current.has(section)) return;
    loadingSectionsRef.current.add(section);
    setLoadingSection(section);
    try {
      if (section === 'cash') await Promise.all([fetchCashLedger(), fetchPartners()]);
      if (section === 'partners') await fetchPartners();
      if (section === 'notifications' || section === 'systemHealth') await fetchNotifications();
      if (section === 'systemHealth') {
        // أرقام الصحة كانت بتظهر صفر لأن الخزنة والمستخدمين مش بيتحمّلوا غير في تابهم.
        await fetchCashLedger();
        const healthUsers = await fetchAPI('users?select=id,username,name,role,is_active,created_at,phone&order=created_at.desc');
        if (Array.isArray(healthUsers)) setUsers(healthUsers);
        // عدّاد محاولات الحجز الفاشلة آخر ٢٤ ساعة (وقت + كود خطأ بس، من غير أي بيانات عميل).
        const healthFailures = await fetchAPI(`booking_failures?select=id&created_at=gt.${encodeURIComponent(new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())}`);
        if (Array.isArray(healthFailures)) setBookingFailures24h(healthFailures.length);
      }
      if (section === 'permissions') {
        // Explicit columns: select=* fails post-flip (password column revoked).
        const usersData = await fetchAPI('users?select=id,username,name,role,is_active,created_at,phone&order=created_at.desc');
        if (Array.isArray(usersData)) setUsers(usersData);
      }
      if (section === 'reports' || section === 'analytics') {
        await Promise.all([fetchCashLedger(), fetchPartners()]);
      }
      if (section === 'technicians' || section === 'performance') {
        if (!technicians.length) {
          const techsData = await fetchAPI('technicians?select=id,username,name,phone,is_active,profit_percentage,specialization,created_at');
          if (Array.isArray(techsData)) setTechnicians(techsData);
        }
      }
      loadedSectionsRef.current.add(section);
    } catch (err) {
      console.error(`فشل تحميل قسم ${section}:`, err);
    } finally {
      loadingSectionsRef.current.delete(section);
      setLoadingSection(null);
    }
  }, [fetchCashLedger, fetchNotifications, fetchPartners, technicians.length]);

  useEffect(() => {
    void ensureSectionData(activeTab);
  }, [activeTab, ensureSectionData]);

  const isCashDateClosed = (date: string) => Boolean(date && notifications.some((notification: any) => getCashClosingDate(notification) === date));

  const closeCashDay = async () => {
    if (!isAdmin) return showToast('إغلاق الخزنة متاح لمدير النظام فقط', 'error');
    const closeDate = cashFilterDate || getEgyptTodayString();
    const confirmed = window.confirm(`متأكد إنك عايز تقفل خزنة يوم ${closeDate}؟\n\nاليوم هيتقفل ومش هينفع مدير العمليات يضيف أو يعدّل عليه بعد كده، والزرار هيتقفل.\n\nلو مش متأكد اضغط إلغاء.`);
    if (!confirmed) return;
    if (cashClosingLocksRef.current.has(closeDate)) return showToast(`جارٍ اعتماد إغلاق يوم ${closeDate}`, 'info');
    cashClosingLocksRef.current.add(closeDate);

    try {
      // إعادة القراءة قبل الاعتماد تمنع التكرار إذا كانت اللوحة مفتوحة في أكثر من تبويب أو حدث ضغط مزدوج.
      const latestNotifications = await fetchAPIWithRetry('notifications?select=action,details&order=created_at.desc');
      if (Array.isArray(latestNotifications)) {
        if (latestNotifications.some((notification: any) => getCashClosingDate(notification) === closeDate)) {
          showToast(`يوم ${closeDate} مغلق بالفعل ولا يمكن إغلاقه مرة أخرى`, 'info');
          return;
        }
      } else if (isCashDateClosed(closeDate)) {
        return showToast(`يوم ${closeDate} مغلق بالفعل ولا يمكن إغلاقه مرة أخرى`, 'info');
      }

      const latestEntries = await fetchAllCashLedgerEntries();
      const entries = (Array.isArray(latestEntries) ? latestEntries : []).filter((entry: any) => entry.date === closeDate);
      const latestOrders = await fetchAPIWithRetry('orders?select=id,order_number,is_paid,status,deleted_at');
      const knownOrders = Array.isArray(latestOrders) ? latestOrders : [...orders, ...archivedOrders, ...deletedOrders];
      const ordersById = new Map(knownOrders.map((order: any) => [String(order.id), order]));
      const ordersByNumber = new Map(knownOrders.filter((order: any) => order.order_number).map((order: any) => [String(order.order_number), order]));
      const unpaidIncome = entries.filter((entry: any) => {
        if (entry.type !== 'income' || !String(entry.description || '').includes('أرباح شركة من أوردر')) return false;
        const linked = entry.related_order_id ? ordersById.get(String(entry.related_order_id)) : null;
        const byDescription = linked || [...ordersByNumber.entries()].find(([orderNumber]) => String(entry.description || '').includes(orderNumber))?.[1];
        return Boolean(byDescription && !byDescription.is_paid);
      });
      if (unpaidIncome.length > 0) {
        const unpaidTotal = unpaidIncome.reduce((sum: number, entry: any) => sum + (Number(entry.amount) || 0), 0);
        showToast(`لا يمكن إغلاق يوم ${closeDate}: يوجد دخل أوردر غير محصل بقيمة ${unpaidTotal.toLocaleString()} ج.م`, 'error');
        return;
      }
      const income = entries.filter((entry: any) => entry.type === 'income').reduce((sum: number, entry: any) => sum + (Number(entry.amount) || 0), 0);
      const expenses = entries.filter((entry: any) => entry.type === 'expense').reduce((sum: number, entry: any) => sum + (Number(entry.amount) || 0), 0);
      const distributions = entries.filter((entry: any) => entry.type === 'profit_distribution').reduce((sum: number, entry: any) => sum + (Number(entry.amount) || 0), 0);
      const closing = Number((income - expenses - distributions).toFixed(2));
      const manualDistributableIncome = entries.filter((entry: any) => entry.type === 'income' && String(entry.description || '').includes(DISTRIBUTABLE_MANUAL_INCOME_MARKER)).reduce((sum: number, entry: any) => sum + (Number(entry.amount) || 0), 0);
      const details = JSON.stringify({ audit: true, close_date: closeDate, income, expenses, distributions, manual_distributable_income: manualDistributableIncome, uncollected_income: 0, closing, entry_count: entries.length, closed_by: currentUser?.name || 'مدير النظام', closed_at: new Date().toISOString() });

      await addNotification('إغلاق يومي للخزنة', details);
      await addAuditLog('إغلاق يومي للخزنة', 'cash_ledger', `closing:${closeDate}`, {}, { close_date: closeDate, income, expenses, distributions, closing, entry_count: entries.length }, currentUser?.name || 'مدير النظام');
      showToast(`تم إغلاق خزنة يوم ${closeDate} بصافي حركة ${closing.toLocaleString()} ج.م`, 'success');
      await fetchNotifications();
    } catch (error) {
      console.error('فشل إغلاق الخزنة:', error);
      showToast('تعذر إغلاق اليوم، لم يتم اعتماد العملية', 'error');
    } finally {
      cashClosingLocksRef.current.delete(closeDate);
    }
  };

  const addCashEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageCash) return showToast("مدير العمليات لا يملك صلاحية إضافة حركات للخزنة", "error");
    if (isCashDateClosed(String(cashForm.date || '')) && !isAdmin) return showToast('هذا اليوم مغلق ولا يمكن إضافة حركة إلا بواسطة مدير النظام', 'error');
    if (cashForm.type === 'expense' && !String(cashForm.category || '').trim()) return showToast('اختر نوع المصروف الأول', 'error');
    try {
      const amount = Number(Number(cashForm.amount).toFixed(2));
      const entryData = {
        ...cashForm,
        category: cashForm.type === 'expense' ? String(cashForm.category || '').trim() : null,
        amount,
        description: cashForm.type === 'income' && !editingCash
          ? `${String(cashForm.description || '').trim()} ${DISTRIBUTABLE_MANUAL_INCOME_MARKER}`.trim()
          : cashForm.description
      };
      const previousCash = editingCash ? cashLedger.find((entry: any) => entry.id === editingCash.id) : null;
      if (editingCash) await fetchAPI(`cash_ledger?id=eq.${editingCash.id}`, { method: 'PATCH', body: JSON.stringify(entryData) });
      else await fetchAPI('cash_ledger', { method: 'POST', body: JSON.stringify(entryData) });
      void addAuditLog(editingCash ? 'تعديل حركة خزنة' : 'إضافة حركة خزنة', 'cash_ledger', editingCash?.id || 'new', previousCash || {}, entryData, currentUser?.name || 'المدير');
      await addNotification(editingCash ? 'تعديل حركة خزنة' : 'إضافة حركة خزنة', `تم ${editingCash ? 'تعديل' : 'إضافة'} حركة ${cashForm.type} بقيمة ${amount} ج.م`);
      setShowCashModal(false); setEditingCash(null); setCashForm({ type: 'expense', amount: 0, description: '', date: new Date().toISOString().split('T')[0], category: '' });
      fetchCashLedger();
    } catch (err) {
      console.error(err);
      showToast(isDuplicateOrderProfitError(err) ? DUPLICATE_ORDER_PROFIT_MESSAGE : 'تعذر حفظ حركة الخزنة', 'error');
    }
  };

  const deleteCashEntry = async (id: number) => {
    if (!isAdmin) return showToast("حذف قيود الخزنة متاح لمدير النظام فقط", "error");
    const entryToDelete = cashLedger.find((entry: any) => entry.id === id);
    if (entryToDelete && isCashDateClosed(String(entryToDelete.date || '')) && !isAdmin) return showToast('هذا اليوم مغلق ولا يمكن تعديل قيوده', 'error');
    if (confirm('هل تريد حذف هذا القيد نهائياً؟')) {
      const deletedCash = cashLedger.find((entry: any) => entry.id === id);
      await fetchAPI(`cash_ledger?id=eq.${id}`, { method: 'DELETE' });
      // v4.4.0: reset the linked order flag so a deleted profit can be re-added.
      if (entryToDelete?.related_order_id) {
        await fetchAPI(`orders?id=eq.${entryToDelete.related_order_id}`, {
          method: 'PATCH',
          body: JSON.stringify({ profit_added_to_cash: false })
        });
      }
      void addAuditLog('حذف قيد خزنة', 'cash_ledger', id, deletedCash || {}, null, currentUser?.name || 'المدير');
      await addNotification('حذف قيد خزنة', `تم حذف قيد من سجل الخزنة`);
      fetchCashLedger();
    }
  };

  const deleteOrderProfitFromCash = async (order: any) => {
    if (!isAdmin) return false;
    try {
      const entries = await fetchAPI(`cash_ledger?description=like=*${order.order_number}*&type=eq.income&select=id`);
      for (const entry of entries || []) {
        await fetchAPI(`cash_ledger?id=eq.${entry.id}`, { method: 'DELETE' });
      }
      await fetchAPI(`orders?id=eq.${order.id}`, { method: 'PATCH', body: JSON.stringify({ profit_added_to_cash: false }) });
      await addNotification('حذف أرباح أوردر من الخزنة', `تم حذف أرباح الأوردر رقم ${order.order_number} (${order.customer_name}) من الخزنة`);
      await fetchCashLedger();
      return true;
    } catch (err) { console.error("فشل حذف أرباح الأوردر من الخزنة:", err); return false; }
  };

  const addCompanyProfitToCash = async (order: any) => {
    if (!isAdmin) return false;
    const orderId = Number(order.id);
    const companyShare = Number(order.company_share) || 0;
    if (!Number.isFinite(orderId)) return false;
    if (cashProfitLocksRef.current.has(orderId)) return false;
    if (companyShare <= 0) { showToast("لا يوجد نصيب شركة صالح لهذا الأوردر", "error"); return false; }
    if (!order.is_paid) { showToast("يجب اعتماد التحصيل أولاً", "error"); return false; }
    if (order.status !== 'completed') { showToast("لا يمكن إضافة ربح أوردر غير مكتمل", "error"); return false; }

    cashProfitLocksRef.current.add(orderId);
    try {
      // لا نعتمد على العلم وحده؛ نتحقق من القيد الفعلي لمنع العلامات الوهمية والتكرار.
      const linkedEntries = await fetchAPI(`cash_ledger?select=id,type,amount,date,description,related_order_id&related_order_id=eq.${orderId}&type=eq.income`);
      const legacyEntries = !Array.isArray(linkedEntries) || linkedEntries.length === 0
        ? await fetchAPI(`cash_ledger?select=id,type,amount,date,description,related_order_id&description=ilike.*${encodeURIComponent(String(order.order_number || ''))}*&type=eq.income`)
        : [];
      const existingEntry = (Array.isArray(linkedEntries) && linkedEntries[0]) || (Array.isArray(legacyEntries) && legacyEntries[0]) || null;
      if (existingEntry?.id) {
        if (!order.profit_added_to_cash) await fetchAPI(`orders?id=eq.${orderId}`, { method: 'PATCH', body: JSON.stringify({ profit_added_to_cash: true }) });
        showToast('هذا الأوردر له قيد دخل بالفعل؛ لم تتم الإضافة مرة أخرى', 'info');
        return true;
      }

      // If the flag is stale but no real income entry exists, clear it before re-adding.
      if (order.profit_added_to_cash) {
        await fetchAPI(`orders?id=eq.${orderId}`, {
          method: 'PATCH',
          body: JSON.stringify({ profit_added_to_cash: false })
        });
      }

      const roundedShare = Number(companyShare.toFixed(2));
      // تاريخ القيد = تاريخ دخول المبلغ للخزنة الآن بتوقيت القاهرة، وليس تاريخ إكمال الأوردر.
      const incomeDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      const response = await fetch(`${supabaseUrl}/rest/v1/cash_ledger`, {
        method: 'POST',
        headers: { ...(await authedHeaders()), 'Prefer': 'return=representation' },
        body: JSON.stringify({ type: 'income', amount: roundedShare, description: `أرباح شركة من أوردر ${order.customer_name} (رقم ${order.order_number})`, date: incomeDate, related_order_id: orderId })
      });
      if (!response.ok) { const error = await response.text(); throw new Error(`cash-ledger-insert-failed: ${error}`); }
      const insertedPayload = await response.json().catch(() => []);
      const insertedEntry = Array.isArray(insertedPayload) ? insertedPayload[0] : insertedPayload;
      if (!insertedEntry?.id) throw new Error('cash-ledger-insert-returned-no-row');
      const patchResponse = await fetch(`${supabaseUrl}/rest/v1/orders?id=eq.${orderId}`, {
        method: 'PATCH', headers: { ...(await authedHeaders()) },
        body: JSON.stringify({ profit_added_to_cash: true })
      });
      if (!patchResponse.ok) {
        await fetchAPI(`cash_ledger?id=eq.${insertedEntry.id}`, { method: 'DELETE' });
        throw new Error(`order-profit-flag-update-failed: ${await patchResponse.text()}`);
      }
      await addNotification('إضافة أرباح للخزنة', `✅ تم إضافة ${roundedShare} ج.م للخزنة من أوردر ${order.order_number} (${order.customer_name})`);
      await fetchCashLedger(); await fetchData();
      return true;
    } catch (err: any) {
      console.error('فشل إضافة أرباح الأوردر للخزنة:', err);
      showToast(isDuplicateOrderProfitError(err) ? DUPLICATE_ORDER_PROFIT_MESSAGE : 'تعذر اعتماد ربح الأوردر للخزنة؛ لم تكتمل العملية', 'error');
      return false;
    } finally {
      cashProfitLocksRef.current.delete(orderId);
    }
  };

  // الأيام السابقة لبداية سجل التوزيع الحالي أُغلقت ضمن النظام السابق ولا تعاد إلى الترحيل.
  // هذا يمنع إعادة توزيع أيام مثل 19/4 و3/7 و16/7 التي سبق إغلاقها فعليًا.
  const profitDistributionTrackingStartDate = '2026-09-03';
  const distributePendingProfitsThroughDate = async (targetDate: string) => {
    if (!canManageCash) return showToast('توزيع الأرباح متاح لمدير النظام فقط', 'error');
    if (profitDistributionLockRef.current) return showToast('يوجد توزيع قيد التنفيذ، يرجى الانتظار', 'info');
    profitDistributionLockRef.current = true;
    try {
      // نقرأ القيود كاملة هنا لأن بعض القيود القديمة سُجلت بصيغة 6/9/2024 بدل 2024-09-06.
      const entries = await fetchAllCashLedgerEntries();
      const ledgerEntries = Array.isArray(entries) ? entries : [];
      const normalizedTargetDate = normalizeLedgerDate(targetDate);
      const partnerRows = await fetchAPI('partners?select=*&order=created_at.desc');
      const activePartners = getDistributablePartners(Array.isArray(partnerRows) ? partnerRows : partners);
      const totalPartnerShares = activePartners.reduce((sum, partner) => sum + partner.share_percentage, 0);
      if (!activePartners.length || totalPartnerShares <= 0) return showToast('لا توجد نسب شركاء صالحة للتوزيع. تأكد من وجود شريك نشط ونسبته أكبر من صفر.', 'error');

      const incomeByDate = new Map<string, number>();
      ledgerEntries.filter((entry: any) => {
        const entryDate = normalizeLedgerDate(entry.date);
        if (entry.type !== 'income' || !entryDate || entryDate < profitDistributionTrackingStartDate || entryDate > normalizedTargetDate) return false;
        // دخل الأوردر فقط قابل للتوزيع، أما الأيام السابقة لبداية السجل الحالي فهي مغلقة ضمن التوزيعات السابقة.
        const description = String(entry.description || '');
        return description.includes('أرباح شركة من أوردر') || description.includes('ربح أوردر') || description.includes('أرباح شركة من عقد') || description.includes(DISTRIBUTABLE_MANUAL_INCOME_MARKER);
      }).forEach((entry: any) => {
        const entryDate = normalizeLedgerDate(entry.date);
        incomeByDate.set(entryDate, (incomeByDate.get(entryDate) || 0) + (Number(entry.amount) || 0));
      });

      // توزيع واحد تراكمي: المستحق المتبقي لكل يوم دخل (بنفس قاعدة المطابقة القديمة، ولا تُخصم الأيام المبالغ فيها من غيرها)
      // يُجمع في رصيد واحد، ثم يُخصم منه ما وُزّع سابقًا بقيود «توزيع تراكمي». الناتج قيد واحد لكل شريك.
      const isCumulativeEntry = (entry: any) => entry.type === 'profit_distribution' && String(entry.description || '').includes(CUMULATIVE_DISTRIBUTION_MARKER);
      const dayPendingTotal = Array.from(incomeByDate.entries()).reduce((sum, [sourceDate, dayIncome]) => {
        const distributed = ledgerEntries.filter((entry: any) => {
          if (entry.type !== 'profit_distribution' || isCumulativeEntry(entry)) return false;
          const description = String(entry.description || '');
          const isForSourceDay = description.includes(`أرباح يوم ${sourceDate}`) || description.includes(`عن يوم ${sourceDate}`);
          const isLegacyDistributionForSourceDay = normalizeLedgerDate(entry.date) === sourceDate && !description.includes('ترحيل عن يوم');
          return isForSourceDay || isLegacyDistributionForSourceDay;
        }).reduce((acc: number, entry: any) => acc + (Number(entry.amount) || 0), 0);
        const dayPending = Number((((dayIncome * totalPartnerShares) / 100) - distributed).toFixed(2));
        return dayPending > 0.009 ? sum + dayPending : sum;
      }, 0);
      const cumulativeAlreadyPaid = ledgerEntries.filter(isCumulativeEntry).reduce((sum: number, entry: any) => sum + (Number(entry.amount) || 0), 0);
      const totalPending = Number((dayPendingTotal - cumulativeAlreadyPaid).toFixed(2));
      if (totalPending <= 0.009) {
        alert(`تم توزيع كل الأرباح المستحقة حتى ${targetDate} بالفعل، ولا يوجد توزيع مكرر.`);
        return;
      }

      const partnerShares = activePartners.map((partner, index) => {
        const share = index === activePartners.length - 1
          ? 0
          : Number(((totalPending * (Number(partner.share_percentage) || 0)) / totalPartnerShares).toFixed(2));
        return { partner, share };
      });
      const allocated = partnerShares.slice(0, -1).reduce((sum, row) => sum + row.share, 0);
      partnerShares[partnerShares.length - 1].share = Number((totalPending - allocated).toFixed(2));
      const partnerSummary = partnerShares.map((row) => `${row.partner.name}: ${row.share.toLocaleString()} ج.م`).join('\n');
      if (!confirm(`سيتم توزيع الأرباح المستحقة حتى ${targetDate} في توزيع واحد:\n\n${partnerSummary}\n\nالإجمالي: ${totalPending.toLocaleString()} ج.م\nيشمل كل دخل لم يوزع بعد (قبل وبعد منتصف الليل) دون تكرار.\n\nهل تريد الاستمرار؟`)) return;

      for (const row of partnerShares) {
        if (row.share <= 0) continue;
        const inserted = await fetchAPI('cash_ledger', {
          method: 'POST',
          body: JSON.stringify({
            type: 'profit_distribution',
            amount: row.share,
            description: `📤 توزيع أرباح: ${row.partner.name} (${row.partner.share_percentage}%) - ${CUMULATIVE_DISTRIBUTION_MARKER} حتى ${targetDate}`,
            date: normalizedTargetDate
          })
        });
        if (inserted === null) throw new Error('تعذر حفظ قيد توزيع الأرباح');
      }

      await addNotification('توزيع أرباح مرحّل', `✅ تم توزيع ${totalPending.toLocaleString()} ج.م حتى ${targetDate} دون تكرار`);
      showToast(`تم توزيع ${totalPending.toLocaleString()} ج.م للأيام المستحقة`, 'success');
      await fetchCashLedger();
      await fetchData();
      alert(`تم التوزيع بنجاح.\nالإجمالي: ${totalPending.toLocaleString()} ج.م\nعدد القيود: ${partnerShares.filter((row) => row.share > 0).length} (قيد لكل شريك)`);
    } catch (err) {
      console.error('فشل توزيع الأرباح المستحقة:', err);
      showToast('تعذر إكمال توزيع الأرباح، لم يتم اعتماد العملية بالكامل', 'error');
    } finally {
      profitDistributionLockRef.current = false;
    }
  };

  // دالة إرسال التقرير اليومي للشركاء (مع احتساب توزيعات الأرباح بشكل صحيح)
  const sendDailyReportToPartners = async (targetDate: string) => {
    if (!canEditDelete()) return showToast("ليس لديك صلاحية", "error");
    try {
      // 1. حساب الرصيد الافتتاحي (جميع الحركات قبل التاريخ)
      const allEntriesBefore = await fetchAPI(`cash_ledger?select=*&date=lt.${targetDate}`);
      const openingBalance = (allEntriesBefore || []).reduce((acc: number, entry: any) => {
        const amount = Number(entry.amount) || 0;
        if (entry.type === 'income') return Number((acc + amount).toFixed(2));
        if (entry.type === 'expense') return Number((acc - amount).toFixed(2));
        if (entry.type === 'profit_distribution') return Number((acc - amount).toFixed(2));
        return acc;
      }, 0);

      // 2. جلب حركات اليوم المحدد
      const entries = await fetchAPI(`cash_ledger?select=*&date=eq.${targetDate}`);
      if (!entries || entries.length === 0) {
        alert(`⚠️ لا توجد حركات خزنة ليوم ${targetDate}`);
        return;
      }

      let totalIncome = 0, totalExpense = 0, totalProfitDist = 0;
      entries.forEach((entry: any) => {
        const amt = Number(entry.amount) || 0;
        if (entry.type === 'income') totalIncome += amt;
        else if (entry.type === 'expense') totalExpense += amt;
        else if (entry.type === 'profit_distribution') totalProfitDist += amt;
      });

      // 3. الرصيد الختامي (نفس معادلة الخزنة الأساسية)
      const closingBalance = openingBalance + totalIncome - totalExpense - totalProfitDist;

      // 4. بناء نص التقرير
      const reportText = `🏦 *التقرير المالي اليومي - الخزنة* 🏦\n━━━━━━━━━━━━━━━━━━━━━━\n📅 *تاريخ التقرير:* ${targetDate}\n\n💰 *رصيد الافتتاح:* ${openingBalance.toLocaleString()} ج.م\n📈 *إجمالي الإيرادات:* ${totalIncome.toLocaleString()} ج.م\n📉 *إجمالي المصروفات:* ${totalExpense.toLocaleString()} ج.م\n📤 *الأرباح الموزعة:* ${totalProfitDist.toLocaleString()} ج.م\n━━━━━━━━━━━━━━━━━━━━━━\n✅ *الرصيد الختامي الحالي:* ${closingBalance.toLocaleString()} ج.م\n━━━━━━━━━━━━━━━━━━━━━━\n✨ *HomeCare Financial System* ✨`;

      await addNotification('تقرير خزنة للشركاء', reportText);
      void sendExternalPush({ event: 'system_alert', title: '🏦 تقرير الخزنة للشركاء', message: reportText, targetRoles: ['admin', 'manager'], data: { focus: 'notifications', report_date: targetDate } });
      showToast('✅ تم حفظ تقرير الخزنة وإرساله داخل البرنامج وPush فقط', 'success');
    } catch (err) {
      console.error(err);
      showToast("ليس لديك صلاحية", "error");
    }
  };

  const handleSendReportForDate = () => {
    if (!reportDate) {
      showToast("ليس لديك صلاحية", "error");
      return;
    }
    sendDailyReportToPartners(reportDate);
  };

  const handleDistributeSelectedProfit = async () => {
    if (!canManageCash) {
      showToast("مدير العمليات لا يملك صلاحية توزيع الأرباح أو إنشاء حركة خزنة", "error");
      return;
    }
    if (!selectedProfitDate) {
      showToast("ليس لديك صلاحية", "error");
      return;
    }
    await distributePendingProfitsThroughDate(selectedProfitDate);
  };

  // ========== دالة fetchData الآمنة ==========

  const updateOrderRating = async (orderId: number, rating: number) => {
    if (!canEditDelete()) return showToast("ليس لديك صلاحية", "error");
    try {
      await fetchAPI(`orders?id=eq.${orderId}`, { method: 'PATCH', body: JSON.stringify({ rating }) });
      showToast("✅ تم تقييم الفني بنجاح", "success");
      fetchData();
    } catch (err) { console.error(err); }
  };

  const fetchData = useCallback(async (isAutoRefresh = false) => {
    if (!userRole) return;
    const requestId = ++latestFetchRequestRef.current;
    if (!isAutoRefresh) setLoading(true);
    let loadedAllDashboardData = false;
    try {
      const orderFields = isViewer
        ? 'id,order_number,customer_name,device_type,address,brand,problem_description,technician,status,total_amount,parts_cost,transport_cost,net_amount,company_share,technician_share,is_paid,created_at,date,action_date,actual_completion_date,deleted_at,technician_note,warranty_period,invoice_approved,invoice_date,parts_used,completed_at,public_token,deposit_amount'
        : '*';
      const allOrders = await fetchAllOrdersPaged(orderFields);
      if (requestId !== latestFetchRequestRef.current) return;
      if (allOrders === null) throw new Error('تعذر تحديث بيانات الأوردرات مؤقتًا');
      if (!Array.isArray(allOrders)) throw new Error('بيانات الأوردرات غير صالحة');
      // لا نستبدل البيانات المعروضة بصفر أثناء رد فارغ عابر من الشبكة أو الجلسة.
      const ordersArray = allOrders.length === 0 && lastGoodOrdersRef.current?.length ? lastGoodOrdersRef.current : allOrders;
      if (allOrders.length > 0) lastGoodOrdersRef.current = allOrders;

      // مراقبة الأوردرات الجديدة: لا نعتبر تغيير ID وحده دليلاً على أوردر حديث.
      // هذا يمنع رنين أوردر قديم عند إعادة فتح الصفحة أو بعد تغيّر التخزين المؤقت.
      if (ordersArray.length > 0) {
        const newestOrder = ordersArray.reduce((latest: any, current: any) => {
          const latestTime = new Date(latest?.created_at || latest?.createdAt || 0).getTime();
          const currentTime = new Date(current?.created_at || current?.createdAt || 0).getTime();
          return currentTime > latestTime ? current : latest;
        }, ordersArray[0]);
        const newestId = Number(newestOrder?.id);
        const newestCreatedAt = new Date(newestOrder?.created_at || newestOrder?.createdAt || 0).getTime();
        const previousCreatedAt = lastCheckedOrderCreatedAtRef.current;
        const isRecentOrder = Number.isFinite(newestCreatedAt) && newestCreatedAt > 0 && (Date.now() - newestCreatedAt) <= 2 * 60 * 1000;
        const isNewOrder = alertBaselineReadyRef.current && lastCheckedOrderId.current !== null && newestId > lastCheckedOrderId.current &&
          (previousCreatedAt === null || newestCreatedAt > previousCreatedAt) && isRecentOrder;
        if (isNewOrder) {
          const role = userRole?.toLowerCase() || '';
          if (role === 'admin' || role === 'manager') {
            console.log("🔍 Polling found a recent new order! ID:", newestId);
            startUrgentAlert();
          }
        }
        lastCheckedOrderId.current = Number.isFinite(newestId) ? newestId : lastCheckedOrderId.current;
        lastCheckedOrderCreatedAtRef.current = newestCreatedAt > 0 ? newestCreatedAt : previousCreatedAt;
      }

      const notDeleted = ordersArray.filter((o: any) => !o.deleted_at);
      const activeOrders = notDeleted.filter((o: any) => !isOldAndShouldArchive(o));
      const archivedOrders = notDeleted.filter((o: any) => isOldAndShouldArchive(o));
            const deletedOrders = ordersArray.filter((o: any) => o.deleted_at);
      if (requestId !== latestFetchRequestRef.current) return;
      setOrders(activeOrders);
      setArchivedOrders(archivedOrders);
      setDeletedOrders(deletedOrders);

      // التحديث الدوري يجلب الأوردرات فقط. البيانات الثقيلة تُحمّل عند فتح تبويبها.
      if (!isAutoRefresh) {
        const [techsData, notificationsData, settlementRows] = await Promise.all([
          fetchAPIWithRetry('technicians?select=id,username,name,phone,is_active,profit_percentage,specialization,created_at'),
          fetchAPIWithRetry('notifications?select=*&action=neq.employee_chat&order=created_at.desc'),
          // لحظة دخول فلوس كل أوردر للخزنة (قراءة فقط) لعرض تاريخ التحصيل الفعلي بدل تاريخ تسجيل الأوردر.
          fetchAPIWithRetry('cash_ledger?select=related_order_id,date,created_at&type=eq.income&related_order_id=not.is.null&order=created_at.desc&limit=8000')
        ]);
        if (requestId === latestFetchRequestRef.current) {
          const nextSettlementDates: Record<string, string> = {};
          (Array.isArray(settlementRows) ? settlementRows : []).forEach((row: any) => {
            const relatedId = row?.related_order_id;
            const moment = row?.created_at || row?.date;
            if (relatedId === null || relatedId === undefined || !moment) return;
            const key = String(relatedId);
            const previous = nextSettlementDates[key];
            if (!previous || String(moment) > String(previous)) nextSettlementDates[key] = String(moment);
          });
          setSettlementDates(nextSettlementDates);
        }
        if (requestId !== latestFetchRequestRef.current) return;
        if (!Array.isArray(techsData) || !Array.isArray(notificationsData)) throw new Error('لم تكتمل بيانات التشغيل الأساسية');
        setTechnicians(techsData);
        setNotifications(notificationsData);
        loadedSectionsRef.current.add('technicians');
        loadedSectionsRef.current.add('notifications');
        const nextProfiles: Record<string, any> = {};
        notificationsData.filter((row: any) => row.action === 'technician_profile_updated').forEach((row: any) => {
          const profile = parseTechnicianProfileNotification(row);
          if (!profile) return;
          [profile.id, profile.code, profile.username, profile.name].filter(Boolean).forEach((key) => {
            const normalizedKey = String(key).trim().toLowerCase();
            const current = nextProfiles[normalizedKey];
            if (!current || new Date(profile.updatedAt || 0).getTime() >= new Date(current.updatedAt || 0).getTime()) nextProfiles[normalizedKey] = profile;
          });
        });
        setTechnicianProfiles(nextProfiles);
      }

      const pending = notDeleted.filter((o: any) => o.status === 'pending').length;
      const inProgress = notDeleted.filter((o: any) => o.status === 'in_progress').length;
      const completed = notDeleted.filter((o: any) => o.status === 'completed').length;
      const cancelled = notDeleted.filter((o: any) => o.status === 'cancelled').length;
      const totalIncome = notDeleted.filter((o: any) => o.is_paid).reduce((sum, o) => sum + (o.company_share || 0), 0);
      setStats({ pending, inProgress, completed, cancelled, totalIncome });

      // إنذار المتأخرات للمدير: لا نعيد تنبيه الأوردرات القديمة عند أول فتح
      const role = userRole?.toLowerCase() || '';
      const canEmitLiveAlerts = alertBaselineReadyRef.current;
      const delayedOrders = activeOrders.filter(o => isDelayed(o));
      const delayedIds = new Set<number>(delayedOrders.map((order: any) => Number(order.id)));
      const newDelayedOrders = delayedOrders.filter((order: any) => !delayedAlertIdsRef.current.has(Number(order.id)));
      delayedAlertIdsRef.current = delayedIds;
      if (canEmitLiveAlerts && newDelayedOrders.length > 0 && (role === 'admin' || role === 'manager')) {
        console.log("🚨 New delayed orders found! Count:", newDelayedOrders.length);
        startUrgentAlert();
        const lastAlert = localStorage.getItem('last_delay_alert_manager');
        const now = new Date().getTime();
        if (!lastAlert || (now - parseInt(lastAlert)) > 3600000) {
          void sendExternalPush({
            event: 'system_alert',
            title: '⚠️ تنبيه أوردرات متأخرة',
            message: `يوجد ${newDelayedOrders.length} أوردر دخل مرحلة التأخير الآن. يرجى المتابعة مع الفنيين.`,
            targetRoles: ['admin', 'manager']
          });
          localStorage.setItem('last_delay_alert_manager', now.toString());
        }
      }
      if (role === 'admin' || role === 'manager') {
        // تصعيد تلقائي بعد 30 دقيقة، مع تجاهل كل الحالات الموجودة قبل فتح اللوحة
        const escalationCandidates = activeOrders.filter((order: any) => {
          const createdAt = getOrderCreatedAt(order);
          const isAssigned = Boolean(order.technician && order.technician !== '-');
          return order.status === 'pending' && isAssigned && createdAt && (Date.now() - createdAt.getTime()) >= 30 * 60 * 1000;
        });
        const escalationIds = new Set<number>(escalationCandidates.map((order: any) => Number(order.id)));
        const newEscalations = escalationCandidates.filter((order: any) => !escalationAlertIdsRef.current.has(Number(order.id)));
        escalationAlertIdsRef.current = escalationIds;
        if (canEmitLiveAlerts) {
          for (const order of newEscalations) {
            const details = `🚨 تصعيد تلقائي\nالفني: ${order.technician}\nالأوردر: ${order.order_number}\nالعميل: ${order.customer_name}\nتم التعيين منذ أكثر من 30 دقيقة ولم يبدأ الفني العمل بعد.`;
            const sent = await sendSmartAlertOnce(`smart_escalation_${order.id}`, 'تصعيد تعيين فني', details, {
              title: '🚨 فني لم يبدأ الأوردر',
              message: details,
              data: { order_id: order.id, order_number: order.order_number, technician: order.technician }
            });
            if (sent) startUrgentAlert();
          }
        }

        // تحضير baseline الضمان قبل السماح بالتنبيه
        const expiringOrders = notDeleted.filter((order: any) => getWarrantyStatus(order).status === 'expiring');
        const expiringIds = new Set<number>(expiringOrders.map((order: any) => Number(order.id)));
        const newExpiringOrders = expiringOrders.filter((order: any) => !expiringWarrantyIdsRef.current.has(Number(order.id)));
        expiringWarrantyIdsRef.current = expiringIds;
        if (canEmitLiveAlerts && newExpiringOrders.length > 0) {
          const todayKey = new Date().toISOString().split('T')[0];
          const warrantyDetails = `🛡️ ضمانات تقترب من الانتهاء (${newExpiringOrders.length})\n${newExpiringOrders.map((order: any) => `#${order.order_number} - ${order.customer_name} - ${getWarrantyStatus(order).text}`).join('\\n')}`;
          const sent = await sendSmartAlertOnce(`smart_warranty_${todayKey}`, 'ضمان يقترب من الانتهاء', warrantyDetails, {
            title: '🛡️ ضمانات تنتهي قريباً',
            message: warrantyDetails,
            data: { count: newExpiringOrders.length }
          });
          if (sent) startUrgentAlert();
        }

        // رادار نسب المصروفات في الفواتير المعتمدة، مع تجاهل القديم (أكثر من 3 أيام)
        const highExpenseSettlements = notDeleted.filter((order: any) => {
          const total = Number(order.total_amount) || 0;
          if (order.status !== 'completed' || !order.invoice_approved || total <= 0) return false;
          
          // حماية: لا ننبه عن أوردرات قديمة جداً (تجاوزت 3 أيام من تاريخ التسجيل)
          const orderAge = getDaysDifference(getOrderReferenceDate(order), order.status);
          if (orderAge > 3) return false;

          const partsPercent = ((Number(order.parts_cost) || 0) / total) * 100;
          const transportPercent = ((Number(order.transport_cost) || 0) / total) * 100;
          return partsPercent > 40 || transportPercent > 15;
        });
        const highExpenseIds = new Set<number>(highExpenseSettlements.map((order: any) => Number(order.id)));
        const newHighExpenseSettlements = highExpenseSettlements.filter((order: any) => !highExpenseAlertIdsRef.current.has(Number(order.id)));
        highExpenseAlertIdsRef.current = highExpenseIds;
        if (canEmitLiveAlerts) {
          for (const order of newHighExpenseSettlements) {
            const total = Number(order.total_amount) || 0;
            const partsPercent = ((Number(order.parts_cost) || 0) / total) * 100;
            const transportPercent = ((Number(order.transport_cost) || 0) / total) * 100;
            const expenseWarnings = [
              partsPercent > 40 ? `قطع الغيار ${partsPercent.toFixed(1)}% (الحد 40%)` : '',
              transportPercent > 15 ? `المواصلات ${transportPercent.toFixed(1)}% (الحد 15%)` : ''
            ].filter(Boolean).join('، ');
            const details = `⚠️ مصروفات مرتفعة بالنسبة لإجمالي الفاتورة\nالفني: ${order.technician || 'غير محدد'}\nالأوردر: ${order.order_number}\nالعميل: ${order.customer_name}\nإجمالي الفاتورة: ${total.toLocaleString()} ج.م\n${expenseWarnings}`;
            const sent = await sendSmartAlertOnce(`smart_high_expense_${order.id}`, 'مصروفات مرتفعة بالنسبة للفاتورة', details, {
              title: '⚠️ مصروفات مرتفعة بالنسبة للفاتورة',
              message: details,
              data: { order_id: order.id, total_amount: total, parts_percent: partsPercent, transport_percent: transportPercent }
            });
            if (sent) startUrgentAlert();
          }
        }

        // حصاد يومي للفنيين بعد الساعة 9 مساءً، يبدأ بعد baseline الصامت
      if (canEmitLiveAlerts && new Date().getHours() >= 21 && Array.isArray(technicians)) {
        const todayKey = new Date().toISOString().split('T')[0];
        for (const tech of technicians) {
            const techOrders = notDeleted.filter((order: any) => order.technician === tech.name);
            const todayOrders = techOrders.filter((order: any) => {
              const createdAt = getOrderCreatedAt(order);
              return createdAt && createdAt.toISOString().split('T')[0] === todayKey;
            });
            const completedToday = todayOrders.filter((order: any) => order.status === 'completed').length;
            const earningsToday = todayOrders.filter((order: any) => order.status === 'completed').reduce((sum: number, order: any) => sum + (Number(order.technician_share) || 0), 0);
            const summary = `📊 حصادك اليومي يا ${tech.name}\nأوردرات اليوم: ${todayOrders.length}\nالمكتمل: ${completedToday}\nمستحقاتك اليوم: ${earningsToday.toLocaleString()} ج.م\nالأوردرات المفتوحة: ${techOrders.filter((order: any) => ['pending', 'in-progress'].includes(order.status)).length}`;
            if (tech.id) {
              const summaryKey = `smart_daily_summary_${todayKey}_${tech.id}`;
              if (!localStorage.getItem(summaryKey)) {
                localStorage.setItem(summaryKey, new Date().toISOString());
                void sendExternalPush({ event: 'system_alert', title: '📊 حصادك اليومي', message: summary, targetUserIds: [`tech:${tech.id}`], data: { date: todayKey, technician: tech.name } });
              }
            }
          }
        }
      }
      // بعد تخزين baseline لا نعتبر البيانات القديمة أحداثاً جديدة في التحديث التالي
      alertBaselineReadyRef.current = true;
      loadedAllDashboardData = true;
    } catch (err) {
      console.error(err);
      if (!isAutoRefresh) window.setTimeout(() => { void fetchData(); }, 1500);
    } finally {
      if (requestId === latestFetchRequestRef.current) {
        setLoading(false);
        if (!isAutoRefresh && loadedAllDashboardData) setInitialLoadComplete(true);
      }
    }
  }, [userRole, isViewer]);

  const openManagerPickupReceipt = async (order: any) => {
    try {
      if (!parsePickupReceipt(order)) {
        const pickupRecord: PickupReceiptData = {
          type: 'full_device',
          partName: '',
          deposit: Number(order.deposit_amount) || 0,
          notes: '',
          photos: [],
          pickupDate: String(order.created_at || new Date().toISOString()),
          status: 'active'
        };
        const previousNotes = String(order.technician_notes || order.technician_note || '').trim();
        const marker = createPickupMarker(pickupRecord);
        const finalNotes = `${previousNotes}${previousNotes ? '\\n' : ''}${marker}`;
        const response = await fetch(`${supabaseUrl}/rest/v1/orders?id=eq.${order.id}`, {
          method: 'PATCH',
          headers: {
            ...(await authedHeaders())
          },
          body: JSON.stringify({ technician_notes: finalNotes, technician_note: finalNotes })
        });
        if (!response.ok) throw new Error(await response.text());
        await fetchData(true);
      }
      window.open(`/pickup-receipt?id=${order.id}`, '_blank');
    } catch (err) {
      console.error('فشل تجهيز إيصال السحب من لوحة المدير:', err);
      showToast('تعذر ربط إيصال السحب بالتتبع، حاول مرة أخرى', 'error');
    }
  };

  const applyRealtimeOrderUpdate = useCallback((incomingOrder: any, event: 'INSERT' | 'UPDATE' | 'DELETE') => {
    const incomingId = Number(incomingOrder?.id);
    if (!Number.isFinite(incomingId)) return;
    if (event === 'DELETE' || incomingOrder?.deleted_at) {
      setOrders((current) => current.filter((order) => Number(order.id) !== incomingId));
      setArchivedOrders((current) => current.filter((order) => Number(order.id) !== incomingId));
      return;
    }
    const isArchived = isOldAndShouldArchive(incomingOrder);
    if (isArchived) {
      setOrders((current) => current.filter((order) => Number(order.id) !== incomingId));
      setArchivedOrders((current) => [incomingOrder, ...current.filter((order) => Number(order.id) !== incomingId)]);
    } else {
      setArchivedOrders((current) => current.filter((order) => Number(order.id) !== incomingId));
      setOrders((current) => [incomingOrder, ...current.filter((order) => Number(order.id) !== incomingId)]);
    }
  }, []);

  useEffect(() => {
    void fetchCashBalance();
    fetchData();

    // ربط المدير ومدير العمليات بهوية ثابتة ووسوم OneSignal الموثوقة
    const { user: signedInUser } = readAuthSession();
    syncOneSignalIdentity(signedInUser, userRole);

    // نظام التحديث التلقائي (المراقب الذكي)
    const interval = setInterval(() => {
      // التحديث الدوري يقتصر على الأوردرات؛ الإشعارات تصل عبر Realtime.
      void fetchData(true);
    }, 45000);

    // اشتراك حي للأوردرات الجديدة لإصدار صوت تنبيه ملح للمدير
    console.log("🔔 Realtime subscription active for role:", userRole);
    const channel = supabase
      .channel('orders-audio-alert')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        const insertedOrder = payload.new as any;
        const insertedAt = new Date(insertedOrder?.created_at || 0).getTime();
        const isRecentInsert = Number.isFinite(insertedAt) && insertedAt > 0 && (Date.now() - insertedAt) <= 2 * 60 * 1000;
        if (!isRecentInsert) {
          console.log("ℹ️ Ignored stale realtime order insert", insertedOrder?.id);
          fetchData(true);
          return;
        }
        console.log("🆕 Recent new order detected via realtime!", payload);
        applyRealtimeOrderUpdate(insertedOrder, 'INSERT');
        const role = userRole?.toLowerCase() || '';
        if (role === 'admin' || role === 'manager') {
          startUrgentAlert();
        } else {
          playDing();
        }
        // تم تحديث الكارت محليًا؛ نترك التحديث الدوري لجلب أي حقول إضافية.
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, (payload) => {
        applyRealtimeOrderUpdate(payload.new as any, 'UPDATE');
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'orders' }, (payload) => {
        applyRealtimeOrderUpdate(payload.old as any, 'DELETE');
      })
      .subscribe((status) => {
        console.log("📡 Realtime status:", status);
      });

    // اشتراك حي لتنبيهات الأوردرات والتصفية والفواتير (Fallback)
    const alertChannel = supabase
      .channel('admin-operation-alerts')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, (payload) => {
        const notification = payload.new as any;
        const action = String(notification?.action || '');
        const isNewOrderOperation = action === 'new_order_alert' || action === 'new_order' || action === 'إضافة أوردر' || action.includes('أوردر جديد') || action.includes('طلب صيانة جديد');
        const isUrgentOperation = isNewOrderOperation || action === 'settlement_alert';
        const createdAt = new Date(notification?.created_at || 0).getTime();
        const isRecentNotification = Number.isFinite(createdAt) && createdAt > 0 && (Date.now() - createdAt) >= -30_000 && (Date.now() - createdAt) <= 2 * 60 * 1000;
        if (!isUrgentOperation || !isRecentNotification) {
          if (isUrgentOperation) console.log('ℹ️ Ignored stale operation notification', notification?.id);
          return;
        }
        console.log("🔔 Operation alert received!", payload);
        const role = userRole?.toLowerCase() || '';
        if (role === 'admin' || role === 'manager') {
          startUrgentAlert();
          fetchData();
          fetchNotifications();
          showToast(action === 'settlement_alert' ? '💰 تم تسجيل تصفية فاتورة جديدة' : '🆕 تم تسجيل أوردر جديد', 'info');
        }
      })
      .subscribe();

    // اشتراك تتبع المتواجدين حالياً
    const presenceChannel = supabase.channel('online-users');
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const presenceList = Object.values(state).flat() as any[];
        // قد يفتح المستخدم أكثر من تبويب/جهاز، لذلك نعرض كل مستخدم مرة واحدة فقط.
        const uniqueUsers = Array.from(
          new Map(
            presenceList.map((user: any) => [
              String(user.user_id ?? `${user.name ?? 'مستخدم'}:${user.role ?? ''}`),
              user,
            ])
          ).values()
        );
        setOnlineUsers(uniqueUsers);
      })
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
      supabase.removeChannel(alertChannel);
      supabase.removeChannel(presenceChannel);
    };
  }, [applyRealtimeOrderUpdate, fetchCashBalance, fetchData, fetchNotifications, userRole]);

  // وميض عنوان الصفحة عند وجود إنذار
  useEffect(() => {
    let interval: any;
    if (isUrgentAlert) {
      let show = true;
      interval = setInterval(() => {
        document.title = show ? "🚨 أوردر جديد! 🚨" : "HomeCare Dashboard";
        show = !show;
      }, 1000);
    } else {
      document.title = "HomeCare Dashboard";
    }
    return () => clearInterval(interval);
  }, [isUrgentAlert]);

  const calculateAmounts = (data: any) => {
    const total = parseFloat(String(data.total_amount || 0)) || 0;
    const parts = parseFloat(String(data.parts_cost || 0)) || 0;
    const transport = parseFloat(String(data.transport_cost || 0)) || 0;
    const net = total - parts - transport;
    const selectedTech = technicians.find(t => t.name === data.technician);
    const technicianPercent = selectedTech?.profit_percentage ?? 50;
    const technicianShare = Math.round((net * technicianPercent) / 100);
    const companyShare = net - technicianShare;
    return { ...data, net_amount: net, company_share: companyShare, technician_share: technicianShare };
  };

  useEffect(() => {
    if (formData.technician) setFormData(prev => calculateAmounts(prev));
  }, [technicians, formData.technician]);

  const calculateSettlementAmounts = (data: any, technicianName: string) => {
    const total = parseFloat(data.total_amount) || 0;
    const parts = parseFloat(data.parts_cost) || 0;
    const transport = parseFloat(data.transport_cost) || 0;
    const net = total - parts - transport;
    const selectedTech = technicians.find(t =>
      t.name === technicianName || t.username === technicianName ||
      t.name?.toLowerCase() === technicianName?.toLowerCase() ||
      t.username?.toLowerCase() === technicianName?.toLowerCase()
    );
    const technicianPercent = selectedTech?.profit_percentage ?? 50;
    const technicianShare = Math.round((net * technicianPercent) / 100);
    const companyShare = net - technicianShare;
    return { ...data, net_amount: net, technician_share: technicianShare, company_share: companyShare };
  };

  const handleAutoCancelStaleOrders = async () => {
    if (!canEditDelete()) return showToast('ليس لديك صلاحية', 'error');
    const now = Date.now();
    const staleLimit = 30 * 24 * 60 * 60 * 1000;
    const eligibleOrders = orders.filter((order: any) => {
      const status = String(order.status || '').toLowerCase();
      if (['completed', 'cancelled', 'returned'].includes(status)) return false;
      const lastActivityValue = order.updated_at || order.status_updated_at || order.last_updated_at || order.created_at || order.date;
      const lastActivity = new Date(String(lastActivityValue || '')).getTime();
      if (!Number.isFinite(lastActivity) || now - lastActivity < staleLimit) return false;
      const orderNumber = String(order.order_number || '').trim();
      const hasLedgerActivity = orderNumber && cashLedger.some((entry: any) => String(entry.order_number || '').trim() === orderNumber || String(entry.description || '').includes(orderNumber));
      const hasFinancialActivity = Boolean(order.is_paid) || Number(order.deposit_amount || 0) > 0 || Boolean(order.invoice_approved) || Boolean(order.invoice_date) || Boolean(order.parts_used) || hasLedgerActivity;
      return !hasFinancialActivity;
    });
    if (!eligibleOrders.length) return showToast('لا توجد أوردرات قديمة بلا معاملة مالية', 'info');
    const confirmed = window.confirm(`سيتم إلغاء ${eligibleOrders.length} أوردر مرّ عليها أكثر من 30 يومًا بلا تحديث أو معاملة مالية. هل تريد الاستمرار؟`);
    if (!confirmed) return;
    try {
      await Promise.all(eligibleOrders.map(async (order: any) => {
        const previousNote = String(order.technician_note || order.technician_notes || '').trim();
        const reason = 'إلغاء آلي: أكثر من 30 يومًا بلا تحديث أو معاملة مالية';
        const note = `${previousNote}${previousNote ? '\\n' : ''}[${reason}]`;
        await fetchAPI(`orders?id=eq.${order.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'cancelled', technician_note: note, technician_notes: note }) });
        await addAuditLog('إلغاء أوردر قديم بلا معاملة مالية', 'orders', order.id, order, { ...order, status: 'cancelled', technician_note: note }, currentUser?.name || 'المدير');
      }));
      showToast(`تم إلغاء ${eligibleOrders.length} أوردر قديم وتسجيل السبب`, 'success');
      await fetchData(true);
    } catch (error) {
      console.error('فشل إلغاء الأوردرات القديمة:', error);
      showToast('تعذر إلغاء بعض الأوردرات القديمة', 'error');
    }
  };

  const handleSettleChange = (field: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    const updated = { ...settleForm, [field]: numValue };
    const calculated = calculateSettlementAmounts(updated, selectedOrder?.technician);
    setSettleForm(calculated);
  };

  const submitSettlement = async () => {
    if (!selectedOrder) return;
    await updateOrderStatus(selectedOrder.id, 'completed', settleForm);
    setShowSettleModal(false);
    setSelectedOrder(null);
  };

  const handleFormChange = (field: string, value: any) => {
    if (field === 'device_type') { if (value === 'other') { setIsOtherDevice(true); setFormData({ ...formData, device_type: '' }); return; } else setIsOtherDevice(false); }
    if (field === 'brand') { if (value === 'other') { setIsOtherBrand(true); setFormData({ ...formData, brand: '' }); return; } else setIsOtherBrand(false); }
    const updated = { ...formData, [field]: value };
    setFormData(calculateAmounts(updated));
  };

  const sendWhatsAppToCustomer = (order: any, newStatus: string) => {
    if (isViewer) return;
    let statusMessage = "";
    switch (newStatus) {
      case 'in-progress': statusMessage = "🔧 تم بدء العمل على طلبك بواسطة الفني."; break;
      case 'inspected': statusMessage = "🔍 تمت زيارة الكشف وتشخيص العطل. تم تسجيل قيمة الكشف/الزيارة فقط، والإصلاح غير منفذ."; break;
      case 'completed': statusMessage = "✅ تم إكمال طلب الصيانة بنجاح. شكراً لثقتك بنا!"; break;
      case 'cancelled': statusMessage = "❌ تم إلغاء طلب الصيانة. للاستفسار، يرجى الاتصال بنا."; break;
      default: return;
    }
    const trackingUrl = `https://www.maintenanceguide.life/track/${order.public_token}`;
    const message = `📢 *تحديث هام بخصوص طلب الصيانة* 📢\n━━━━━━━━━━━━━━━━━━━━━━\n🔢 *رقم الطلب:* ${order.order_number}\n👤 *عزيزنا العميل:* ${order.customer_name}\n\n${statusMessage}\n\n📍 *يمكنك تتبع حالة طلبك مباشرة من هنا:*\n${trackingUrl}\n\n🌟 *شكراً لثقتكم في HomeCare Maintenance. نحن دائماً في خدمتكم.*`;
    openWhatsApp(order.phone, message);
  };

  const confirmCloseTechPicker = async () => {
    if (!closeTechPicker) return;
    const techName = closeTechChoice.trim();
    if (!techName) return showToast('اختر الفني أولاً', 'error');
    const order = [...orders, ...archivedOrders].find(o => o.id === closeTechPicker.id);
    if (!order) { setCloseTechPicker(null); return; }
    const pending = closeTechPicker;
    // نصيب الفني يُحسب من نسبة ملفه الشخصي (بدل 50% الافتراضية) إلا لو كان ربح الأوردر دخل الخزنة بالفعل.
    const moneyBase = { total_amount: order.total_amount, parts_cost: order.parts_cost, transport_cost: order.transport_cost, ...pending.extraData };
    const recalculated = (order.profit_added_to_cash || !(parseFloat(String(moneyBase.total_amount)) > 0)) ? {} : (() => {
      const calc = calculateSettlementAmounts(moneyBase, techName);
      return { net_amount: calc.net_amount, technician_share: calc.technician_share, company_share: calc.company_share };
    })();
    setCloseTechPicker(null);
    setCloseTechChoice('');
    await updateOrderStatus(pending.id, pending.newStatus, { ...pending.extraData, ...recalculated, technician: techName });
  };

  const updateOrderStatus = async (id: number, newStatus: string, extraData = {}) => {
    if (!canEditDelete()) return showToast("ليس لديك صلاحية", "error");
    const order = [...orders, ...archivedOrders].find(o => o.id === id);
    if (!order) return;
    const oldStatus = order.status;
    const closingTechnician = String((extraData as any)?.technician ?? order.technician ?? '').trim();
    if (['completed', 'inspected'].includes(newStatus) && !closingTechnician) {
      // لا يُغلق الأوردر بدون فني: نفتح نافذة اختيار الفني ونكمل الإغلاق بعد الاختيار فقط.
      setCloseTechChoice('');
      setCloseTechPicker({ id, newStatus, extraData });
      return;
    }
    try {
      if (['completed', 'inspected'].includes(oldStatus) && !['completed', 'inspected'].includes(newStatus) && order.profit_added_to_cash) await deleteOrderProfitFromCash(order);
      await fetchAPI(`orders?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ status: newStatus, ...extraData }) });
      await addNotification('تغيير حالة أوردر', `🔄 تم تغيير حالة أوردر ${order.customer_name} إلى ${newStatus}`);
      if (['completed', 'inspected'].includes(newStatus) && order.is_paid && !order.profit_added_to_cash) await addCompanyProfitToCash({ ...order, status: newStatus, ...extraData });
      sendWhatsAppToCustomer(order, newStatus);
      fetchData();

      showToast(`تم تحديث حالة الأوردر إلى ${newStatus}`, 'info');
    } catch (e) {
      console.error(e);
      showToast('تعذر تحديث الحالة', 'error');
    }
  };

  const handleReturnOrder = async () => {
    if (!selectedOrderForReturn || !returnReason.trim()) return;
    
    setIsSubmitting(true);
    try {
      // تم إزالة أي تعامل مع الخزنة بناءً على طلب المستخدم - الرصيد سيبقى كما هو
      const returnNote = `\n[⚠️ مرتجع صيانة: ${returnReason}]`;
      const updatedNote = `${selectedOrderForReturn.technician_note || ''}${returnNote}`;
      
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: 'returned', 
          technician_note: updatedNote,
          is_paid: false,
          profit_added_to_cash: false,
          invoice_approved: false
        })
        .eq('id', selectedOrderForReturn.id);

      if (error) throw error;

      // إرسال إشعار فوري للفني
      if (selectedOrderForReturn.technician) {
        void sendExternalPush({
          event: 'system_alert',
          title: '⚠️ تنبيه: أوردر مرتجع',
          message: `الفني ${selectedOrderForReturn.technician}: تم إعادة الأوردر رقم ${selectedOrderForReturn.order_number} كمرتجع. السبب: ${returnReason}`,
          targetTags: [{ key: 'tech_name', value: selectedOrderForReturn.technician }]
        });
      }

      showToast("تم إعادة الأوردر للفني وتعديل الحسابات بنجاح", "success");
      setShowReturnModal(false);
      setReturnReason("");
      fetchData();
    } catch (err) {
      console.error(err);
      showToast("تعذر إعادة الأوردر", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBatchConfirmPaid = async () => {
    if (!isAdmin) return showToast('اعتماد التحصيل متاح لمدير النظام فقط', 'error');
    const unpaidCompleted = filteredOrders.filter(isCollectionPending);
    if (unpaidCompleted.length === 0) return;
    
    if (!window.confirm(`هل أنت متأكد من اعتماد تحصيل عدد ${unpaidCompleted.length} أوردر دفعة واحدة؟ سيتم تصفير عداد التحصيل المعلق.`)) return;
    
    setIsSubmitting(true);
    try {
      const ids = unpaidCompleted.map(o => o.id);
      const { error } = await supabase
        .from('orders')
        .update({ is_paid: true })
        .in('id', ids);
        
      if (error) throw error;
      // الاعتماد الجماعي يجب أن ينشئ دخل الخزنة لكل أوردر، وليس تعديل is_paid فقط.
      for (const order of unpaidCompleted) {
        await addCompanyProfitToCash({ ...order, is_paid: true });
      }
      showToast(`تم اعتماد تحصيل ${ids.length} أوردر وإضافة دخلهم للخزنة بنجاح`, "success");
      fetchData();
    } catch (err) {
      console.error(err);
      showToast("تعذر اعتماد التحصيل الجماعي", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const hideOldManualCollections = async () => {
    if (!isAdmin) return showToast('هذا الإجراء متاح لمدير النظام فقط', 'error');
    const candidates = pendingCollectionOrders.filter(order => !isManualCollectionClosed(order));
    if (candidates.length === 0) return showToast('لا توجد أوردرات تحصيل ظاهرة للإخفاء', 'info');
    const confirmation = window.prompt(`سيتم إخفاء ${candidates.length} أوردر الظاهرة حالياً من قائمة التأكيد فقط، دون تعديل الخزنة أو تسجيل تحصيل جديد. اكتب: إخفاء التحصيل الظاهر`);
    if (confirmation?.trim() !== 'إخفاء التحصيل الظاهر') return showToast('تم إلغاء العملية للحماية', 'info');
    setIsSubmitting(true);
    try {
      await Promise.all(candidates.map(order => {
        const currentNote = String(order.technician_note || '').trim();
        return fetchAPI(`orders?id=eq.${order.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ technician_note: `${currentNote}${currentNote ? '\\n' : ''}${MANUAL_COLLECTION_CLOSED_MARKER} تم الإنهاء يدوياً` })
        });
      }));
      showToast(`تم إخفاء ${candidates.length} أوردر قديم من قائمة التحصيل`, 'success');
      await fetchData();
    } catch (err) {
      console.error(err);
      showToast('تعذر إخفاء بعض الأوردرات القديمة', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // الأوردرات اللي بتتقفل بالقاعدة الآلية (٣٠ يوم بدون نشاط) — إعادة الفتح في خطوة واحدة.
  const STALE_AUTO_CLOSE_MARKER = 'لا يوجد نشاط على الأوردر منذ ٣٠ يومًا — تم غلقها بواسطة مدير النظام';
  const isAutoClosedStaleOrder = (order: any) => ['cancelled', 'canceled'].includes(String(order?.status || '').toLowerCase())
    && String(order?.technician_note || '').includes(STALE_AUTO_CLOSE_MARKER);

  const reopenAutoClosedOrder = async (order: any) => {
    if (!canEditDelete()) return showToast('ليس لديك صلاحية', 'error');
    const cleanedNote = String(order.technician_note || '')
      .split('\n')
      .filter((line) => line.trim() !== STALE_AUTO_CLOSE_MARKER)
      .join('\n')
      .trim();
    try {
      await fetchAPI(`orders?id=eq.${order.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'pending', technician_note: cleanedNote || null })
      });
      void addAuditLog('إعادة فتح أوردر مغلق آليًا', 'orders', order.id, order, { ...order, status: 'pending', technician_note: cleanedNote || null }, currentUser?.name || 'مدير النظام');
      showToast('تمت إعادة فتح الأوردر', 'success');
      fetchData();
    } catch (err) {
      console.error(err);
      showToast('تعذر إعادة فتح الأوردر', 'error');
    }
  };

  const pingTechnician = async (techName: string) => {
    if (!techName || techName === '-' || techName === '') {
      showToast("يرجى تعيين فني أولاً", "error");
      return;
    }
    try {
      await addNotification('tech_ping', techName);

      // ✅ إرسال إشعار Push للفني لضمان وصول التنبيه حتى لو التطبيق مغلق
      const tech = technicians.find(t => t.name === techName);
      if (tech) {
        void sendExternalPush({
          event: 'system_alert',
          title: '🚨 تنبيه عاجل من الإدارة',
          message: `يرجى فتح البرنامج فوراً، المدير يحاول التواصل معك!`,
          targetUserIds: [`tech:${tech.id}`]
        });
      }

      showToast(`جاري تنبيه الفني ${techName}...`, 'success');
    } catch (err) { console.error(err); }
  };

  const confirmCompanyTransferReceipt = async (order: any) => {
    if (!isAdmin) return showToast('لا تملك صلاحية تأكيد استلام التحويل (للمدير العام فقط)', 'error');
    if (confirmingTransferId === order.id) return;
    const transfer = parseCompanyTransfer(order.technician_note);
    if (transfer?.status !== 'pending') return showToast('لا يوجد تحويل معلّق لهذا الأوردر', 'info');
    if (order.is_paid || order.profit_added_to_cash) return showToast('تم اعتماد هذا التحويل مسبقاً', 'info');

    setConfirmingTransferId(order.id);
    try {
      // نسجل التحصيل أولاً، ثم نستخدم المسار المالي الموجود لإضافة نصيب الشركة للخزنة.
      await fetchAPI(`orders?id=eq.${order.id}`, { method: 'PATCH', body: JSON.stringify({ is_paid: true }) });
      const addedToTreasury = await addCompanyProfitToCash({ ...order, company_share: Number(order.company_share) || 0, is_paid: true, profit_added_to_cash: false });
      if (!addedToTreasury) {
        await fetchAPI(`orders?id=eq.${order.id}`, { method: 'PATCH', body: JSON.stringify({ is_paid: false }) });
        return;
      }

      const confirmedNote = mergeCompanyTransferMarker(order.technician_note, {
        status: 'confirmed',
        amount: Number(transfer.amount ?? order.company_share) || 0,
        technician: transfer.technician || order.technician,
        at: new Date().toISOString()
      });
      await fetchAPI(`orders?id=eq.${order.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ technician_note: confirmedNote })
      });
      await addNotification('تأكيد استلام تحويل شركة', `✅ تم تأكيد استلام ${Number(transfer.amount ?? order.company_share).toLocaleString('ar-EG')} ج.م من الفني ${order.technician || 'غير محدد'} للأوردر ${order.order_number} وإضافتها إلى الخزنة`);

      const technician = technicians.find((tech: any) => tech.name === order.technician || tech.username === order.technician);
      if (technician?.id) {
        void sendExternalPush({
          event: 'system_alert',
          title: '✅ تم اعتماد تحويل نصيب الشركة',
          message: `تم تأكيد استلام ${Number(transfer.amount ?? order.company_share).toLocaleString('ar-EG')} ج.م للأوردر ${order.order_number}.`,
          targetUserIds: [`tech:${technician.id}`],
          data: { order_id: order.id, order_number: order.order_number, transfer_status: 'confirmed' }
        });
      }
      await fetchData();
      await fetchCashLedger();
      showToast('✅ تم تأكيد الاستلام وإضافة نصيب الشركة للخزنة', 'success');
    } catch (err) {
      console.error('فشل تأكيد تحويل الشركة:', err);
      showToast('تعذر تأكيد التحويل. لم يتم اعتماد العملية بالكامل.', 'error');
    } finally {
      setConfirmingTransferId(null);
    }
  };

  const togglePaidStatus = async (id: number, currentStatus: boolean) => {
    if (!isAdmin) return showToast("ليس لديك صلاحية التحصيل (للمدير العام فقط)", "error");
    const order = [...orders, ...archivedOrders].find(o => o.id === id);
    if (!order) return;
    const newPaidStatus = !currentStatus;
    try {
      if (!newPaidStatus && order.status === 'completed' && order.profit_added_to_cash) await deleteOrderProfitFromCash(order);
      await fetchAPI(`orders?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ is_paid: newPaidStatus }) });
      await addNotification('تحديث حالة الدفع', `✅ تم تحديث حالة تحصيل أوردر ${order.customer_name} إلى ${newPaidStatus ? 'تم التحصيل' : 'لم يتم التحصيل'}`);
      if (newPaidStatus && order.status === 'completed') {
        const existing = await fetchAPI(`cash_ledger?select=id&related_order_id=eq.${id}&type=eq.income`);
        const hasRealEntry = Array.isArray(existing) && existing.length > 0;
        if (!hasRealEntry) {
          await fetchAPI(`orders?id=eq.${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ profit_added_to_cash: false })
          });
          await addCompanyProfitToCash({ ...order, is_paid: true, profit_added_to_cash: false });
        }
      }
      fetchData(); fetchCashLedger();
      showToast(`تم ${newPaidStatus ? 'تحصيل' : 'إلغاء تحصيل'} الأوردر`, newPaidStatus ? 'success' : 'info');
    } catch (err) { console.error(err); }
  };

  const deleteOrder = async (id: number) => {
    if (!canEditDelete()) return showToast("ليس لديك صلاحية", "error");
    const order = orders.find(o => o.id === id);
    if (!order) return;
    const confirmation = prompt(
      `❗ حذف أوردر العميل: ${order.customer_name}\nرقم الأوردر: ${order.order_number}\n\nللتأكيد، اكتب كلمة "حذف" ثم اضغط OK.`
    );
    if (confirmation !== "حذف") {
      showToast("تم إلغاء الحذف", "info");
      return;
    }
    try {
      await fetchAPI(`orders?id=eq.${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ deleted_at: new Date().toISOString() })
      });
      await addNotification('حذف أوردر (ناعم)', `تم نقل أوردر ${order.customer_name} (رقم ${order.order_number}) إلى سلة المحذوفات`);
      fetchData();
      showToast('تم نقل الأوردر إلى سلة المحذوفات', 'error');
    } catch (err) { console.error(err); }
  };

  const permanentlyDeleteOrder = async (id: number) => {
    if (!canEditDelete()) return showToast("ليس لديك صلاحية", "error");
    const order = deletedOrders.find(o => o.id === id);
    if (!order) return;
    const confirmation = prompt(
      `⚠️ حذف نهائي لا يمكن التراجع عنه\n\nالعميل: ${order.customer_name}\nرقم الأوردر: ${order.order_number}\n\nاكتب "حذف نهائي" للتأكيد:`
    );
    if (confirmation !== "حذف نهائي") {
      showToast("تم إلغاء الحذف النهائي", "info");
      return;
    }
    try {
      await fetchAPI(`orders?id=eq.${id}`, { method: 'DELETE' });
      void addAuditLog('حذف نهائي', 'orders', id, order, null, currentUser?.name || 'المدير');
      await addNotification('حذف نهائي', `تم حذف أوردر ${order.customer_name} (رقم ${order.order_number}) نهائياً`);
      await fetchData();
      showToast('تم حذف الأوردر نهائياً', 'error');
    } catch (err) {
      console.error(err);
      showToast('تعذر تنفيذ الحذف النهائي', 'error');
    }
  };

  const permanentlyDeleteAllOrders = async () => {
    if (!canEditDelete()) return showToast("ليس لديك صلاحية", "error");
    if (deletedOrders.length === 0) return showToast("سلة المحذوفات فارغة", "info");
    const confirmation = prompt(
      `⚠️ تحذير شديد: سيتم حذف ${deletedOrders.length} أوردر نهائياً من قاعدة البيانات ولا يمكن استعادتها.\n\nاكتب "حذف الكل نهائياً" للتأكيد:`
    );
    if (confirmation !== "حذف الكل نهائياً") {
      showToast("تم إلغاء مسح سلة المحذوفات", "info");
      return;
    }
    try {
      await Promise.all(deletedOrders.map(order => fetchAPI(`orders?id=eq.${order.id}`, { method: 'DELETE' })));
      await addNotification('مسح سلة المحذوفات', `تم حذف ${deletedOrders.length} أوردر نهائياً`);
      await fetchData();
      showToast('تم مسح سلة المحذوفات نهائياً', 'error');
    } catch (err) {
      console.error(err);
      showToast('تعذر إكمال مسح سلة المحذوفات بالكامل', 'error');
      await fetchData();
    }
  };

  const restoreOrder = async (id: number) => {
    if (!canEditDelete()) return showToast("ليس لديك صلاحية", "error");
    const order = deletedOrders.find(o => o.id === id);
    if (!order) return;
    if (confirm(`استعادة أوردر ${order.customer_name} (${order.order_number})؟`)) {
      try {
        await fetchAPI(`orders?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ deleted_at: null }) });
        await addNotification('استعادة أوردر', `تم استعادة أوردر ${order.customer_name} (رقم ${order.order_number})`);
        fetchData();
        showToast('تمت الاستعادة بنجاح', 'success');
      } catch (err) { console.error(err); }
    }
  };

  const getTrackingUrl = (order: any) => `${window.location.origin}/track/${encodeURIComponent(String(order.public_token))}`;

  const sendTrackingLinkToCustomer = (order: any) => {
    const trackingUrl = getTrackingUrl(order);
    const message = `أ/ ${order.customer_name || 'العميل'}،

يمكنك متابعة حالة طلب الصيانة رقم ${order.order_number || order.id} من خلال الرابط التالي:
${trackingUrl}

مع تحيات Maintenance Guide`;
    sendWhatsApp(order.phone, message);
    setTrackingShareOrderId(null);
    showToast('✅ تم فتح واتساب برابط التتبع', 'success');
  };

  const copyTrackingLink = async (order: any) => {
    const trackingUrl = getTrackingUrl(order);
    try {
      await navigator.clipboard.writeText(trackingUrl);
      setCopiedId(order.id);
      setTimeout(() => setCopiedId(null), 2500);
      showToast('✅ تم نسخ رابط التتبع', 'success');
    } catch (err) {
      console.error('فشل نسخ رابط التتبع:', err);
      showToast('تعذر نسخ الرابط، حاول مرة أخرى', 'error');
    }
    setTrackingShareOrderId(null);
  };

  const copyOrderDetails = (order: any) => {
    if (isViewer) return showToast("ليس لديك صلاحية", "error");
    const text = `📋 *بيانات الأوردر* 📋\n━━━━━━━━━━━━━━━━━━━━━━\n🔢 *رقم الأوردر:* ${order.order_number}\n👤 *العميل:* ${order.customer_name}\n📞 *الهاتف:* ${order.phone}\n🔧 *الجهاز:* ${order.device_type} - ${order.brand}\n📍 *العنوان:* ${order.address || 'غير محدد'}\n📝 *المشكلة:* ${order.problem_description || 'لا توجد'}\n💰 *المبلغ:* ${order.total_amount} ج.م\n👨‍🔧 *الفني:* ${order.technician || 'غير معين'}\n━━━━━━━━━━━━━━━━━━━━━━`;
    navigator.clipboard.writeText(text);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2000);
    showToast("✅ تم نسخ بيانات الأوردر", "success");
  };

  const saveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditDelete()) return showToast("ليس لديك صلاحية", "error");
    if (isSubmitting) return;
    setIsSubmitting(true);
    const finalDevice = isOtherDevice ? customDevice : formData.device_type;
    const finalBrand = isOtherBrand ? customBrand : formData.brand;
      const activeRole = String(currentUser?.role || localStorage.getItem('userRole') || '').toLowerCase();
      const sourceLabel = activeRole === 'admin' ? 'مدير النظام' : activeRole === 'manager' ? 'مدير العمليات' : 'مدير النظام';
    const sourceMarker = `[مصدر التسجيل: ${editingOrder ? '' : sourceLabel}]`;
    const existingAdminNotes = removeFollowUpMarker(String((formData as any).admin_notes || '').replace(/\n?\[أرقام إضافية للعميل:\s*[^\]]+\]/g, '').trim());
    const cleanAdditionalPhones = additionalPhones.map((phone) => phone.trim()).filter(Boolean).filter((phone, index, phones) => phones.indexOf(phone) === index && phone !== String(formData.phone || '').trim());
    const additionalPhonesMarker = cleanAdditionalPhones.length ? `\n[أرقام إضافية للعميل: ${cleanAdditionalPhones.join(' | ')}]` : '';
    const baseNotes = existingAdminNotes || (!editingOrder ? sourceMarker : '');
    const warrantyValueForNotes = String((formData as any).warranty_period || '');
    const adminNotesWithSource = setWarrantyReasonMarker(`${baseNotes}${additionalPhonesMarker}${buildFollowUpMarker(followUpForm)}`, warrantyValueForNotes.includes('بدون') ? managerWarrantyReason : '').trim();
    const orderToSave: any = { ...formData, device_type: finalDevice, brand: finalBrand, admin_notes: adminNotesWithSource, order_number: editingOrder ? editingOrder.order_number : `MG-${Date.now()}` };
    try {
      if (editingOrder && ['completed', 'inspected'].includes(String(orderToSave.status)) && !String(orderToSave.technician || '').trim()
        && !['completed', 'inspected'].includes(String([...orders, ...archivedOrders].find(o => o.id === editingOrder.id)?.status || ''))) {
        showToast('⚠️ اختر الفني من خانة الفني أولاً قبل إغلاق الأوردر. لم يتم الحفظ.', 'error');
        setIsSubmitting(false);
        return;
      }
      if (editingOrder) {
        const oldOrder = [...orders, ...archivedOrders].find(o => o.id === editingOrder.id);
        if (oldOrder?.status === 'completed' && oldOrder?.is_paid && oldOrder?.profit_added_to_cash) await deleteOrderProfitFromCash(oldOrder);
        await fetchAPI(`orders?id=eq.${editingOrder.id}`, { method: 'PATCH', body: JSON.stringify(orderToSave) });
        void addAuditLog('تعديل أوردر', 'orders', editingOrder.id, oldOrder || {}, orderToSave, currentUser?.name || 'المدير');
        await addNotification('تعديل أوردر', `تم تعديل أوردر ${formData.customer_name}`);
        const technicianChanged = String(oldOrder?.technician || '').trim().toLowerCase() !== String(orderToSave.technician || '').trim().toLowerCase();
        if (technicianChanged && orderToSave.technician) sendTechnicianAssignmentToCustomer({ ...orderToSave, id: editingOrder.id }, orderToSave.technician);

        if (orderToSave.technician) {
          const tech = findTechnicianByIdentity(technicians, orderToSave.technician);
          if (tech && tech.phone) {
            const techMsg = `📝 *تحديث بيانات الأوردر* 📝\n━━━━━━━━━━━━━━━━━━━━━━\n👤 *العميل:* ${formData.customer_name}\n🔧 *الجهاز:* ${finalDevice}\n📍 *العنوان:* ${formData.address}\n📌 تم تحديث البيانات، يرجى المراجعة.`;
            notifyTechnician(tech.phone, tech.name, techMsg);
            void sendExternalPush({
              event: 'technician_assigned',
              title: '🔧 تم تحديث أوردر مكلّف به',
              message: techMsg,
              targetUserIds: [`tech:${tech.id}`],
              data: { order_number: orderToSave.order_number }
            });
          }
        }

        if (orderToSave.status === 'completed' && orderToSave.is_paid && !orderToSave.profit_added_to_cash) await addCompanyProfitToCash({ ...orderToSave, id: editingOrder.id });
        showToast('تم تعديل الأوردر بنجاح', 'success');
      } else {
                const savedOrderResult = await fetchAPI('orders', { method: 'POST', body: JSON.stringify(orderToSave) });
        if (savedOrderResult === null) throw new Error('تعذر حفظ الأوردر بسبب مشكلة اتصال');
        // التنبيه لا ينتظر أي طلب فرعي؛ يجب أن يبدأ فور نجاح حفظ الأوردر.
        startUrgentAlert();
        void addNotification('new_order_alert', `تم إضافة أوردر جديد للعميل ${formData.customer_name} — ${orderToSave.order_number}`);
        const adminMsg = `🆕 *إشعار: طلب صيانة جديد* 🆕\n━━━━━━━━━━━━━━━━━━━━━━\n🔢 *رقم الطلب:* ${orderToSave.order_number}\n👤 *العميل:* ${formData.customer_name}\n📱 *الهاتف:* ${formData.phone}\n🔧 *الجهاز:* ${finalDevice} - ${finalBrand}\n📍 *العنوان:* ${formData.address}\n👨‍🔧 *الفني:* ${orderToSave.technician || 'غير معين'}\n📝 *المشكلة:* ${formData.problem_description || 'لا يوجد وصف'}\n━━━━━━━━━━━━━━━━━━━━━━`;
        notifyAdmin(adminMsg);
        const pushResult = await sendExternalPush({
          event: 'new_order',
          title: '🆕 أوردر جديد',
          message: adminMsg,
          // استهداف مباشر للحسابين الإداريين حتى لا يعتمد الإرسال على وسوم OneSignal القديمة.
          targetUserIds: ['staff:admin:1', 'staff:manager:5'],
          data: { order_number: orderToSave.order_number }
        });
        if (!pushResult.ok) {
          console.warn('New order push failed:', pushResult.error);
          showToast(`تم حفظ الأوردر والتنبيه الداخلي، لكن فشل Push: ${pushResult.error || 'خطأ غير معروف'}`, 'error');
        }

        if (orderToSave.technician) {
          const tech = findTechnicianByIdentity(technicians, orderToSave.technician);
          if (tech && tech.phone) {
            const techMsg = `🔧 *تنبيه: أوردر جديد لك* 🔧\n━━━━━━━━━━━━━━━━━━━━━━\n🔢 *رقم الطلب:* ${orderToSave.order_number}\n👤 *العميل:* ${formData.customer_name}\n🔧 *الجهاز:* ${finalDevice}\n📍 *العنوان:* ${formData.address}\n📌 يرجى مراجعة التفاصيل في بوابتك الخاصة.`;
            notifyTechnician(tech.phone, tech.name, techMsg);
            void sendExternalPush({
              event: 'technician_assigned',
              title: '🔧 تم تعيين أوردر جديد لك',
              message: techMsg,
              targetUserIds: [`tech:${tech.id}`],
              data: { order_number: orderToSave.order_number }
            });
          }
        }

        showToast('تم إضافة الأوردر بنجاح', 'success');
        if (orderToSave.technician) sendTechnicianAssignmentToCustomer(orderToSave, orderToSave.technician);
        else sendWhatsAppToCustomerOnCreate(orderToSave);
      }
      setShowOrderModal(false); setEditingOrder(null);
      setFormData({ customer_name: '', phone: '', device_type: '', address: '', brand: '', problem_description: '', technician: '', status: 'pending', total_amount: 0, parts_cost: 0, transport_cost: 0, net_amount: 0, company_share: 0, technician_share: 0, is_paid: false, invoice_approved: false, warranty_period: '6 أشهر', invoice_date: new Date().toISOString().split('T')[0], parts_used: '', date: new Date().toLocaleDateString("ar-EG") });
      setAdditionalPhones([]);
      setFollowUpForm({ ...EMPTY_FOLLOW_UP });
      setIsOtherDevice(false); setIsOtherBrand(false); setCustomDevice(''); setCustomBrand('');
      fetchData();
    } catch (err) { console.error(err); showToast("حدث خطأ أثناء الحفظ", "error"); } finally { setIsSubmitting(false); }
  };

  const updateAllPendingOrdersProfit = async (technicianName: string, newPercentage: number) => {
    if (!canManageTechnicians) return showToast("مدير العمليات لا يملك صلاحية تعديل بيانات الفنيين أو نسبهم", "error");
    if (!confirm(`هل تريد تحديث نسب الأرباح لجميع الأوردرات غير المكتملة للفني "${technicianName}" إلى ${newPercentage}%؟`)) return;
    const pendingOrders = orders.filter(o => o.technician === technicianName && o.status !== 'completed');
    if (pendingOrders.length === 0) { showToast("لا توجد أوردرات معلقة لتحديثها", "info"); return; }
    let updatedCount = 0;
    for (const order of pendingOrders) {
      const net = order.net_amount;
      const newTechnicianShare = Math.round((net * newPercentage) / 100);
      const newCompanyShare = net - newTechnicianShare;
      await fetchAPI(`orders?id=eq.${order.id}`, { method: 'PATCH', body: JSON.stringify({ technician_share: newTechnicianShare, company_share: newCompanyShare }) });
      updatedCount++;
    }
    await addNotification('تحديث نسب أرباح الفني', `تم تحديث نسب أرباح ${updatedCount} أوردر للفني ${technicianName} إلى ${newPercentage}%`);
    fetchData();
    showToast(`تم تحديث ${updatedCount} أوردر`, 'success');
  };

  const saveTechnician = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageTechnicians) return showToast("مدير العمليات لا يملك صلاحية تعديل الفنيين", "error");

    // 🛡️ حماية من التكرار
    const isDuplicate = !editingTech && technicians.some(t =>
      t.name.toLowerCase() === techForm.name.toLowerCase() ||
      (techForm.username && t.username?.toLowerCase() === techForm.username.toLowerCase())
    );
    if (isDuplicate) return showToast("⚠️ هذا الفني موجود بالفعل بنفس الاسم", "error");

    const oldTech = editingTech ? technicians.find(t => t.id === editingTech.id) : null;
    const percentageChanged = oldTech && oldTech.profit_percentage !== techForm.profit_percentage;
    try {
      if (editingTech) {
        // Post-flip: password+username are auth-owned (see user editor above).
        const { password: techPw, username: _t0, ...techFormRest } = techForm as any;
        const techBody = { ...techFormRest, profit_percentage: techForm.profit_percentage };
        await fetchAPI(`technicians?id=eq.${editingTech.id}`, { method: 'PATCH', body: JSON.stringify(techBody) });
        if (techPw) {
          const { error: pwErr } = await supabase.rpc('manager_set_staff_password', {
            p_context: 't', p_username: editingTech.username, p_new_password: techPw
          });
          if (pwErr) throw new Error(pwErr.message);
        }
        await addNotification('تعديل فني', `تم تعديل بيانات الفني ${techForm.name}`);
        if (percentageChanged && confirm(`هل تريد تحديث الأوردرات غير المكتملة للفني "${techForm.name}" لتطبيق النسبة الجديدة (${techForm.profit_percentage}%)؟`)) await updateAllPendingOrdersProfit(techForm.name, techForm.profit_percentage);
      } else {
        const { error: createErr } = await supabase.rpc('manager_create_staff', {
          p_username: techForm.username, p_name: techForm.name, p_password: techForm.password,
          p_role: 'tech', p_phone: techForm.phone || null, p_is_active: techForm.is_active
        });
        if (createErr) throw new Error(createErr.message);
        const createdTechs = await fetchAPI(`technicians?username=eq.${encodeURIComponent(techForm.username)}`);
        if (createdTechs && createdTechs.length > 0) {
          await fetchAPI(`technicians?id=eq.${createdTechs[0].id}`, { method: 'PATCH', body: JSON.stringify({ specialization: techForm.specialization, profit_percentage: techForm.profit_percentage }) });
        }
        await addNotification('إضافة فني', `تم إضافة فني جديد: ${techForm.name}`);
      }
      setShowTechModal(false); setEditingTech(null);
      setTechForm({ name: '', phone: '', specialization: '', is_active: true, username: '', password: '', profit_percentage: 50 });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const deleteTechnician = async (id: number, name: string) => {
    if (!canManageTechnicians) return showToast("مدير العمليات لا يملك صلاحية حذف الفنيين", "error");
    if (confirm(`حذف الفني ${name}؟`)) {
      await fetchAPI(`technicians?id=eq.${id}`, { method: 'DELETE' });
      await addNotification('حذف فني', `تم حذف الفني ${name}`);
      fetchData();
    }
  };

  const toggleTechnicianActive = async (tech: any) => {
    if (!canManageTechnicians) return showToast("مدير العمليات لا يملك صلاحية تعديل الفنيين", "error");
    const nextIsActive = tech.is_active === false;
    const techResult = await fetchAPI(`technicians?id=eq.${tech.id}`, { method: 'PATCH', body: JSON.stringify({ is_active: nextIsActive }) });
    if (techResult === null) return showToast("❌ تعذر تحديث حالة الفني", "error");
    const technicianSynced = await syncTechnicianLoginStatus({ ...tech, role: 'tech' }, nextIsActive);
    if (!technicianSynced) return showToast("⚠️ تم تحديث الفني لكن تعذر مزامنة حساب الدخول", "error");
    await addNotification('تغيير حالة فني', `تم ${nextIsActive ? 'تفعيل' : 'تعطيل'} الفني ${tech.name}`);
    fetchData();
  };

  const copyTechLink = async (tech: any) => {
    const loginUrl = `${window.location.origin}/login`;
    const message = `🔧 *بيانات الدخول الرسمية - بوابة الفنيين* 🔧\n━━━━━━━━━━━━━━━━━━━━━━\n👤 *الفني:* ${tech.name}\n🔗 *رابط الدخول:* ${loginUrl}\n👤 *اسم المستخدم:* ${tech.username || tech.name}\n🔑 *كلمة المرور:* ${tech.password || '— غير قابلة للعرض؛ عيّن كلمة مرور جديدة من صفحة تعديل الفني أولاً —'}\n━━━━━━━━━━━━━━━━━━━━━━\n\n📖 *دليل البدء السريع:*\n1️⃣ افتح الرابط واختر دور "🔧 الفني".\n2️⃣ سجل دخولك بالبيانات أعلاه.\n3️⃣ ابدأ بمتابعة الأوردرات الموكلة إليك فوراً.\n\n✨ *HomeCare Team - معاً للقمة* ✨`;
    await navigator.clipboard.writeText(message);
    setCopiedId(tech.id);
    setTimeout(() => setCopiedId(null), 3000);
    showToast("✅ تم نسخ رابط دخول الفني", "success");
  };

  const sendOldOrdersReminderToTechnician = async (tech: any) => {
    if (!['admin', 'manager'].includes(userRole?.toLowerCase() || '')) {
      return showToast('لا تملك صلاحية إرسال تنبيه للفني', 'error');
    }
    if (!tech?.phone) return showToast(`لا يوجد رقم واتساب مسجل للفني ${tech?.name || ''}`, 'error');

    const openOrders = getOpenOrdersForTechnician(tech);
    const oldOrders = openOrders.filter((order: any) => order.ageDays > 2).sort((a: any, b: any) => b.ageDays - a.ageDays);
    if (oldOrders.length === 0) {
      return showToast(openOrders.length > 0
        ? `لدى ${tech.name} ${openOrders.length} أوردر مفتوح، لكنها لم تتجاوز يومين بعد`
        : `لا توجد أوردرات مفتوحة مسجلة باسم ${tech.name}`, 'info');
    }

    const statusLabels: Record<string, string> = {
      pending: 'انتظار',
      'in-progress': 'قيد التنفيذ',
      in_progress: 'قيد التنفيذ',
      deferred: 'مؤجل'
    };
    const orderLines = oldOrders.map((order: any, index: number) =>
      `${index + 1}) ${String(order.customer_name || '').trim() || 'عميل'} - ${String(order.device_type || '').trim() || 'جهاز'} - رقم ${String(order.order_number || order.id).slice(-6)} (${statusLabels[order.status] || order.status}، ${order.ageDays} يوم)`
    ).join('\n');
    const message = `أهلاً ${tech.name}،\nعايز تحديث موقف الأوردرات دي النهاردة (تم / مؤجل وسببه / العميل مردش / ملغي):\n\n${orderLines}\n\nافتح بوابتك وحدّد موقف كل أوردر بضغطة:\n${window.location.origin}/tech-portal\n\nأو ابعتلي الموقف هنا. شكرًا.`;
    const pushMessage = `لديك ${oldOrders.length} أوردر قديم مفتوح. يرجى مراجعتها وإغلاقها أو تحديث حالتها فوراً.`;
    void sendExternalPush({
      event: 'system_alert',
      title: '🚨 إجراء عاجل: إغلاق الأوردرات القديمة',
      message: pushMessage,
      targetUserIds: tech.id ? [`tech:${tech.id}`] : undefined,
      data: { technician: tech.name, old_orders_count: oldOrders.length, order_numbers: oldOrders.map((order: any) => order.order_number).join(', ') }
    });
    
    // v3.8.7: تفعيل فتح واتساب فعلياً للفني
    openWhatsApp(tech.phone, message);
    
    await addNotification('تنبيه إغلاق أوردرات قديمة', `تم إرسال تنبيه واتساب للفني ${tech.name} بخصوص ${oldOrders.length} أوردر مفتوح قديم: ${oldOrders.map((order: any) => order.order_number).join(', ')}`);
    showToast(`✅ تم فتح واتساب وإرسال التنبيه للفني ${tech.name}`, 'success');
  };

  const printAndSendInvoice = async (order: any) => {
    if (!canEditDelete()) return showToast("ليس لديك صلاحية", "error");
    const parts = prompt("✏️ قطع الغيار المستخدمة", "لا توجد") || "لا توجد";
    const warranty = prompt("🛡️ فترة الضمان", "6 أشهر") || "6 أشهر";
    if (!order.phone) return showToast("ليس لديك صلاحية", "error");

    const beforeInvoice = { invoice_approved: order.invoice_approved, warranty_period: order.warranty_period, parts_used: order.parts_used, invoice_date: order.invoice_date };
    const afterInvoice = { invoice_approved: true, warranty_period: warranty, parts_used: parts, invoice_date: new Date().toISOString().split('T')[0] };
    await fetchAPI(`orders?id=eq.${order.id}`, { method: 'PATCH', body: JSON.stringify(afterInvoice) });
    void addAuditLog('اعتماد فاتورة', 'orders', order.id, beforeInvoice, afterInvoice, currentUser?.name || 'المدير');
    await addNotification('اعتماد فاتورة', `تم اعتماد فاتورة ${order.customer_name} مع ضمان ${warranty}`);
    window.open(invoiceHref(order), '_blank');
    invoiceService.sendInvoiceViaWhatsApp({
      id: order.id.toString(), orderNumber: order.order_number, customerName: order.customer_name, phone: order.phone,
      device: order.device_type, brand: order.brand, problem: order.problem_description || 'غير محددة',
      totalAmount: order.total_amount, warranty: warranty, date: new Date().toLocaleDateString('ar-EG'),
      address: order.address, partsUsed: parts, technicianName: order.technician
    });
    showToast("✅ تم اعتماد وإرسال الفاتورة", "success");
    fetchData();
  };

  const markNotificationRead = (id: number) => {
    setReadNotificationIds(previous => {
      const next = new Set(previous);
      next.add(id);
      try { localStorage.setItem('mg_read_notification_ids', JSON.stringify(Array.from(next).slice(-1000))); } catch { /* storage unavailable */ }
      return next;
    });
  };
  const markAllNotificationsRead = () => {
    const ids = notifications.filter(n => (notifView === 'action') === isActionableNotification(n)).map(n => Number(n.id)).filter(id => Number.isFinite(id));
    setReadNotificationIds(previous => {
      const next = new Set(previous);
      ids.forEach(id => next.add(id));
      try { localStorage.setItem('mg_read_notification_ids', JSON.stringify(Array.from(next).slice(-1000))); } catch { /* storage unavailable */ }
      return next;
    });
  };
  const openNotificationTarget = (notif: any) => {
    if (notif?.id != null) markNotificationRead(Number(notif.id));
    const details = String(notif?.details || '');
    const explicitOrderNumber = String(
      notif?.order_number || notif?.orderNumber || notif?.data?.order_number || notif?.metadata?.order_number || ''
    ).trim();
    const orderTokens = [
      explicitOrderNumber,
      ...(details.match(/MG-\d{3,}|(?:الأوردر|الأوردر رقم|طلب)[:\s-]*\d{3,}/gi) || [])
    ].filter(Boolean);
    const targetOrder = [...orders, ...archivedOrders, ...deletedOrders].find((order) => {
      if (notif?.order_id && String(order.id) === String(notif.order_id)) return true;
      const orderValue = String(order.order_number || '').toLowerCase();
      return orderTokens.some((token) => {
        const normalized = String(token).replace(/.*?(MG-\d{3,}|\d{3,})/i, '$1').toLowerCase();
        return orderValue === normalized || orderValue.endsWith(normalized) || normalized.endsWith(orderValue.replace(/^mg-/, ''));
      });
    });
    const orderNumber = explicitOrderNumber || orderTokens[0] || '';

    if (!targetOrder) {
      setActiveTab('orders');
      if (orderNumber) setSearchTerm(orderNumber);
      showToast(orderNumber ? `تم فتح قائمة الأوردر للبحث عن ${orderNumber}` : 'هذا الإشعار لا يحتوي على رقم أوردر مرتبط', 'info');
      return;
    }

    stopUrgentAlert();
    setActiveTab('orders');
    setEditingOrder(targetOrder);
    setFormData(targetOrder);
    setFormStep(1);
    setShowOrderModal(true);
    showToast(`تم فتح الحدث: ${notif.action || 'نشاط فني'} — ${targetOrder.order_number}`, 'success');
  };

  const deleteNotification = async (id: number) => {
    if (userRole !== 'admin') return showToast("ليس لديك صلاحية", "error");
    const notification = notifications.find((item) => item.id === id);
    if (notification?.action === 'تقييم عميل') {
      return showToast("لا يمكن حذف تقييمات العملاء من سجل الإشعارات حفاظاً على التقارير", "error");
    }
    await fetchAPI(`notifications?id=eq.${id}`, { method: 'DELETE' });
    fetchNotifications();
  };
  const deleteAllNotifications = async () => {
    if (userRole !== 'admin') return showToast("ليس لديك صلاحية", "error");
    if (confirm('هل أنت متأكد من حذف جميع الإشعارات نهائياً؟')) {
      try {
        // ✅ مسح الإشعارات التشغيلية فقط مع الحفاظ على تقييمات العملاء للأرشيف والتقارير.
        const feedbackAction = encodeURIComponent('تقييم عميل');
        const chatAction = encodeURIComponent('employee_chat');
        await fetchAPI(`notifications?action=neq.${feedbackAction}&action=neq.${chatAction}`, { method: 'DELETE' });
        showToast("✅ تم مسح الإشعارات التشغيلية مع الحفاظ على تقييمات العملاء", "success");
        fetchNotifications();
      } catch (err) {
        console.error(err);
        showToast("❌ حدث خطأ أثناء مسح الإشعارات", "error");
      }
    }
  };
  const clearFilters = () => { setQuickFilter(''); setFocusedPriorityOrderId(null); setPendingPriorityOrderId(null); setSearchTerm(''); setFilterStatus('live'); setFilterTechnician(''); setFilterDeviceType(''); setFilterDateFrom(''); setFilterDateTo(''); setFilterDelay('all'); setFilterWarranty('all'); };

  // علامة صريحة للأوردرات التي تم إنهاء تحصيلها يدوياً خارج البرنامج.
  const MANUAL_COLLECTION_CLOSED_MARKER = '[COLLECTION_MANUAL_CLOSED]';
  const isManualCollectionClosed = (order: any) => String(order.technician_note || '').includes(MANUAL_COLLECTION_CLOSED_MARKER);
  // الكشف يعني زيارة وتشخيصاً مدفوعاً عند رفض الإصلاح، ولذلك يخضع للتحصيل مثل المكتمل دون اعتباره إصلاحاً منفذاً.
  const isCollectionPending = (order: any) => ['completed', 'inspected'].includes(order.status) && !order.is_paid && !isManualCollectionClosed(order);
  // الأوردرات النشطة فقط تدخل دورة العرض والترتيب؛ الأرشيف له تبويب وقائمة مستقلة.
  const dateFilteredOrders = [...orders].filter(o => {
    if (deferredSearchTerm) {
      const searchLower = deferredSearchTerm.toLowerCase();
      const matchesName = o.customer_name?.toLowerCase().includes(searchLower);
      const matchesPhone = !!o.phone && (o.phone.includes(deferredSearchTerm) || matchesAnyOrderQuery({ phone: o.phone }, deferredSearchTerm));
      const matchesOrderNum = String(o.order_number).includes(deferredSearchTerm);
      if (!matchesName && !matchesPhone && !matchesOrderNum) return false;
    }

    if (filterTechnician === '__NONE__') {
      if (o.technician && o.technician !== '-' && o.technician !== '') return false;
    } else if (filterTechnician && o.technician !== filterTechnician) {
      return false;
    }

    if (filterDeviceType && o.device_type !== filterDeviceType) return false;

    if (filterDateFrom) {
      const oDate = o.created_at ? o.created_at.split('T')[0] : o.date;
      if (oDate < filterDateFrom) return false;
    }
    if (filterDateTo) {
      const oDate = o.created_at ? o.created_at.split('T')[0] : o.date;
      if (oDate > filterDateTo) return false;
    }

    if (filterDelay === 'delayed' && !isDelayed(o)) return false;
    if (quickFilter === 'due') {
      if (['completed', 'cancelled', 'canceled'].includes(String(o.status || '').toLowerCase())) return false;
      const dueDate = getFollowUpData(o.admin_notes).followUpDate;
      if (!(dueDate && dueDate <= getEgyptTodayString())) return false;
    }
    if (quickFilter === 'transfer' && !(isCollectionPending(o) && parseCompanyTransfer(o.technician_note)?.status === 'pending')) return false;

    if (filterWarranty !== 'all') {
      const warrantyInfo = getWarrantyStatus(o);
      if (filterWarranty === 'active' && warrantyInfo.status !== 'active') return false;
      if (filterWarranty === 'expired' && warrantyInfo.status !== 'expired') return false;
      if (filterWarranty === 'expiring' && warrantyInfo.status !== 'expiring') return false;
    }

    return true;
  });

  const allFilteredOrders = dateFilteredOrders.filter(o => {
    // الضغط على رقم المرحلة يعرض الأوردرات المفتوحة التابعة لها فقط؛ الأرشيف لا يدخل هنا.
    if (filterOperationStage) {
      if (['completed', 'cancelled', 'canceled'].includes(String(o.status || '').toLowerCase())) return false;
      return filterOperationStage === '__unclassified__' ? !getFollowUpData(o.admin_notes).stage : getFollowUpData(o.admin_notes).stage === filterOperationStage;
    }
    // الأرشفة تُحسم قبل هذه المرحلة في fetchData و realtime، لذلك لا يوجد فلتر زمني ثانٍ يغيّر ترتيب العرض.
    // ✅ إخفاء الملغي تماماً من العرض العام (Live/All) إلا إذا تم اختياره صراحة
    if ((filterStatus === 'live' || filterStatus === 'all') && (o.status === 'cancelled' || o.status === 'canceled')) return false;

    // عند فتح كارت فني، نعرض أوردراته المفتوحة فقط؛ المكتمل يبقى في الأرشيف أو عند اختياره صراحة.
    if (filterStatus === 'live' && filterTechnician && filterTechnician !== '__NONE__' && o.status === 'completed') return false;

    // وضع التركيز المباشر (الافتراضي)
    if (filterStatus === 'live') {
      // كل أوردر مكتمل غير محصل يظهر في وضع التركيز ليصل للمدير أولاً.
      if (isCollectionPending(o)) return true;
      // دائماً أظهر الأوردرات المثبتة
      if (pinnedOrderIds.has(o.id)) return true;
      
      // أظهر فقط الأوردرات النشطة (انتظار، تنفيذ، مرتجع، بدون فني)
      const isLive = (o.status === 'in-progress' || o.status === 'in_progress' || o.status === 'pending' || o.status === 'returned' || !o.technician || o.technician === '-' || o.technician === '');

      // أي فلتر إضافي يستدعي فقط النتائج المطابقة بعد تطبيق البحث والفترة والفني والجهاز.
      if (deferredSearchTerm || filterTechnician || filterDateFrom || filterDateTo || filterDeviceType || filterDelay !== 'all' || quickFilter !== '' || filterWarranty !== 'all') return true;
      
      return isLive;
    }

    if (filterStatus === '__UNPAID__') {
      if (o.status !== 'completed' || o.is_paid) return false;
      return true;
    } else if (filterStatus !== 'all' && o.status !== filterStatus) {
      return false;
    }

    // عند «جميع الحالات» أو وضع التركيز نعرض التحصيل المعلق حتى لو كان المكتمل مخفياً افتراضياً.
    if (isCollectionPending(o) && (filterStatus === 'all' || filterStatus === 'live')) return true;
    if (o.status === 'completed' && filterStatus !== 'completed') return showCompletedOrders;
    if (filterStatus !== 'all' || filterTechnician || filterDeviceType || filterDateFrom || filterDateTo || filterDelay !== 'all' || quickFilter !== '' || filterWarranty !== 'all' || deferredSearchTerm) return true;
    return (o.status === 'in-progress' || o.status === 'pending' || o.status === 'returned' || !o.technician || o.technician === '-' || o.technician === '');
  });

  const getOrderSourceLabel = (order: any) => {
    const noteSources = [order?.admin_notes, order?.notes, order?.registration_notes, order?.source_note]
      .map(value => String(value || ''))
      .filter(Boolean);
    for (const notes of noteSources) {
      const source = notes.match(/(?:مصدر التسجيل|سجل بواسطة|مسجل بواسطة)\s*:\s*([^\]\n]+)/i)?.[1]?.trim();
      if (source) return source;
    }
    if (order?.created_by_role === 'admin') return 'مدير النظام';
    if (order?.created_by_role === 'manager') return 'مدير العمليات';
    if (order?.created_by_role === 'customer') return 'عميل';
    return 'أوردر قديم — المصدر غير محفوظ';
  };
  const getOrderActivityTime = (order: any) => {
    const candidates = [
      order.updated_at,
      order.updatedAt,
      order.last_action_at,
      order.completed_at,
      order.created_at,
      order.createdAt,
      order.date,
    ];
    for (const value of candidates) {
      if (!value) continue;
      const parsed = parseOrderDate(value)?.getTime() ?? new Date(value).getTime();
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
    return 0;
  };
  const getOrderCreatedTime = (order: any) => {
    const value = getOrderReferenceDate(order);
    const parsed = parseOrderDate(value)?.getTime() ?? new Date(value).getTime();
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };
  const filteredOrders = useMemo(() => {

    // ترتيب التشغيل الأساسي: الأحدث أولاً دائماً، مع إبقاء علامات التأخير والأولوية داخل البطاقة.
    // لا نعيد ترتيب أوردر قديم فوق أوردر حديث لمجرد أنه متأخر، حتى تبقى الشاشة اليومية سهلة القراءة.
    const sortByPriority = (a: any, b: any) => {
      const aPinned = pinnedOrderIds.has(a.id);
      const bPinned = pinnedOrderIds.has(b.id);
      if (aPinned !== bPinned) return aPinned ? -1 : 1;

      const createdDiff = getOrderCreatedTime(b) - getOrderCreatedTime(a);
      if (createdDiff !== 0) return createdDiff;
      const activityDiff = getOrderActivityTime(b) - getOrderActivityTime(a);
      if (activityDiff !== 0) return activityDiff;
      const idDiff = Number(b.id || 0) - Number(a.id || 0);
      if (idDiff !== 0) return idDiff;
      return String(b.order_number || '').localeCompare(String(a.order_number || ''), 'ar');
    };

    const oldestFirst = (a: any, b: any) => getOrderCreatedTime(a) - getOrderCreatedTime(b) || sortByPriority(a, b);
    const sorted = [...allFilteredOrders].sort(filterTechnician === '__NONE__' || quickFilter ? oldestFirst : sortByPriority);

    if (!deferredSearchTerm) {
      if (filterStatus === 'completed') {
        return sorted.slice(0, visibleCompletedCount);
      }
      return sorted.slice(0, visibleOrdersCount);
    }
    return sorted;
  }, [allFilteredOrders, filterStatus, deferredSearchTerm, visibleCompletedCount, visibleOrdersCount, pinnedOrderIds, filterTechnician, quickFilter]);

  const pendingCollectionOrders = [...dateFilteredOrders]
    .filter(isCollectionPending)
    .sort((a, b) => getOrderActivityTime(b) - getOrderActivityTime(a));
  const showCollectionBanner = ['live', 'all', 'completed', '__UNPAID__'].includes(filterStatus);

  const togglePinOrder = (e: React.MouseEvent, orderId: number) => {
    e.stopPropagation();
    setPinnedOrderIds(prev => {
      const next = new Set(prev);
      if (next.has(orderId)) next.delete(orderId);
      else next.add(orderId);
      return next;
    });
  };

  const allFilteredArchivedOrders = archivedOrders.filter(o => {
    const query = archiveSearchTerm.trim().toLowerCase();
    if (query) {
      const customerName = String(o.customer_name || '').toLowerCase();
      const technicianName = String(o.technician || '').toLowerCase();
      const orderNumber = String(o.order_number || '').toLowerCase();
      const phoneDigits = normalizeArabicDigits(o.phone).replace(/\D/g, '');
      const queryDigits = normalizeArabicDigits(query).replace(/\D/g, '');
      const matchesName = customerName.includes(query);
      const matchesTechnician = technicianName.includes(query);
      const matchesPhone = queryDigits.length >= 3 && phoneDigits.includes(queryDigits);
      const matchesOrderNum = orderNumber.includes(query);
      if (!matchesName && !matchesTechnician && !matchesPhone && !matchesOrderNum) return false;
    }
    if (filterStatus !== 'all' && filterStatus !== 'live' && o.status !== filterStatus) return false;
    if (filterTechnician && o.technician !== filterTechnician) return false;
    if (archiveDateFilter) {
      // يوم الأرشيف للأوردر المحصل = يوم التحصيل الفعلي، وغيره يوم التسجيل.
      const settledDay = o.status === 'completed' && o.is_paid ? getCairoDayString(settlementDates[String(o.id)] || '') : '';
      const orderDate = settledDay || String(o.created_at || '').slice(0, 10);
      if (orderDate !== archiveDateFilter) return false;
    }
    return true;
    });
  const archiveSummary = useMemo(() => ({
    completed: allFilteredArchivedOrders.filter(order => order.status === 'completed').length,
    cancelled: allFilteredArchivedOrders.filter(order => order.status === 'cancelled').length,
    withTechnician: allFilteredArchivedOrders.filter(order => order.technician && order.technician !== '-').length,
  }), [allFilteredArchivedOrders]);
  const filteredArchivedOrders = useMemo(() => {
    if (!archiveSearchTerm) {
      return allFilteredArchivedOrders.slice(0, visibleArchivedCount);
    }
    return allFilteredArchivedOrders;
  }, [allFilteredArchivedOrders, visibleArchivedCount, archiveSearchTerm]);


    const filteredTechnicians = technicians.filter(t => filterTechStatus === 'all' ? true : filterTechStatus === 'active' ? t.is_active !== false : t.is_active === false);
  const technicianOrderCards = useMemo(() => {
    const assigned = new Map<string, { total: number; pending: number; active: number; collection: number }>();
    let unassigned = 0;
    let unassignedCollection = 0;
    let oldestUnassigned: any = null;
    let oldestUnassignedTime = Infinity;
    for (const order of filteredOrders) {
      const technician = String(order.technician || '').trim();
      if (!technician || technician === '-') {
        unassigned += 1;
        if (!['completed', 'cancelled', 'canceled'].includes(String(order.status || '').toLowerCase())) {
          const createdTime = getOrderCreatedTime(order);
          if (createdTime > 0 && createdTime < oldestUnassignedTime) { oldestUnassignedTime = createdTime; oldestUnassigned = getOrderCreatedValue(order); }
        }
        if (isCollectionPending(order)) unassignedCollection += 1;
        continue;
      }
      const stats = assigned.get(technician) || { total: 0, pending: 0, active: 0, collection: 0 };
      stats.total += 1;
      if (order.status === 'pending') stats.pending += 1;
      if (order.status === 'in-progress' || order.status === 'in_progress') stats.active += 1;
      if (isCollectionPending(order)) stats.collection += 1;
      assigned.set(technician, stats);
    }
    return {
      unassigned: { total: unassigned, collection: unassignedCollection, oldest: oldestUnassigned },
      technicians: technicians
        .filter(tech => tech.is_active !== false)
        .map(tech => ({ tech, stats: assigned.get(String(tech.name).trim()) || { total: 0, pending: 0, active: 0, collection: 0 } }))
        .sort((a, b) => b.stats.total - a.stats.total || String(a.tech.name).localeCompare(String(b.tech.name), 'ar'))
    };
  }, [filteredOrders, technicians]);
  const visibleCashLedger = useMemo(() => {
    if (!cashFilterDate) return cashLedger;
    return cashLedger.filter((entry: any) => entry.date === cashFilterDate);
  }, [cashLedger, cashFilterDate]);
  const getCashEntryTechnician = (entry: any) => {
    const source = `${entry.order_id || ''} ${entry.description || ''}`;
    const orderNumber = source.match(/MG-?\d{6,}/i)?.[0]?.toLowerCase().replace(/^mg-?/, 'mg-');
    const order = [...orders, ...archivedOrders, ...deletedOrders].find((item: any) =>
      (entry.order_id && String(item.id) === String(entry.order_id)) ||
      (orderNumber && String(item.order_number || '').toLowerCase() === orderNumber)
    );
    return order?.technician && order.technician !== '-' ? String(order.technician) : '';
  };
  // "مطلوب إجراء" = حدث يحتاج قراراً أو تدخلاً من المدير؛ الباقي سجل نشاط (تدقيق/تقارير/حركات تمت)
  const isActionableNotification = (notification: any) => {
    const action = String(notification?.action || '');
    const text = `${action} ${notification?.details || ''}`;
    if (action === 'new_order_alert' || action === 'tech_ping' || action === 'settlement_alert' || action === 'contract_visit_done') return true;
    if (text.includes('بانتظار التأكيد') || text.includes('بانتظار تعيين') || text.includes('بدون فني')) return true;
    if (text.includes('إنذار') || text.includes('تنبيه إغلاق') || text.includes('عاجل')) return true;
    if (text.includes('أوردر جديد') || text.includes('طلب جديد') || text.includes('طلب صيانة جديد')) return true;
    if (text.includes('تقييم')) return true;
    if (text.includes('كشف جديد') || text.includes('إيصال سحب') || text.includes('إلغاء الطلب') || text.includes('تأجيل الطلب') || text.includes('ملاحظة فنية') || text.includes('متابعة من الفني')) return true;
    return false;
  };
  const smartNotifications = useMemo(() => {
    const query = notificationSearch.trim().toLowerCase();
    const classify = (notification: any) => {
      const text = `${notification.action || ''} ${notification.details || ''}`.toLowerCase();
      if (text.includes('تحصيل') || text.includes('متأخر') || text.includes('عاجل') || text.includes('بدون فني')) return 'urgent';
      if (text.includes('أوردر') || text.includes('طلب') || text.includes('فني')) return 'orders';
      if (text.includes('خزنة') || text.includes('أرباح') || text.includes('تصفية') || text.includes('مصروف')) return 'money';
      return 'system';
    };
    return notifications
      // صفوف التدقيق بتفضل في سجل التعديلات، ومش بتزحم شريط الإشعارات (كل تعديل كان بيطلع إشعارين).
      .filter(notification => !String(notification.action || '').startsWith('تدقيق:'))
      .filter(notification => (notifView === 'action') === isActionableNotification(notification))
      .filter(notification => notificationCategory === 'all' || classify(notification) === notificationCategory)
      .filter(notification => !query || `${notification.action || ''} ${notification.details || ''}`.toLowerCase().includes(query))
      .sort((a, b) => {
        const unreadDiff = Number(readNotificationIds.has(Number(a.id))) - Number(readNotificationIds.has(Number(b.id)));
        if (unreadDiff !== 0) return unreadDiff;
        const priority = { urgent: 0, orders: 1, money: 2, system: 3 } as Record<string, number>;
        const priorityDiff = priority[classify(a)] - priority[classify(b)];
        if (priorityDiff !== 0) return priorityDiff;
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      });
  }, [notifications, notificationCategory, notificationSearch, readNotificationIds, notifView]);
  const notifViewCounts = useMemo(() => {
    // صفوف التدقيق مش جزء من شريط الإشعارات؛ مكانها سجل التعديلات.
    const feed = notifications.filter(n => !String(n.action || '').startsWith('تدقيق:'));
    const actionable = feed.filter(isActionableNotification);
    return {
      // الشارة تعد فقط غير المقروء المطلوب إجراء من آخر ٤٨ ساعة؛ الأقدم يظل ظاهراً داخل التبويب
      actionUnread: actionable.filter(n => { const created = new Date(n.created_at).getTime(); return !readNotificationIds.has(Number(n.id)) && (!Number.isFinite(created) || Date.now() - created < 172800000); }).length,
      action: actionable.length,
      log: feed.length - actionable.length,
    };
  }, [notifications, readNotificationIds]);
  const invoiceReviewOrders = useMemo(() => {
    const query = invoiceSearchTerm.trim().toLowerCase();
    return [...orders, ...archivedOrders]
      .filter(order => order.status === 'completed' && !order.invoice_approved)
      .filter(order => {
        if (invoiceDateFilter && String(order.created_at || '').slice(0, 10) !== invoiceDateFilter) return false;
        if (!query) return true;
        return `${order.customer_name || ''} ${order.phone || ''} ${order.order_number || ''} ${order.technician || ''}`.toLowerCase().includes(query);
      })
      .sort((a, b) => (getOrderActivityTime(b) || 0) - (getOrderActivityTime(a) || 0));
  }, [orders, archivedOrders, invoiceSearchTerm, invoiceDateFilter]);
  const auditEntries = useMemo(() => notifications.filter((notification: any) => String(notification.action || '').startsWith('تدقيق:')).slice(0, 50), [notifications]);
  const restoreAuditEntry = async (entry: any) => {
    if (userRole !== 'admin') return showToast('الاسترجاع متاح لمدير النظام فقط', 'error');
    try {
      const record = JSON.parse(String(entry.details || '{}'));
      if (!record.audit || !record.before || !record.entity_id || record.entity_id === 'new' || !['orders', 'cash_ledger'].includes(record.entity)) {
        return showToast('هذا السجل لا يدعم الاسترجاع المباشر', 'info');
      }
      if (!window.confirm(`استرجاع القيمة السابقة للعملية: ${record.operation}؟`)) return;
      await fetchAPI(`${record.entity}?id=eq.${record.entity_id}`, { method: 'PATCH', body: JSON.stringify(record.before) });
      await addAuditLog('استرجاع تعديل', record.entity, record.entity_id, record.after || {}, record.before, currentUser?.name || 'مدير النظام');
      showToast('تم استرجاع القيمة السابقة بنجاح', 'success');
      if (record.entity === 'orders') await fetchData(); else await fetchCashLedger();
      await fetchNotifications();
    } catch (error) {
      console.error(error);
      showToast('تعذر استرجاع التعديل', 'error');
    }
  };
  const systemHealthStats = useMemo(() => {
    const allKnownOrders = [...orders, ...archivedOrders, ...deletedOrders];
    const lastNotification = notifications[0];
    const lastCashEntry = cashLedger[0];
    return {
      totalOrders: allKnownOrders.length,
      activeOrders: orders.length,
      archivedOrders: archivedOrders.length,
      deletedOrders: deletedOrders.length,
      cashEntries: cashLedger.length,
      technicians: technicians.length,
      activeTechnicians: technicians.filter(tech => tech.is_active !== false).length,
      users: users.length,
      notifications: notifications.length,
      // غير المقروء = آخر ٢٤ ساعة بس، من غير صفوف التدقيق. العد القديم كان بيجمع تاريخ كامل لكل متصفح.
      unreadNotifications: notifications.filter(notification => !String(notification.action || '').startsWith('تدقيق:')
        && !readNotificationIds.has(Number(notification.id))
        && (Date.now() - new Date(notification.created_at || 0).getTime()) < 24 * 60 * 60 * 1000).length,
      lastNotificationAt: lastNotification?.created_at || '',
      lastCashAt: lastCashEntry?.created_at || '',
    };
  }, [orders, archivedOrders, deletedOrders, cashLedger, technicians, users, notifications, readNotificationIds]);
  const exportSystemBackup = () => {
    if (userRole !== 'admin') return;
    const backup = { exported_at: new Date().toISOString(), app: 'Maintenance Guide', version: 'v4.3.8', orders, archivedOrders, deletedOrders, cashLedger, technicians, users, partners, notifications };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `maintenance-guide-backup-${getEgyptTodayString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('تم تنزيل النسخة الاحتياطية محليًا دون تعديل البيانات', 'success');
  };
  const commandCenterStats = useMemo(() => ({
    // العدّادات تُحسب من القائمة كاملة قبل تقطيع «عرض المزيد» (أول 15 فقط)، وإلا تظهر أقل من الحقيقة.
    unassigned: allFilteredOrders.filter(order => !order.technician || order.technician === '-' || order.technician === '').length,
    collection: allFilteredOrders.filter(isCollectionPending).length,
    delayed: allFilteredOrders.filter(isDelayed).length,
    active: allFilteredOrders.filter(order => order.status === 'in-progress' || order.status === 'in_progress').length,
    completed: dateFilteredOrders.filter(order => order.status === 'completed').length,
  }), [allFilteredOrders, dateFilteredOrders]);
  const navOpenOrders = useMemo(() => orders.filter(o => !['completed', 'cancelled', 'canceled'].includes(String(o.status || '').toLowerCase())).length, [orders]);
  const quickChipCounts = useMemo(() => {
    const today = getEgyptTodayString();
    return {
      late: orders.filter(isDelayed).length,
      due: orders.filter(o => { if (['completed', 'cancelled', 'canceled'].includes(String(o.status || '').toLowerCase())) return false; const d = getFollowUpData(o.admin_notes).followUpDate; return Boolean(d && d <= today); }).length,
      transfer: orders.filter(o => isCollectionPending(o) && parseCompanyTransfer(o.technician_note)?.status === 'pending').length,
    };
  }, [orders]);
  const needsAttentionSummary = useMemo(() => {
    const attention = dateFilteredOrders.filter(order => {
      if (['completed', 'cancelled', 'canceled'].includes(order.status)) return false;
      const noTechnician = !order.technician || order.technician === '-' || order.technician === '';
      return noTechnician || isDelayed(order) || isCollectionPending(order);
    });
    return {
      total: attention.length,
      unassigned: attention.filter(order => !order.technician || order.technician === '-' || order.technician === '').length,
      delayed: attention.filter(isDelayed).length,
      collection: attention.filter(isCollectionPending).length,
    };
  }, [dateFilteredOrders]);
  const operationStageSummary = useMemo(() => {
    const activeOrders = dateFilteredOrders.filter(order => !['completed', 'cancelled', 'canceled'].includes(String(order.status || '').toLowerCase()));
    const today = getEgyptTodayString();
    return {
      stages: OPERATION_STAGES.map(stage => ({ ...stage, count: activeOrders.filter(order => getFollowUpData(order.admin_notes).stage === stage.value).length })),
      unclassified: activeOrders.filter(order => !getFollowUpData(order.admin_notes).stage).length,
      due: activeOrders.filter(order => { const date = getFollowUpData(order.admin_notes).followUpDate; return Boolean(date && date <= today); }).length,
      blocked: activeOrders.filter(order => Boolean(getFollowUpData(order.admin_notes).blocker)).length
    };
  }, [dateFilteredOrders]);
  const todayOperationSummary = useMemo(() => {
    const todayOrders = orders.filter(isOrderToday);
    return {
      total: todayOrders.length,
      completed: todayOrders.filter((order) => String(order.status || '').toLowerCase() === 'completed').length,
      active: todayOrders.filter((order) => String(order.status || '').toLowerCase() !== 'completed' && String(order.status || '').toLowerCase() !== 'cancelled').length,
      unassigned: todayOrders.filter((order) => !order.technician || order.technician === '-' || order.technician === '').length,
      collected: todayOrders.filter((order) => Boolean(order.is_paid)).length,
    };
  }, [orders]);
  // ملخص كل ٤ ساعات: حاجتين بس — أوردرات خلصت ولسه محتاجة تحصيل، وزيارات النهاردة اللي لسه ما اتعملتش.
  // الشغل بيتم عند العميل في البيت، فمفيش «جاهز للاستلام» في الملخص ده.
  const fourHourSummary = useMemo(() => {
    const today = getEgyptTodayString();
    const collectionPending = orders
      .filter((order: any) => isCollectionPending(order))
      .sort((a: any, b: any) => getOrderActivityTime(a) - getOrderActivityTime(b));
    const visitsPending = orders.filter((order: any) => {
      if (order.deleted_at) return false;
      const status = String(order.status || '').toLowerCase();
      if (['completed', 'cancelled', 'canceled', 'inspected', 'returned'].includes(status)) return false;
      if (isOrderToday(order)) return true;
      return getFollowUpData(order.admin_notes).followUpDate === today;
    });
    return {
      collectionPending,
      collectionAmount: collectionPending.reduce((sum: number, order: any) => sum + (Number(order.total_amount) || 0), 0),
      visitsPending,
    };
  }, [orders]);
  const summaryStatusLabel = (status: any) => {
    const key = String(status || '').toLowerCase();
    if (key === 'in-progress' || key === 'in_progress') return 'قيد التنفيذ';
    if (key === 'deferred') return 'مؤجل';
    if (key === 'inspected') return 'تم الكشف';
    if (key === 'pending') return 'معلق';
    return String(status || 'مفتوح');
  };

  const managerPriorityQueue = useMemo(() => {
    const today = getEgyptTodayString();
    return dateFilteredOrders.filter((order) => !['completed', 'cancelled', 'canceled'].includes(String(order.status || '').toLowerCase())).map((order) => {
      const noTechnician = !order.technician || order.technician === '-' || order.technician === '';
      const collection = isCollectionPending(order); const delayed = isDelayed(order); const followUp = getFollowUpData(order.admin_notes);
      const due = Boolean(followUp.followUpDate && followUp.followUpDate <= today);
      const statusKey = String(order.status || '').toLowerCase();
      const returned = statusKey === 'returned';
      const activityTime = getOrderActivityTime(order);
      const stuckHours = ['in-progress', 'in_progress'].includes(statusKey) && activityTime > 0 ? Math.floor((Date.now() - activityTime) / 3600000) : 0;
      const stuck = stuckHours >= 4;
      const priority = noTechnician ? 0 : collection ? 1 : returned ? 2 : stuck ? 3 : delayed ? 4 : due ? 5 : 6;
      const action = noTechnician ? 'تعيين فني مسؤول' : collection ? 'مراجعة التحصيل' : returned ? 'مرتجع مستني قرارك' : stuck ? `الفني بدأ من ${stuckHours} ساعة ولم يُنهِ` : delayed ? 'مراجعة الطلب المتأخر' : due ? (followUp.nextAction || 'تنفيذ المتابعة') : 'متابعة حالة الأوردر';
      const tone = noTechnician ? 'amber' : collection ? 'rose' : (returned || stuck || delayed) ? 'red' : 'orange';
      return { order, priority, action, tone };
    }).sort((a, b) => a.priority - b.priority || getOrderActivityTime(a.order) - getOrderActivityTime(b.order));
  }, [dateFilteredOrders]);

  // للمراجعة: أوردرات مفتوحة بلا أي حركة منذ 30 يومًا أو أكثر. عرض فقط، لا يتم أي إلغاء تلقائي.
  const reviewQueue = useMemo(() => {
    const seen = new Set<string>();
    const limit = 30 * 24 * 60 * 60 * 1000;
    return [...orders, ...archivedOrders]
      .filter((order: any) => {
        const key = String(order.id);
        if (seen.has(key)) return false;
        seen.add(key);
        if (order.deleted_at || order.is_deleted) return false;
        if (['completed', 'cancelled', 'canceled', 'inspected', 'returned'].includes(String(order.status || '').toLowerCase())) return false;
        const activity = getOrderActivityTime(order);
        return activity > 0 && Date.now() - activity >= limit;
      })
      .map((order: any) => ({
        order,
        days: Math.floor((Date.now() - getOrderActivityTime(order)) / 86400000),
        hasMoney: Boolean(order.is_paid) || Number(order.deposit_amount || 0) > 0 || Boolean(order.invoice_approved) || Boolean(order.parts_used && order.parts_used !== 'لا توجد'),
      }))
      .sort((a: any, b: any) => b.days - a.days);
  }, [orders, archivedOrders]);

  const dailyTaskQueue = useMemo(() => [
    { key: 'unassigned' as const, label: 'تعيين الفنيين', count: commandCenterStats.unassigned, hint: 'أوردرات بلا فني', className: 'border-amber-400/20 bg-amber-500/5 hover:bg-amber-500/15', badgeClass: 'bg-amber-500/20 text-amber-300' },
    { key: 'delayed' as const, label: 'متابعة المتأخرات', count: commandCenterStats.delayed, hint: 'تحتاج إجراء أو تحديث', className: 'border-red-400/20 bg-red-500/5 hover:bg-red-500/15', badgeClass: 'bg-red-500/20 text-red-300' },
    { key: 'collection' as const, label: 'اعتماد التحصيل', count: commandCenterStats.collection, hint: 'تحتاج مراجعة مالية', className: 'border-rose-400/20 bg-rose-500/5 hover:bg-rose-500/15', badgeClass: 'bg-rose-500/20 text-rose-300' },
    { key: 'active' as const, label: 'الأوردرات النشطة', count: commandCenterStats.active, hint: 'قيد التنفيذ الآن', className: 'border-blue-400/20 bg-blue-500/5 hover:bg-blue-500/15', badgeClass: 'bg-blue-500/20 text-blue-300' },
  ].filter((task) => task.count > 0), [commandCenterStats]);
  useEffect(() => {
    const signature = dailyTaskQueue.map((task) => `${task.key}:${task.count}`).join('|');
    // عدّادات مهام القيادة تتغير عند تطبيق أي فلتر أو بحث؛ هذا ليس مهمة جديدة، فلا نُطلق إنذاراً ولا إشعاراً ولا نحدّث المرجع.
    const countsFilteredByUser = Boolean(deferredSearchTerm || filterTechnician || filterDeviceType || filterDateFrom || filterDateTo || filterDelay !== 'all' || quickFilter || filterWarranty !== 'all' || filterOperationStage || filterStatus !== 'live');
    if (countsFilteredByUser) return;
    const previousSignature = previousUrgentTaskSignatureRef.current;
    previousUrgentTaskSignatureRef.current = signature;
    if (!initialLoadComplete || previousSignature === null || !signature || signature === previousSignature) return;

    const previousCounts = new Map((previousSignature || '').split('|').filter(Boolean).map((item) => {
      const [key, count] = item.split(':');
      return [key, Number(count) || 0];
    }));
    const increasedTasks = dailyTaskQueue.filter((task) => task.count > (previousCounts.get(task.key) || 0));
    if (!increasedTasks.length) return;

    const alertSignature = increasedTasks.map((task) => `${task.key}:${task.count}`).join('|');
    const now = Date.now();
    const lastAlert = lastUrgentTaskAlertRef.current;
    if (lastAlert && lastAlert.signature === alertSignature && now - lastAlert.at < 10 * 60 * 1000) return;
    lastUrgentTaskAlertRef.current = { signature: alertSignature, at: now };

    const summary = increasedTasks.map((task) => `${task.label}: ${task.count}`).join(' · ');
    startUrgentAlert();
    showToast(`🚨 مهمة عاجلة جديدة: ${summary}`, 'info');
    void addNotification('مهمة عاجلة جديدة', `ظهرت مهمة جديدة في مركز القيادة: ${summary}`, currentUser?.name || 'المدير');
    void sendExternalPush({ event: 'system_alert', title: '🚨 مهمة عاجلة في لوحة المدير', message: summary, targetRoles: ['admin', 'manager'], data: { focus: 'orders', urgent_tasks: increasedTasks.map((task) => task.key).join(',') } });
  }, [dailyTaskQueue, initialLoadComplete, currentUser?.name]);

  const openOperationStage = (stage: string) => {
    setSearchTerm('');
    setFilterTechnician('');
    setFilterDeviceType('');
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterDelay('all');
    setFilterWarranty('all');
    setQuickFilter(''); setFilterOperationStage(stage);
    setFilterStatus('all');
    setShowCompletedOrders(false);
  };

  const clearOperationStage = () => setFilterOperationStage('');

  const openCommandCenter = (type: 'unassigned' | 'collection' | 'delayed' | 'active') => {
    setQuickFilter('');
    setFilterOperationStage('');
    setSearchTerm('');
    setFilterTechnician('');
    setFilterDeviceType('');
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterWarranty('all');
    if (type === 'unassigned') {
      setFilterDelay('all');
      setFilterStatus('live');
      setFilterTechnician('__NONE__');
    } else if (type === 'collection') {
      setFilterDelay('all');
      setFilterStatus('__UNPAID__');
    } else if (type === 'delayed') {
      setFilterDelay('delayed');
      setFilterStatus('live');
    } else {
      setFilterDelay('all');
      setFilterStatus('in-progress');
    }
  };
  // View-only navigation: reveal the requested order, without editing it.
  const openPriorityOrder = (order: any) => {
    clearFilters();
    setFilterOperationStage('');
    setActiveTab('orders');
    setShowDeleted(false);
    setShowTechnicianDistribution(false);
    setSearchTerm(String(order.order_number || order.customer_name || order.phone || ''));
    setFilterStatus(order.order_number || order.customer_name || order.phone ? 'all' : String(order.status || 'all'));
    setVisibleOrdersCount(Math.max(15, orders.length));
    setFocusedPriorityOrderId(String(order.id));
    setPendingPriorityOrderId(String(order.id));
  };

  useEffect(() => {
    if (!pendingPriorityOrderId || searchTerm !== deferredSearchTerm) return;
    const card = document.getElementById(`manager-order-${pendingPriorityOrderId}`);
    if (!card) return;
    const frame = requestAnimationFrame(() => {
      const stickyHeight = document.querySelector('.manager-sticky-workspace')?.getBoundingClientRect().height || 0;
      const top = window.scrollY + card.getBoundingClientRect().top - stickyHeight - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior });
      card.focus({ preventScroll: true });
      setPendingPriorityOrderId(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingPriorityOrderId, filteredOrders, searchTerm, deferredSearchTerm]);

  // ========== دوال التقارير ==========
  const fetchCashReport = async () => {
    setReportLoading(true);
    try {
      const { data, error } = await supabase
        .from('cash_ledger')
        .select('date, type, amount, description')
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false });
      if (error) throw error;
      setReportColumns(['التاريخ', 'النوع', 'المبلغ (ج.م)', 'الوصف']);
      setReportData(data || []);
    } catch (err) {
      console.error(err);
      showToast("فشل تنفيذ العملية", "error");
    } finally {
      setReportLoading(false);
    }
  };

  const fetchPendingOrdersReport = async () => {
    setReportLoading(true);
    try {
      const reportOrderFields = isViewer
        ? 'order_number, customer_name, device_type, brand, technician, status, created_at'
        : 'order_number, customer_name, phone, device_type, brand, technician, status, created_at';
      let query: any = supabase
        .from('orders')
        .select(reportOrderFields)
        .in('status', ['pending', 'in-progress'])
        .order('created_at', { ascending: true });

      if (filterTechnicianReport) {
        query = query.eq('technician', filterTechnicianReport);
      }

      const { data, error } = await query;
      if (error) throw error;

      const testKeywords = ['اختبار', 'test', 'تجربة', 'jj', 'nn', 'hh', 'rr', 'zz', '00', '000',
                            'زسةس', 'ويوي', 'تلل', 'أختي', 'جاى', 'gytt', 'ممظم', 'زءووي', 'حذف',
                            'تجربه', 'زسوزي', 'وسووي', 'gff', 'gggg', 'jzjz', 'nznz'];
      const reportRows: any[] = (data || []) as any[];
      const filteredData = reportRows.filter((order: any) => {
        const customer = (order.customer_name || '').toLowerCase();
        const phone = (order.phone || '').toLowerCase();
        const device = (order.device_type || '').toLowerCase();
        const brand = (order.brand || '').toLowerCase();
        return !testKeywords.some(keyword =>
          customer.includes(keyword) ||
          phone.includes(keyword) ||
          device.includes(keyword) ||
          brand.includes(keyword)
        );
      });

      const start = parseOrderDate(startDate);
      const end = parseOrderDate(`${endDate}T23:59:59`);
      if (!start || !end) throw new Error('نطاق التاريخ غير صالح');

      const dateFiltered = filteredData.filter((order: any) => {
        const orderDate = parseOrderDate(order.created_at);
        return Boolean(orderDate && orderDate >= start && orderDate <= end);
      });

      const finalData = dateFiltered.filter((order: any) => {
        const orderDate = parseOrderDate(order.created_at);
        const diffDays = orderDate ? Math.floor((Date.now() - orderDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;
        return diffDays > 3;
      });

      setReportColumns(isViewer
        ? ['رقم الأوردر', 'العميل', 'الجهاز', 'الماركة', 'الفني', 'الحالة', 'التاريخ']
        : ['رقم الأوردر', 'العميل', 'الهاتف', 'الجهاز', 'الماركة', 'الفني', 'الحالة', 'التاريخ']);
      setReportData(finalData.map(order => ({ ...order, date: formatOrderDateTime(order.created_at) })));
    } catch (err) {
      console.error(err);
      showToast("فشل تنفيذ العملية", "error");
    } finally {
      setReportLoading(false);
    }
  };

  const fetchCancelledOrdersReport = async () => {
    setReportLoading(true);
    try {
      const reportOrderFields = isViewer
        ? 'order_number, customer_name, device_type, brand, technician, technician_note, created_at'
        : 'order_number, customer_name, phone, device_type, brand, technician, technician_note, created_at';
      let query: any = supabase
        .from('orders')
        .select(reportOrderFields)
        .eq('status', 'cancelled')
        .order('created_at', { ascending: false });

      if (filterTechnicianReport) query = query.eq('technician', filterTechnicianReport);

      const { data, error } = await query;
      if (error) throw error;

      const start = parseOrderDate(startDate);
      const end = parseOrderDate(`${endDate}T23:59:59`);
      if (!start || !end) throw new Error('نطاق التاريخ غير صالح');

      const reportRows: any[] = (data || []) as any[];
      const filtered = reportRows.filter((order: any) => {
        const orderDate = parseOrderDate(order.created_at);
        return Boolean(orderDate && orderDate >= start && orderDate <= end);
      });

      setReportColumns(isViewer
        ? ['رقم الأوردر', 'العميل', 'الجهاز', 'الماركة', 'الفني', 'سبب الإلغاء', 'التاريخ']
        : ['رقم الأوردر', 'العميل', 'الهاتف', 'الجهاز', 'الماركة', 'الفني', 'سبب الإلغاء', 'التاريخ']);
      setReportData(filtered.map(order => ({ ...order, date: formatOrderDateTime(order.created_at) })));
    } catch (err) { console.error(err); showToast("فشل تنفيذ العملية", "error"); } finally { setReportLoading(false); }
  };

  const fetchTechPerformanceReport = async () => {
    setReportLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('technician, status, created_at, completed_at')
        .gte('created_at', `${startDate}T00:00:00`)
        .lte('created_at', `${endDate}T23:59:59`)
        .not('technician', 'is', null);
      if (error) throw error;
      const techMap = new Map();
      (data || []).forEach(order => {
        const tech = order.technician;
        if (!techMap.has(tech)) techMap.set(tech, { total: 0, completed: 0, cancelled: 0, totalHours: 0 });
        const rec = techMap.get(tech);
        rec.total++;
        if (order.status === 'completed') rec.completed++;
        if (order.status === 'cancelled') rec.cancelled++;
        if (order.status === 'completed' && order.completed_at && order.created_at) {
          const hours = (new Date(order.completed_at).getTime() - new Date(order.created_at).getTime()) / 3600000;
          rec.totalHours += hours;
        }
      });
      const report = Array.from(techMap.entries()).map(([technician, stats]) => ({
        technician, total_orders: stats.total, completed: stats.completed, cancelled: stats.cancelled,
        avg_hours: stats.completed > 0 ? (stats.totalHours / stats.completed).toFixed(1) : '-'
      }));
      setReportColumns(['الفني', 'إجمالي الأوردرات', 'مكتمل', 'ملغي', 'متوسط الوقت (ساعات)']);
      setReportData(report);
    } catch (err) { console.error(err); showToast("فشل تنفيذ العملية", "error"); } finally { setReportLoading(false); }
  };

  const fetchProfitsReport = async () => {
    setReportLoading(true);
    try {
      const { data, error } = await supabase
        .from('cash_ledger')
        .select('description, amount, date')
        .eq('type', 'profit_distribution')
        .gte('date', startDate)
        .lte('date', endDate);
      if (error) throw error;
      const partnerMap = new Map();
      (data || []).forEach(item => {
        const match = item.description.match(/توزيع أرباح: ([^(]+)/);
        if (match) partnerMap.set(match[1].trim(), (partnerMap.get(match[1].trim()) || 0) + item.amount);
      });
      const report = Array.from(partnerMap.entries()).map(([name, total]) => ({ name, total }));
      setReportColumns(['الشريك', 'إجمالي الأرباح (ج.م)']);
      setReportData(report);
    } catch (err) { console.error(err); showToast("فشل تنفيذ العملية", "error"); } finally { setReportLoading(false); }
  };

  const fetchExpensesReport = async () => {
    setReportLoading(true);
    try {
      const { data, error } = await supabase
        .from('cash_ledger')
        .select('description, amount, date')
        .eq('type', 'expense')
        .gte('date', startDate)
        .lte('date', endDate);
      if (error) throw error;
      setReportColumns(['التاريخ', 'الوصف', 'المبلغ (ج.م)']);
      setReportData(data || []);
    } catch (err) { console.error(err); showToast("فشل تنفيذ العملية", "error"); } finally { setReportLoading(false); }
  };

  const fetchCompanyProfitReport = async () => {
    setReportLoading(true);
    try {
      let query = supabase
        .from('orders')
        .select('order_number, technician, total_amount, parts_cost, transport_cost, technician_share, status, created_at')
        .eq('status', 'completed')
        .gte('created_at', `${startDate}T00:00:00`)
        .lte('created_at', `${endDate}T23:59:59`)
        .order('created_at', { ascending: false });
      if (filterTechnicianReport) query = query.eq('technician', filterTechnicianReport);
      const { data, error } = await query;
      if (error) throw error;

      const rows = data || [];
      const totals = rows.reduce((summary: any, order: any) => {
        summary.totalInvoice += Number(order.total_amount) || 0;
        summary.partsCost += Number(order.parts_cost) || 0;
        summary.transportCost += Number(order.transport_cost) || 0;
        summary.technicianShare += Number(order.technician_share) || 0;
        return summary;
      }, { totalInvoice: 0, partsCost: 0, transportCost: 0, technicianShare: 0 });
      const companyProfit = totals.totalInvoice - totals.partsCost - totals.transportCost - totals.technicianShare;

      setReportColumns(['عدد الأوردرات', 'إجمالي الفواتير (ج.م)', 'قطع الغيار (ج.م)', 'المواصلات (ج.م)', 'نصيب الفني (ج.م)', 'صافي ربح الشركة (ج.م)']);
      setReportData([{
        total_orders: rows.length,
        total_invoice: totals.totalInvoice,
        parts_cost: totals.partsCost,
        transport_cost: totals.transportCost,
        technician_share: totals.technicianShare,
        company_profit: companyProfit
      }]);
    } catch (err) {
      console.error(err);
      showToast("فشل تنفيذ تقرير ربح الشركة", "error");
    } finally {
      setReportLoading(false);
    }
  };

  const fetchComparisonReport = async () => {
    setReportLoading(true);
    try {
      const { data: incomeData } = await supabase.from('cash_ledger').select('amount').eq('type', 'income').gte('date', startDate).lte('date', endDate);
      const { data: expenseData } = await supabase.from('cash_ledger').select('amount').eq('type', 'expense').gte('date', startDate).lte('date', endDate);
      const { data: profitDistData } = await supabase.from('cash_ledger').select('amount').eq('type', 'profit_distribution').gte('date', startDate).lte('date', endDate);
      const totalIncome = (incomeData||[]).reduce((s,i)=>s+i.amount,0);
      const totalExpense = (expenseData||[]).reduce((s,e)=>s+e.amount,0);
      const totalProfitDist = (profitDistData||[]).reduce((s,p)=>s+p.amount,0);
      setReportData([{ الإيرادات: totalIncome, المصروفات: totalExpense, توزيع_الأرباح: totalProfitDist, صافي_الربح: totalIncome - totalExpense - totalProfitDist }]);
      setReportColumns(['الإيرادات (ج.م)', 'المصروفات (ج.م)', 'توزيع الأرباح (ج.م)', 'صافي الربح (ج.م)']);
    } catch (err) { console.error(err); showToast("فشل تنفيذ العملية", "error"); } finally { setReportLoading(false); }
  };

  const generateReport = () => {
    if (!startDate || !endDate) { showToast("يرجى تحديد الفترة الزمنية للتقرير", "error"); return; }
    switch (reportType) {
      case 'cash': fetchCashReport(); break;
      case 'pending_orders': fetchPendingOrdersReport(); break;
      case 'cancelled_orders': fetchCancelledOrdersReport(); break;
      case 'tech_performance': fetchTechPerformanceReport(); break;
      case 'profits': fetchProfitsReport(); break;
      case 'expenses': fetchExpensesReport(); break;
      case 'comparison': fetchComparisonReport(); break;
      case 'company_profit': fetchCompanyProfitReport(); break;
    }
  };

  const exportToCSV = () => {
    if (!reportData.length) { showToast("لا توجد بيانات متاحة للتصدير حالياً", "info"); return; }
    const headers = reportColumns.join(',');
    const rows = reportData.map(row => reportColumns.map(col => {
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
      return `"${val}"`;
    }).join(',')).join('\n');
    const blob = new Blob([`${headers}\n${rows}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `تقرير_${reportType}_${startDate}_${endDate}.csv`;
    link.click();
  };

  const technicianExpenseStats = technicians.map((tech) => {
    const techOrders = [...orders, ...archivedOrders].filter((order) => order.technician === tech.name);
    const invoicedOrders = techOrders.filter((order) => Number(order.total_amount) > 0);
    const totalInvoice = invoicedOrders.reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0);
    const totalParts = invoicedOrders.reduce((sum, order) => sum + (Number(order.parts_cost) || 0), 0);
    const totalTransport = invoicedOrders.reduce((sum, order) => sum + (Number(order.transport_cost) || 0), 0);
    const partsPercent = totalInvoice > 0 ? (totalParts / totalInvoice) * 100 : 0;
    const transportPercent = totalInvoice > 0 ? (totalTransport / totalInvoice) * 100 : 0;
    const total = techOrders.length;
    const completed = techOrders.filter((order) => order.status === 'completed').length;
    const archived = techOrders.filter((order) => isOldAndShouldArchive(order)).length;
    const partsAlert = partsPercent > 40;
    const transportAlert = transportPercent > 15;
    const successRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const successAlert = total > 0 && successRate < 70;
    return {
      ...tech,
      total,
      completed,
      archived,
      percentage: successRate,
      successRate,
      successAlert,
      totalInvoice,
      totalParts,
      totalTransport,
      partsPercent,
      transportPercent,
      partsAlert,
      transportAlert,
    };
  }).sort((a, b) => b.percentage - a.percentage || b.completed - a.completed);

  const sendExpenseWarning = async (tech: any) => {
    if (!isAdmin) return showToast("إرسال إنذار المصروفات متاح لمدير النظام فقط", "error");
    const warnings = [
      tech.partsAlert ? `قطع الغيار ${tech.partsPercent.toFixed(1)}%` : '',
      tech.transportAlert ? `المواصلات ${tech.transportPercent.toFixed(1)}%` : '',
      tech.successAlert ? `نسبة النجاح ${tech.successRate}% (المطلوب 70% أو أكثر)` : '',
    ].filter(Boolean).join('، ');
    if (!warnings) return showToast("مصروفات الفني ضمن الحدود المحددة", "info");

    const message = `تنبيه متابعة أداء الفني\nالفني: ${tech.name}\nإجمالي الأوردرات: ${tech.total}\nنسبة النجاح الحالية: ${tech.successRate}%\nإجمالي الفواتير: ${tech.totalInvoice.toLocaleString()} ج.م\n${warnings}\nيرجى مراجعة المؤشرات وتصحيح البيانات أو استكمال الأوردرات المفتوحة.`;
    const pushResult = await sendExternalPush({
      event: 'system_alert',
      title: '⚠️ تنبيه مراجعة المصروفات',
      message,
      targetTags: [{ key: 'tech_name', value: tech.name }],
      data: { technician: tech.name, total_invoice: tech.totalInvoice, parts_percent: tech.partsPercent, transport_percent: tech.transportPercent },
    });
    await addNotification(tech.partsAlert || tech.transportAlert ? 'إنذار مصروفات فني' : 'إنذار أداء فني', message);
    showToast(pushResult.ok ? `✅ تم إرسال إنذار إلى ${tech.name}` : `⚠️ تم تسجيل الإنذار ولم يصل Push إلى ${tech.name}`, pushResult.ok ? 'success' : 'error');
  };

    const handleManualPushSend = async () => {
    if (userRole !== 'admin') {
      showToast('إرسال الإشعارات اليدوية متاح لمدير النظام فقط', 'error');
      return;
    }
    const title = manualPushTitle.trim();
    const message = manualPushMessage.trim();
    if (!title || !message) {
      showToast('اكتب عنوان الرسالة ونصها أولاً', 'error');
      return;
    }
    setManualPushSending(true);
    try {
      const result = await sendExternalPush({
        event: 'system_alert',
        title,
        message,
        ...(manualPushTarget === 'all' ? { targetRoles: ['tech'] } : { targetUserIds: [`tech:${manualPushTarget}`] }),
        data: { manual: true, sent_by: 'admin' },
        url: '/tech-portal',
      });
      if (!result.ok) {
        showToast(`تعذر إرسال الإشعار: ${result.error || 'خطأ غير معروف'}`, 'error');
        return;
      }
      showToast(manualPushTarget === 'all' ? 'تم إرسال الإشعار للفنيين المشتركين' : 'تم إرسال الإشعار للفني المحدد', 'success');
      setManualPushMessage('');
      setShowManualPushModal(false);
    } catch (error) {
      console.error('Manual push failed:', error);
      showToast('تعذر إرسال الإشعار', 'error');
    } finally {
      setManualPushSending(false);
    }
  };

    // ١٩ قسم → ٩ تبويبات: كل تبويب بيجمع الأقسام اللي بتتفتح مع بعض في يوم الشغل.
    const mgCanSeeSection = (id: string) => {
      if (['technicians', 'performance', 'reports', 'pnl', 'partners', 'invoicesReview', 'repeatCustomers', 'feedback'].includes(id)) return userRole !== 'viewer';
      if (['contracts', 'inquiries'].includes(id)) return userRole === 'admin' || userRole === 'manager';
      if (['ads', 'permissions', 'systemHealth'].includes(id)) return userRole === 'admin';
      return true;
    };
    const mgNavGroups = MG_NAV_GROUPS.map((group) => ({ ...group, sections: group.sections.filter(mgCanSeeSection) })).filter((group) => group.sections.length > 0);
    const mgActiveGroup = mgNavGroups.find((group) => group.sections.includes(activeTab)) || mgNavGroups[0];
    const mgSectionLabel = (id: string) => {
      if (id === 'archived') return `الأرشيف · ${archivedOrders.length}`;
      if (id === 'invoicesReview') return invoiceReviewOrders.length ? `الفواتير · ${invoiceReviewOrders.length}` : 'الفواتير';
      if (id === 'repeatCustomers') return `المتكررون · ${repeatCustomers.length}`;
      if (id === 'notifications') return `الإشعارات${notifViewCounts.actionUnread > 0 ? ` · ${notifViewCounts.actionUnread}` : ''}`;
      return MG_SECTION_LABELS[id] || id;
    };
    const mgOpenSection = (section: string) => {
      playNavigationClick();
      if (section === 'archived') { setFilterStatus('all'); setFilterTechnician(''); setArchiveDateFilter(''); setArchiveSearchTerm(''); setVisibleArchivedCount(15); }
      setActiveTab(section as any);
    };

    if (!initialLoadComplete) {
      return <div className="min-h-screen bg-[#F4F6F8] flex items-center justify-center text-slate-700" dir="rtl"><div className="rounded-2xl border border-slate-800 bg-slate-900 px-6 py-5 text-sm font-black shadow-2xl">جاري تحميل بيانات لوحة المدير…</div></div>;
    }
    return (
    <div id="manager-dashboard" className={`manager-light-theme tech-distribution-dashboard ${staffNightMode ? 'staff-night-theme' : ''} min-h-screen overflow-x-hidden bg-[#F4F6F8] text-slate-700 transition-all duration-500 ${isUrgentAlert ? 'ring-inset ring-[12px] ring-red-600/50' : ''}`}>
      {loading && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[210] rounded-full border border-blue-400/40 bg-slate-900/95 px-4 py-2 text-xs font-black text-blue-200 shadow-xl" role="status">
          جاري تحديث البيانات…
        </div>
      )}
      {/* ✅ قفل الشاشة الإجباري للمدير لتفعيل الصوت */}
      {!audioEnabled && (
        <div className="fixed inset-0 z-[200] bg-[#F4F6F8]/95 flex items-center justify-center p-4 sm:p-6 text-center backdrop-blur-xl">
          <div className="max-w-md w-full bg-white border border-orange-200 p-6 sm:p-8 rounded-[1.5rem] shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-24 h-24 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-orange-900/40 animate-pulse">
              <LayoutDashboard className="text-white w-10 h-10" />
            </div>
            <h2 className="text-2xl font-black text-white mb-4">دخول لوحة التحكم</h2>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              يجب تفعيل التنبيهات الصوتية الإجبارية لمراقبة سير العمل واستقبال إشعارات الفنيين والعملاء فوراً.
            </p>
            <button
              onClick={initAudio}
              className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-black py-5 rounded-2xl transition-all active:scale-95 shadow-xl shadow-orange-900/20 text-lg flex items-center justify-center gap-3"
            >
              <Play fill="currentColor" size={20} /> دخول وتفعيل التنبيهات 🔊
            </button>
            <p className="text-[10px] text-slate-600 mt-6 uppercase tracking-widest font-bold">Maintenance Guide Admin v4.3.8</p>
          </div>
        </div>
      )}

      {isUrgentAlert && (
        <div className="fixed top-0 left-0 w-full z-[100] animate-bounce pt-4 flex justify-center pointer-events-none">
          <button
            onClick={(e) => { e.stopPropagation(); stopUrgentAlert(); }}
            className="pointer-events-auto bg-red-600 text-white px-8 py-4 rounded-full font-black shadow-2xl flex items-center gap-3 border-4 border-white animate-pulse text-xl"
          >
            <Bell className="animate-spin" /> إيقاف صوت الإنذار (أوردر جديد!)
          </button>
        </div>
      )}
      <HeadTitle title="لوحة التحكم | Homecare Alex Maintenance" />
      <IOSPushEnablePrompt />
      {toast && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-xl text-white font-bold shadow-lg ${
          toast.type === 'success' ? 'bg-green-600' : toast.type === 'error' ? 'bg-red-600' : 'bg-blue-600'
        }`}>
          {toast.message}
        </div>
      )}


      <div style={{ position: 'relative' }} className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 px-4 py-3">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3"><LayoutDashboard className="w-6 h-6 text-orange-500" /><div><h1 className="text-lg font-bold text-white">لوحة تحكم المدير</h1><p className="text-xs text-slate-400">{currentUser?.name || 'مدير النظام'}</p></div></div>

          {/* قسم المتواجدين حالياً */}
          <div className="hidden md:flex items-center gap-4 bg-slate-800/50 px-4 py-2 rounded-2xl border border-slate-700">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">المتواجدون الآن ({onlineUsers.length})</span>
            </div>
            <div className="flex -space-x-2 rtl:space-x-reverse">
              {onlineUsers.slice(0, 5).map((user, idx) => (
                <div
                  key={idx}
                  className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold text-white shadow-lg"
                  title={`${user.name} (${user.role})`}
                >
                  {user.name?.substring(0, 2)}
                </div>
              ))}
              {onlineUsers.length > 5 && (
                <div className="w-8 h-8 rounded-full bg-slate-600 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold text-white shadow-lg">
                  +{onlineUsers.length - 5}
                </div>
              )}
            </div>
          </div>

	          <div className="flex items-center gap-2">
	            <button
	              type="button"
	              onClick={toggleWakeLock}
              disabled={!wakeLockSupported}
              title={wakeLockSupported ? (wakeLockEnabled ? 'إيقاف إبقاء الشاشة مستيقظة' : 'تشغيل إبقاء الشاشة مستيقظة') : 'المتصفح لا يدعم إبقاء الشاشة مستيقظة'}
              className={`px-2.5 py-2 rounded-xl border text-[9px] font-black flex items-center gap-1.5 transition-all ${wakeLockSupported && wakeLockEnabled ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-slate-800 border-slate-700 text-slate-500'} disabled:opacity-50`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${wakeLockActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></span>
              {wakeLockActive ? 'الشاشة يقظة' : wakeLockEnabled ? 'إبقاء الشاشة' : 'الشاشة مغلقة'}
            </button>
            <button type="button" onClick={() => setStaffNightMode((current) => !current)} title={staffNightMode ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'} aria-label={staffNightMode ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'} className="staff-theme-toggle p-2 rounded-lg"><span className="sr-only">{staffNightMode ? 'الوضع النهاري' : 'الوضع الليلي'}</span>{staffNightMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
            <button onClick={handleLogout} title="تسجيل الخروج" aria-label="تسجيل الخروج" className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"><LogOut className="w-5 h-5" /></button>
          </div>
        </div>

        {/* نسخة الموبايل من المتواجدين */}
        <div className="md:hidden mt-2 flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
          <span className="text-[9px] font-bold text-slate-500 whitespace-nowrap">نشط:</span>
          {onlineUsers.map((user, idx) => (
            <span key={idx} className="text-[9px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full whitespace-nowrap border border-slate-700">
              {user.name}
            </span>
          ))}
        </div>
      </div>

      <style>{`#manager-dashboard.tech-distribution-dashboard { overflow-x: clip; } .manager-sticky-workspace { position: sticky; top: 0; z-index: 40; background: #fff; box-shadow: 0 5px 18px #0f172a12; }
        #manager-dashboard .order-card-3d[data-priority-focused=true] { outline: 3px solid #ea580c !important; outline-offset: 3px; }
        .order-followup-summary { margin: 0 0 10px; padding: 9px 10px; border: 1px solid #cbd5e1; border-radius: 11px; background: #f8fafc; color: #334155; font-size: 11px; line-height: 1.65; }
        .order-followup-action { display: flex; align-items: baseline; gap: 6px; }
        .order-followup-summary dt { color: #64748b; font-size: 9px; font-weight: 700; flex-shrink: 0; }
        .order-followup-summary dd { margin: 0; font-weight: 800; min-width: 0; overflow-wrap: anywhere; }
        .order-followup-meta { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 5px 10px; margin-top: 4px; }
        .order-followup-meta > div { display: flex; flex-wrap: wrap; gap: 3px 5px; align-items: baseline; min-width: 0; }
        .order-followup-summary [data-due=true] dd { color: #be123c; }
        .order-followup-blocker { margin-top: 5px; padding-top: 5px; border-top: 1px solid #e2e8f0; }
        .order-followup-blocker dd { color: #9a3412; }
        .order-followup-summary:not([data-expanded=true]) .order-followup-action dd, .order-followup-summary:not([data-expanded=true]) .order-followup-blocker dd { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
        .staff-night-theme .order-followup-summary { background: #1e293b; border-color: #475569; color: #e2e8f0; }
        .staff-night-theme .order-followup-summary dt { color: #94a3b8; }
        .staff-night-theme .order-followup-blocker { border-color: #475569; }
        .staff-night-theme .order-followup-blocker dd { color: #fdba74; }
        .staff-night-theme .order-followup-summary [data-due=true] dd { color: #fda4af; }
`}</style>
      <div className="manager-sticky-workspace">
      <style>{".manager-sticky-workspace .mg-nav-tab[role=tab]{width:4.1rem;height:4.4rem;padding:2px 0}.mg-nav-label{font-size:10px;line-height:1.1;font-weight:800;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 2px}.mg-nav-badge{position:absolute;top:3px;right:5px;min-width:18px;height:18px;padding:0 4px;border-radius:9999px;background:#e11d48;color:#fff;font-size:10px;font-weight:900;line-height:18px;text-align:center;box-shadow:0 0 0 2px #fff}@media (max-width:639px){.manager-sticky-workspace [role=tablist].mg-nav{position:fixed;left:0;right:0;bottom:0;z-index:60;gap:.3rem!important;border-top:1px solid #D8DEE6;border-bottom:0;box-shadow:0 -8px 24px rgba(2,8,23,.35);padding:6px 6px calc(6px + env(safe-area-inset-bottom))}.manager-sticky-workspace .mg-nav-tab,.manager-sticky-workspace .mg-nav-tab[role=tab]{width:3.05rem!important;height:4.05rem!important}.manager-sticky-workspace .mg-nav-tab .mg-nav-label{font-size:9px}#manager-dashboard{padding-bottom:6rem}.fixed.bottom-4.z-\\[70\\]{bottom:6.2rem!important}}"}</style>
      {/* Compact icon navigation: one section at a time to keep the dashboard short on mobile. */}
      <div role="tablist" aria-label="أقسام لوحة المدير" className="mg-nav border-b border-[#D8DEE6] bg-white/95 px-2.5 py-2.5 shadow-[0_12px_35px_rgba(2,8,23,0.45)] backdrop-blur-xl overflow-x-auto no-scrollbar flex gap-2">
        {mgNavGroups.map((group, groupIndex) => (
          <button
            key={group.id}
            onClick={() => { setShowMoreNav(false); mgOpenSection(group.sections[0]); }}
            data-more={groupIndex >= 5 ? 'true' : 'false'}
            type="button"
            title={group.label}
            aria-label={group.label}
            aria-selected={mgActiveGroup?.id === group.id}
            role="tab"
            className={`mg-nav-tab group relative shrink-0 ${groupIndex >= 5 ? 'hidden sm:flex' : 'flex'} flex-col items-center justify-center gap-0.5 w-[4.1rem] h-[4.4rem] rounded-[1.2rem] border text-xs font-black transition-all duration-300 active:scale-90 active:rotate-2 ${
              mgActiveGroup?.id === group.id
                ? `border-orange-300/70 bg-gradient-to-br from-orange-500 to-orange-700 text-white shadow-[0_0_24px_rgba(249,115,22,0.38)]`
                : 'border-slate-700/80 bg-gradient-to-br from-[#18243a] to-[#111b2e] text-slate-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:-translate-y-0.5 hover:border-slate-500 hover:text-white hover:shadow-[0_0_18px_rgba(59,130,246,0.15)]'
            }`}
          >
            <span className={`relative flex h-8 w-8 items-center justify-center rounded-xl transition ${mgActiveGroup?.id === group.id ? 'bg-white/15 text-white' : 'bg-slate-950/20 text-slate-400 group-hover:text-slate-200'}`}>
              {React.cloneElement(group.icon as React.ReactElement<any>, { size: 20, strokeWidth: mgActiveGroup?.id === group.id ? 2.5 : 2 })}
            </span>
            <span className="mg-nav-label">{group.label}</span>
            {(() => { const badge = group.id === 'orders' ? navOpenOrders : group.id === 'notifications' ? notifViewCounts.actionUnread : 0; return badge > 0 ? <span className="mg-nav-badge">{Math.min(badge, 99)}</span> : null; })()}
            <span className="pointer-events-none absolute -bottom-1 left-1/2 z-40 hidden -translate-x-1/2 translate-y-full whitespace-nowrap rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[9px] font-black text-white shadow-xl group-hover:block">{group.sections.map(mgSectionLabel).join(' · ')}</span>
          </button>
        ))}
        {mgNavGroups.length > 5 && (
          <button type="button" onClick={() => setShowMoreNav(value => !value)} aria-expanded={showMoreNav} aria-label="بقية أقسام اللوحة" className={`mg-nav-tab sm:hidden group relative shrink-0 flex flex-col items-center justify-center gap-0.5 w-[4.1rem] h-[4.4rem] rounded-[1.2rem] border text-xs font-black transition-all duration-300 active:scale-90 ${showMoreNav ? 'border-orange-300/70 bg-gradient-to-br from-orange-500 to-orange-700 text-white' : 'border-slate-700/80 bg-gradient-to-br from-[#18243a] to-[#111b2e] text-slate-400'}`}>
            <span className={`relative flex h-8 w-8 items-center justify-center rounded-xl ${showMoreNav ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-100'}`}><LayoutGrid size={20} strokeWidth={2.4} /></span>
            <span className="mg-nav-label">المزيد</span>
          </button>
        )}
      </div>
      {showMoreNav && (
        <div className="fixed inset-x-2 bottom-[5.4rem] z-[65] rounded-2xl border border-slate-300 bg-white p-2.5 shadow-2xl sm:hidden" role="menu" aria-label="بقية أقسام اللوحة">
          <p className="mb-2 px-1 text-[10px] font-black text-slate-500">كل أقسام اللوحة</p>
          <div className="grid grid-cols-2 gap-2">
            {mgNavGroups.map(group => (
              <button key={`more-nav-${group.id}`} type="button" role="menuitem" onClick={() => { setShowMoreNav(false); mgOpenSection(group.sections[0]); }} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-black ${mgActiveGroup?.id === group.id ? 'border-orange-500 bg-orange-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                {React.cloneElement(group.icon as React.ReactElement<any>, { size: 16, strokeWidth: 2 })}
                <span className="truncate">{group.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {mgActiveGroup && mgActiveGroup.sections.length > 1 && (
        <div className="mg-subnav-wrap relative border-b border-[#D8DEE6] bg-[#F8FAFC]">
          <div role="tablist" aria-label="أقسام التبويب" className="mg-subnav flex w-full min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar px-2 py-1.5">
            {mgActiveGroup.sections.map(section => (
              <button key={section} type="button" role="tab" aria-selected={activeTab === section} onClick={() => mgOpenSection(section)} className={`w-auto min-w-max shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[10px] font-black leading-none transition ${activeTab === section ? 'border-orange-500 bg-orange-600 text-white shadow' : 'border-slate-300 bg-white text-slate-600 hover:border-orange-400 hover:text-orange-700'}`}>{mgSectionLabel(section)}</button>
            ))}
          </div>
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-l from-[#F8FAFC] to-transparent" />
        </div>
      )}

      {activeTab === 'orders' && !showDeleted && <TechnicianDistributionBar
        cards={technicianOrderCards}
        selected={filterTechnician}
        onSelect={setFilterTechnician}
        expanded={showTechnicianDistribution}
        onToggle={() => setShowTechnicianDistribution(value => !value)}
      />}
      </div>

	      <div className="mx-auto w-full max-w-[1440px] min-w-0 px-2.5 py-3 sm:px-4 sm:py-4">
                {loadingSection && activeTab !== 'orders' && <div className="mb-4 rounded-2xl border border-orange-500/20 bg-orange-500/5 px-4 py-3 text-center text-xs font-black text-orange-200">جارٍ تحميل بيانات القسم...</div>}
		        {/* تبويب الأوردرات */}
		        {activeTab === 'orders' && (
                  <div className="space-y-3 sm:space-y-4">
                {/* ملخص كل ٤ ساعات — حاجتين بس */}
                {!showDeleted && !searchTerm && !filterTechnician && (
                  <section className="rounded-[1.5rem] border border-emerald-400/30 bg-slate-950/45 p-4 shadow-lg" aria-label="ملخص كل ٤ ساعات">
                    <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="flex items-center gap-2 text-sm font-black text-white"><Clock size={17} className="text-emerald-300" /> ملخص كل ٤ ساعات</h3>
                        <p className="mt-1 text-[10px] font-bold text-slate-500">حاجتين بس: أوردرات خلصت ولسه محتاجة تحصيل، وزيارات النهاردة اللي لسه ما اتعملتش.</p>
                      </div>
                      <button type="button" onClick={() => { void fetchData(); }} className="shrink-0 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-[10px] font-black text-slate-300 transition hover:bg-slate-700 active:scale-95"><RefreshCw size={13} className={`ml-1 inline ${loading ? 'animate-spin' : ''}`} /> تحديث</button>
                    </div>
                    <div className="grid gap-2 lg:grid-cols-2">
                      <div className="rounded-2xl border border-amber-400/30 bg-amber-500/5 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-amber-200">خلصت ولسه محتاجة تحصيل</span>
                          <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-black text-amber-100">{fourHourSummary.collectionPending.length}</span>
                        </div>
                        <p className="mt-1 text-[10px] font-bold text-slate-400">إجمالي {fourHourSummary.collectionAmount.toLocaleString('ar-EG')} ج.م · بانتظار تأكيد الاستلام</p>
                        <div className="mt-2 space-y-1.5">
                          {fourHourSummary.collectionPending.slice(0, 5).map((order: any) => (
                            <button key={`summary-collection-${order.id}`} type="button" onClick={() => openPriorityOrder(order)} className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-2.5 py-2 text-right transition hover:border-amber-400/50">
                              <span className="min-w-0"><span className="block truncate text-[11px] font-black text-white">#{order.order_number} — {order.customer_name}</span><span className="block truncate text-[9px] font-bold text-slate-400">{order.technician && order.technician !== '-' ? order.technician : 'بدون فني'} · {Number(order.total_amount || 0).toLocaleString('ar-EG')} ج.م</span></span>
                              <span className="shrink-0 rounded-lg bg-slate-950/50 px-2 py-1 text-[9px] font-black text-slate-300">فتح</span>
                            </button>
                          ))}
                          {fourHourSummary.collectionPending.length === 0 && <p className="rounded-xl border border-dashed border-slate-700 px-2.5 py-3 text-center text-[10px] font-bold text-slate-500">مفيش تحصيل معلّق</p>}
                          {fourHourSummary.collectionPending.length > 5 && <p className="text-center text-[10px] font-black text-amber-200">و{fourHourSummary.collectionPending.length - 5} كمان</p>}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-sky-400/30 bg-sky-500/5 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-sky-200">زيارات النهاردة اللي لسه ما اتعملتش</span>
                          <span className="rounded-full bg-sky-500/20 px-2.5 py-0.5 text-[11px] font-black text-sky-100">{fourHourSummary.visitsPending.length}</span>
                        </div>
                        <p className="mt-1 text-[10px] font-bold text-slate-400">أوردرات النهاردة (أو متابعة النهاردة) ولسه مفتوحة</p>
                        <div className="mt-2 space-y-1.5">
                          {fourHourSummary.visitsPending.slice(0, 5).map((order: any) => (
                            <button key={`summary-visits-${order.id}`} type="button" onClick={() => openPriorityOrder(order)} className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-2.5 py-2 text-right transition hover:border-sky-400/50">
                              <span className="min-w-0"><span className="block truncate text-[11px] font-black text-white">#{order.order_number} — {order.customer_name}</span><span className="block truncate text-[9px] font-bold text-slate-400">{order.technician && order.technician !== '-' ? order.technician : 'بدون فني'} · {summaryStatusLabel(order.status)}</span></span>
                              <span className="shrink-0 rounded-lg bg-slate-950/50 px-2 py-1 text-[9px] font-black text-slate-300">فتح</span>
                            </button>
                          ))}
                          {fourHourSummary.visitsPending.length === 0 && <p className="rounded-xl border border-dashed border-slate-700 px-2.5 py-3 text-center text-[10px] font-bold text-slate-500">مفيش زيارات معلّقة النهاردة</p>}
                          {fourHourSummary.visitsPending.length > 5 && <p className="text-center text-[10px] font-black text-sky-200">و{fourHourSummary.visitsPending.length - 5} كمان</p>}
                        </div>
                      </div>
                    </div>
                  </section>
                )}
                {!showDeleted && !searchTerm && !filterTechnician && reviewQueue.length > 0 && <section className="rounded-[1.5rem] border border-slate-600/40 bg-slate-950/45 p-4" aria-label="أوردرات للمراجعة">
                  <button type="button" onClick={() => setShowReviewQueue((value) => !value)} className="flex w-full items-center justify-between gap-3 text-right"><span><span className="block text-sm font-black text-white">للمراجعة</span><span className="mt-1 block text-[10px] font-bold text-slate-400">أوردرات مفتوحة بلا حركة منذ 30 يومًا أو أكثر، للعرض فقط</span></span><span className="shrink-0 rounded-full bg-slate-700 px-3 py-1 text-sm font-black text-slate-100">{reviewQueue.length}</span></button>
                  {showReviewQueue && <div className="mt-3 grid gap-2 md:grid-cols-2">{reviewQueue.map(({ order, days, hasMoney }: any) => <div key={`review-${order.id}`} className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2"><div className="flex items-center justify-between gap-2"><span className="truncate text-xs font-black text-white">{String(order.customer_name || '').trim() || 'عميل'}</span><span className="shrink-0 text-[10px] font-black text-rose-300">{days} يوم</span></div><div className="mt-1 text-[10px] font-bold text-slate-400">#{order.order_number} · {order.technician && order.technician !== '-' ? order.technician : 'بدون فني'} · {order.status}{hasMoney ? ' · فيه معاملة مالية' : ''}</div></div>)}</div>}
                </section>}
	              {/* مطلوب الآن — مثبّت أعلى تبويب الأوردرات مباشرة */}
                {!showDeleted && !searchTerm && !filterTechnician && managerPriorityQueue.length > 0 && <section className="rounded-[1.5rem] border border-orange-400/30 bg-slate-950/45 p-4 shadow-lg" aria-label="مطلوب الآن للمدير">
                  <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="flex items-center gap-2 text-sm font-black text-white"><AlertCircle size={17} className="text-orange-300" /> مطلوب الآن</h3><p className="mt-1 text-[10px] font-bold text-slate-500">الأرشيف منفصل؛ هذه القائمة تعرض الأوردرات المفتوحة فقط مرتبة حسب الأولوية.</p></div><span className="rounded-full bg-orange-500/15 px-3 py-1 text-[10px] font-black text-orange-200">{managerPriorityQueue.length} أوردر</span></div>
                  <div className="grid gap-2 md:grid-cols-2">{managerPriorityQueue.slice(0, showAllPriority ? 200 : 6).map(({ order, action, tone }) => { const toneClass = tone === 'amber' ? 'border-amber-400/40 bg-amber-500/10 text-amber-200' : tone === 'rose' ? 'border-rose-400/40 bg-rose-500/10 text-rose-200' : tone === 'red' ? 'border-red-400/40 bg-red-500/10 text-red-200' : 'border-orange-400/30 bg-orange-500/10 text-orange-200'; return <button key={`manager-priority-${order.id}`} type="button" onClick={() => openPriorityOrder(order)} aria-label={`فتح أوردر ${order.order_number} ${order.customer_name}`}  className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-3 text-right transition hover:-translate-y-0.5 ${toneClass}`}><span className="min-w-0"><span className="block truncate text-xs font-black text-white">#{order.order_number} — {order.customer_name}</span><span className="mt-1 block truncate text-[10px] font-black">{action}</span></span><span className="shrink-0 rounded-lg bg-slate-950/40 px-2 py-1 text-[9px] font-black">فتح</span></button>; })}</div>
                  {managerPriorityQueue.length > 6 && <button type="button" onClick={() => setShowAllPriority(value => !value)} className="mt-3 w-full rounded-xl border border-orange-400/30 px-3 py-2 text-center text-[10px] font-black text-orange-200">{showAllPriority ? 'عرض أقل' : `عرض الكل (${managerPriorityQueue.length})`}</button>}
                </section>}

              {/* ملخص اليوم وأدوات الإدارة — قابل للطي؛ مطوي افتراضياً على الموبايل */}
              <div className="rounded-[1.5rem] border border-slate-700/50 bg-slate-900/30 overflow-hidden">
              <button type="button" onClick={toggleDaySummary} aria-expanded={showDaySummary} className="flex w-full items-center justify-between gap-2 px-4 py-3 text-right transition hover:bg-slate-800/40">
                <span className="flex min-w-0 items-center gap-2 text-xs font-black text-white"><LayoutDashboard size={16} className="shrink-0 text-orange-400" /><span className="truncate">ملخص اليوم وأدوات الإدارة</span><span className="hidden rounded-full bg-slate-800 px-2 py-0.5 text-[9px] font-black text-slate-400 sm:inline">الرصيد · وصول سريع · ملف اليوم</span></span>
                <span className="shrink-0 rounded-lg bg-orange-500/15 px-2.5 py-1 text-[10px] font-black text-orange-300">{showDaySummary ? 'إخفاء ▲' : 'عرض ▼'}</span>
              </button>
              {showDaySummary && (
              <div>
              {/* Operations Center Header */}
	              <div className="bg-gradient-to-br from-white to-[#EEF1F4] rounded-[1.25rem] p-4 sm:p-5 border border-[#D8DEE6] shadow-2xl relative overflow-hidden">
	                <div className="absolute top-0 left-0 w-1.5 h-full bg-cyan-500"></div>
	                <div className="absolute -top-24 -right-24 w-64 h-64 bg-orange-600/10 rounded-full blur-3xl"></div>
	                
	                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
	                  <div>
	                    <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-3">
	                      <LayoutDashboard className="text-orange-500 w-8 h-8 sm:w-10 sm:h-10" /> مركز العمليات
	                    </h2>
	                    <div className="flex items-center gap-3 mt-2">
	                      <div className="text-3xl sm:text-4xl font-black text-emerald-400 tabular-nums">{cashBalance.toLocaleString()} <span className="text-sm text-emerald-600/70">ج.م</span></div>
	                      <div className="h-6 w-[1px] bg-slate-700 mx-1"></div>
	                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">الرصيد المتاح</p>
	                    </div>
	                  </div>
	                  
	                                    <div className="relative grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full md:w-auto">
                    <button type="button" onClick={() => setShowQuickActions((value) => !value)} className="flex-1 md:flex-none bg-orange-600 hover:bg-orange-500 text-white px-5 py-3 rounded-2xl text-xs font-black flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-900/20 active:scale-95" aria-expanded={showQuickActions} aria-controls="manager-quick-actions">
                      <Search size={18} /> وصول سريع
                    </button>
                    {showQuickActions && <div id="manager-quick-actions" className="absolute right-0 top-full z-50 mt-2 w-full min-w-[280px] max-w-sm rounded-3xl border border-slate-700 bg-slate-900 p-3 shadow-2xl">
                      <div className="relative mb-2"><Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} /><input autoFocus value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setActiveTab('orders'); }} placeholder="ابحث برقم الأوردر أو الهاتف أو الاسم" className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-10 py-3 text-xs font-bold text-white outline-none focus:border-orange-500" /></div>
                      <div className="grid grid-cols-2 gap-2">
                        <button type="button" onClick={() => { setEditingOrder(null); setShowOrderModal(true); setShowQuickActions(false); }} className="rounded-2xl bg-orange-600/15 px-3 py-3 text-xs font-black text-orange-200 hover:bg-orange-600/25"><Plus size={15} className="mx-auto mb-1" />تسجيل أوردر</button>
                        <button type="button" onClick={() => { clearFilters(); setFilterTechnician('__NONE__'); setShowQuickActions(false); }} className="rounded-2xl bg-amber-600/15 px-3 py-3 text-xs font-black text-amber-200 hover:bg-amber-600/25"><UserPlus size={15} className="mx-auto mb-1" />تعيين فني</button>
                        <button type="button" onClick={() => { setActiveTab('cash'); setShowQuickActions(false); }} className="rounded-2xl bg-emerald-600/15 px-3 py-3 text-xs font-black text-emerald-200 hover:bg-emerald-600/25"><Wallet size={15} className="mx-auto mb-1" />مراجعة الخزنة</button>
                        <button type="button" onClick={() => { setActiveTab('reports'); setShowQuickActions(false); }} className="rounded-2xl bg-blue-600/15 px-3 py-3 text-xs font-black text-blue-200 hover:bg-blue-600/25"><FileCheck size={15} className="mx-auto mb-1" />التقارير</button>
                      </div>
                    </div>}
                    <button onClick={() => { void sendDailyReportToApp(); }} className="w-full sm:flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-700 text-white px-3 sm:px-5 py-3 rounded-2xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-900/20 active:scale-95">
	                      <Send size={18} /> تقرير اليوم
	                    </button>
	                    {isAdmin && (
	                      <button type="button" onClick={() => setShowManualPushModal(true)} className="w-full sm:flex-1 md:flex-none bg-blue-600 hover:bg-blue-500 text-white px-3 sm:px-5 py-3 rounded-2xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/20 active:scale-95">
	                        <Bell size={18} /> رسالة للفنيين
	                      </button>
	                    )}
	                    <button onClick={() => setActiveTab('cash')} className="w-full sm:flex-1 md:flex-none bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 sm:px-5 py-3 rounded-2xl text-[11px] sm:text-xs font-black transition-all border border-slate-700 flex items-center justify-center gap-2 active:scale-95">
	                      <Wallet size={18} /> الخزنة
	                    </button>
	                    {canEditDelete() && <button type="button" onClick={() => { void handleAutoCancelStaleOrders(); }} className="w-full sm:flex-1 md:flex-none bg-rose-600/15 hover:bg-rose-600/25 text-rose-200 px-3 sm:px-4 py-3 rounded-2xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-2 transition-all border border-rose-500/20 active:scale-95" title="إلغاء الأوردرات الأقدم من 30 يومًا بلا تحديث أو معاملة مالية"><Trash2 size={17} /> تنظيف القديم</button>}
                    <button onClick={() => { void fetchData(); }} className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-2xl border border-slate-700 transition-all active:scale-95 flex items-center justify-center" aria-label="تحديث">
	                      <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
	                    </button>
	                  </div>
	                </div>

	                {/* ملف اليوم التشغيلي */}
                <div className="mt-4 sm:mt-6 rounded-3xl border border-orange-500/20 bg-slate-950/45 p-3 sm:p-4 overflow-hidden">
                  <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"><div><h3 className="text-sm font-black text-white">ملف اليوم التشغيلي</h3><p className="mt-1 text-[10px] font-bold text-slate-500">ملخص سريع للمنجز والمتبقي اليوم</p></div><span className="rounded-full bg-orange-500/10 px-3 py-1 text-[10px] font-black text-orange-200">{todayOperationSummary.total} أوردر</span></div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5"><div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3"><div className="text-lg font-black text-white">{todayOperationSummary.active}</div><div className="text-[10px] font-bold text-slate-500">متبقي نشط</div></div><div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3"><div className="text-lg font-black text-emerald-300">{todayOperationSummary.completed}</div><div className="text-[10px] font-bold text-slate-500">تم إنجازه</div></div><div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3"><div className="text-lg font-black text-amber-300">{todayOperationSummary.unassigned}</div><div className="text-[10px] font-bold text-slate-500">بلا فني</div></div><div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-3"><div className="text-lg font-black text-blue-300">{todayOperationSummary.collected}</div><div className="text-[10px] font-bold text-slate-500">تم تحصيله</div></div><div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3"><div className="text-lg font-black text-slate-200">{todayOperationSummary.total - todayOperationSummary.completed}</div><div className="text-[10px] font-bold text-slate-500">يحتاج متابعة</div></div></div>
                </div>
                {/* Smart Stats Grid */}
		                <div className="hidden grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 mt-8" aria-hidden="true">
		                  <button type="button" className="bg-slate-950/60 p-4 rounded-3xl border border-white/5 hover:border-blue-500/30 transition-all group text-right active:scale-95" onClick={() => { clearFilters(); const today = getEgyptTodayString(); setFilterDateFrom(today); setFilterDateTo(today); }}>
		                    <div className="text-[10px] text-slate-500 font-black mb-1 uppercase tracking-widest flex items-center gap-1.5"><Clock size={12}/> أوردرات اليوم</div>
		                    <div className="text-2xl font-black text-white group-hover:text-blue-400 transition-colors">{orders.filter(isOrderToday).length}</div>
		                  </button>
		                  <button type="button" className="bg-slate-950/60 p-4 rounded-3xl border border-white/5 hover:border-orange-500/30 transition-all group text-right active:scale-95" onClick={() => { clearFilters(); setFilterTechnician('__NONE__'); }}>
		                    <div className="text-[10px] text-slate-500 font-black mb-1 uppercase tracking-widest flex items-center gap-1.5"><UserPlus size={12}/> بدون فني</div>
		                    <div className={`text-2xl font-black ${orders.filter(o => !o.technician || o.technician === '-' || o.technician === '').length > 0 ? 'text-orange-500 animate-pulse' : 'text-white'}`}>
		                      {orders.filter(o => !o.technician || o.technician === '-' || o.technician === '').length}
		                    </div>
		                  </button>
		                  <button type="button" className="bg-slate-950/60 p-4 rounded-3xl border border-white/5 hover:border-red-500/30 transition-all group text-right active:scale-95" onClick={() => { clearFilters(); setFilterDelay('delayed'); }}>
		                    <div className="text-[10px] text-slate-500 font-black mb-1 uppercase tracking-widest flex items-center gap-1.5"><AlertCircle size={12}/> متأخرة <Ic e="🚨" /></div>
		                    <div className={`text-2xl font-black ${orders.filter(o => isDelayed(o)).length > 0 ? 'text-red-500' : 'text-white'}`}>
		                      {orders.filter(o => isDelayed(o)).length}
		                    </div>
		                  </button>
		                  <button type="button" className="bg-slate-950/60 p-4 rounded-3xl border border-white/5 hover:border-emerald-500/30 transition-all group text-right active:scale-95" onClick={() => { clearFilters(); setFilterStatus('__UNPAID__'); }}>
		                    <div className="text-[10px] text-slate-500 font-black mb-1 uppercase tracking-widest flex items-center gap-1.5"><DollarSign size={12}/> تحصيل معلق</div>
<div className={`text-2xl font-black ${pendingCollectionOrders.length > 0 ? 'text-amber-500' : 'text-white'}`}>
	                      {pendingCollectionOrders.length}
		                    </div>
		                  </button>
		                  <button type="button" className="bg-slate-950/60 p-4 rounded-3xl border border-white/5 hover:border-indigo-500/30 transition-all group text-right active:scale-95 sm:col-span-2 lg:col-span-1" onClick={() => { clearFilters(); setShowCompletedOrders(true); setFilterWarranty('active'); setFilterStatus('completed'); }}>
		                    <div className="text-[10px] text-slate-500 font-black mb-1 uppercase tracking-widest flex items-center gap-1.5"><ShieldCheck size={12}/> ضمان ساري</div>
		                    <div className="text-2xl font-black text-emerald-400">{[...orders, ...archivedOrders].filter(o => getWarrantyStatus(o).status === 'active').length}</div>
                  </button>
                </div>
              </div>

              </div>
              )}
              </div>

              {showCollectionBanner && pendingCollectionOrders.length > 0 && (
	                <div className="relative overflow-hidden rounded-[2rem] border-2 border-amber-300/70 bg-gradient-to-l from-amber-500/25 via-orange-500/10 to-slate-900 p-4 shadow-[0_0_28px_rgba(245,158,11,0.22)] animate-in fade-in slide-in-from-top-2 duration-300">
	                  <div className="absolute -left-10 -top-10 h-28 w-28 rounded-full bg-amber-300/20 blur-2xl" />
	                  <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
	                    <div className="flex items-center gap-3">
	                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-300/25 text-amber-100 border border-amber-200/50 animate-pulse"><Wallet size={22} /></div>
	                      <div>
	                        <p className="text-sm font-black text-amber-100">تحصيل يحتاج تأكيدك الآن</p>
	                        <p className="mt-1 text-[10px] font-bold text-amber-200/70">{pendingCollectionOrders.length} أوردر ينتظر اعتماد استلام نصيب الشركة، ويشمل كشف/زيارة عند وجوده</p>
	                      </div>
	                    </div>
	                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                          <button type="button" onClick={() => { setShowCompletedOrders(true); setFilterStatus('__UNPAID__'); }} className="w-full rounded-xl bg-amber-300 px-4 py-2.5 text-xs font-black text-slate-950 shadow-lg shadow-amber-500/30 transition-all hover:bg-amber-200 active:scale-95">فتح قائمة التحصيل</button>
                          {isAdmin && <button type="button" disabled={isSubmitting} onClick={hideOldManualCollections} className="w-full rounded-xl border border-amber-200/40 bg-slate-950/40 px-3 py-2.5 text-[10px] font-black text-amber-100 transition-all hover:bg-slate-950/70 disabled:opacity-50">إنهاء التحصيل الظاهر يدوياً</button>}
                        </div>
	                  </div>
	                </div>
	              )}

	              {/* Unified Filter Bar */}
	              <div className="bg-slate-900 rounded-[2rem] p-4 border border-slate-800 shadow-xl space-y-4">
	                <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
	                  <div className="relative flex-1">
	                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
	                    <input 
	                      type="text" 
	                      placeholder={isViewer ? "بحث بالاسم أو رقم الأوردر..." : "بحث بالاسم أو الهاتف أو رقم الأوردر..."} 
	                      className="w-full pr-12 pl-4 py-3 bg-slate-950/50 border border-slate-800 rounded-2xl text-white font-bold focus:border-orange-500 outline-none transition-all" 
	                      value={searchTerm} 
	                      onChange={e => setSearchTerm(e.target.value)} 
	                    />
	                  </div>
	                  
	                  <div className="flex gap-2">
	                    <button 
	                      type="button" 
	                      onClick={() => setShowAdvancedFilters(!showAdvancedFilters)} 
	                      className={`flex-1 lg:flex-none flex items-center justify-center gap-2 rounded-2xl border px-6 py-3 text-sm font-black transition-all ${showAdvancedFilters ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-900/20' : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-orange-500'}`}
	                    >
	                      <SlidersHorizontal size={18} /> تصفية {showAdvancedFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
	                    </button>
	                    
	                    {canEditDelete() && (
	                      <button 
	                        onClick={() => { setEditingOrder(null); setFormData({ customer_name: '', phone: '', device_type: '', address: '', brand: '', problem_description: '', technician: '', status: 'pending', total_amount: 0, parts_cost: 0, transport_cost: 0, net_amount: 0, company_share: 0, technician_share: 0, is_paid: false, invoice_approved: false, warranty_period: '6 أشهر', invoice_date: '', parts_used: '', date: new Date().toLocaleDateString("ar-EG") }); setShowOrderModal(true); }}
	                        className="flex-1 lg:flex-none bg-orange-600 hover:bg-orange-500 text-white px-6 py-3 rounded-2xl font-black text-sm shadow-lg shadow-orange-900/20 transition-all flex items-center justify-center gap-2 active:scale-95"
	                      >
	                        <Plus size={20} /> أوردر جديد
	                      </button>
	                    )}
	                  </div>
	                </div>

                {deferredSearchTerm.trim().length >= 3 && (() => {
	                  const archiveHits = archivedOrders.filter((o: any) => matchesAnyOrderQuery(o, deferredSearchTerm)).length;
	                  const deletedHits = deletedOrders.filter((o: any) => matchesAnyOrderQuery(o, deferredSearchTerm)).length;
	                  if (!archiveHits && !deletedHits) return null;
	                  return (
	                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-300">
	                      <span>نتائج أخرى لنفس البحث:</span>
	                      {archiveHits > 0 && <button type="button" onClick={() => { setArchiveSearchTerm(searchTerm); setFilterStatus('all'); setFilterTechnician(''); setArchiveDateFilter(''); setActiveTab('archived'); }} className="rounded-full border border-indigo-500/40 bg-indigo-600/20 px-3 py-1 text-indigo-200">في الأرشيف ({archiveHits})</button>}
	                      {deletedHits > 0 && <button type="button" onClick={() => setShowDeleted(true)} className="rounded-full border border-red-500/40 bg-red-600/20 px-3 py-1 text-red-300">في المحذوفة ({deletedHits})</button>}
	                    </div>
	                  );
	                })()}

                {/* Advanced Filters Panel */}
	                {showAdvancedFilters && (
	                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-slate-950/30 rounded-3xl border border-white/5 animate-in fade-in slide-in-from-top-2 duration-300">
	                    <div className="space-y-1.5">
	                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">الحالة</label>
	                      <select value={filterStatus} onChange={e => { const nextStatus = e.target.value; setFilterStatus(nextStatus); if (nextStatus === 'completed') setShowCompletedOrders(true); }} className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs font-bold outline-none focus:border-orange-500 transition-all">
	                        <option value="live">⚡ العمل الحالي (النشط)</option>
	                        <option value="all">جميع الحالات</option>
	                        <option value="pending">⏳ قيد الانتظار</option>
	                        <option value="in-progress">🔧 قيد التنفيذ</option>
	                        <option value="inspected">🔍 تم الكشف</option>
	                        <option value="completed">✅ مكتمل</option>
	                        <option value="__UNPAID__">💰 يحتاج تأكيد التحصيل</option>
	                        <option value="cancelled">❌ ملغي</option>
	                        <option value="deferred">⏰ مؤجل</option>
                            <option value="returned">⚠️ المرتجعات</option>
	                      </select>
	                    </div>
	                    <div className="space-y-1.5">
	                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">الفني</label>
	                      <select value={filterTechnician} onChange={e => setFilterTechnician(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs font-bold outline-none focus:border-orange-500 transition-all">
	                        <option value="">جميع الفنيين</option>
	                        {technicians.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
	                      </select>
	                    </div>
	                    <div className="space-y-1.5">
	                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">نوع الجهاز</label>
	                      <select value={filterDeviceType} onChange={e => setFilterDeviceType(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs font-bold outline-none focus:border-orange-500 transition-all">
	                        <option value="">جميع الأجهزة</option>
	                        {DEVICE_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
	                      </select>
	                    </div>
	                    <div className="space-y-1.5">
	                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">الفترة الزمنية</label>
	                      <div className="flex gap-2">
	                        <input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className="flex-1 p-3 bg-slate-900 border border-slate-800 rounded-xl text-white text-[10px] font-bold outline-none focus:border-orange-500 transition-all" />
	                        <input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} className="flex-1 p-3 bg-slate-900 border border-slate-800 rounded-xl text-white text-[10px] font-bold outline-none focus:border-orange-500 transition-all" />
	                      </div>
	                    </div>
	                  </div>
	                )}

	                {/* Active Filter Tags */}
	                <div className="flex flex-wrap gap-2 items-center">
	                  <div className="flex items-center gap-2">
	                    {!isViewer && (
	                      <button 
	                        onClick={() => setShowCompletedOrders(!showCompletedOrders)} 
	                        className={`px-4 py-1.5 rounded-full text-[10px] font-black transition-all flex items-center gap-2 border ${showCompletedOrders ? 'bg-blue-600/20 border-blue-500/50 text-blue-400' : 'bg-slate-800/50 border-slate-700 text-slate-500 hover:text-slate-300'}`}
	                      >
	                        {showCompletedOrders ? <EyeOff size={12} /> : <Eye size={12} />} {showCompletedOrders ? 'إخفاء المكتمل' : 'استدعاء المكتمل'}
	                      </button>
	                    )}
	                    <button 
	                      onClick={() => setShowDeleted(!showDeleted)} 
	                      className={`px-4 py-1.5 rounded-full text-[10px] font-black transition-all flex items-center gap-2 border ${showDeleted ? 'bg-red-600/20 border-red-500/50 text-red-400' : 'bg-slate-800/50 border-slate-700 text-slate-500 hover:text-slate-300'}`}
	                    >
	                      <Trash2 size={12} /> {showDeleted ? 'إخفاء المحذوفة' : `المحذوفة (${deletedOrders.length})`}
	                    </button>
	                  </div>
	                  
	                  <div className="h-4 w-[1px] bg-slate-800 mx-1"></div>
	                  
	                  {/* Smart Pills */}
	                  {(searchTerm || filterStatus !== 'all' || filterTechnician || filterDeviceType || filterDateFrom || filterDateTo || filterDelay === 'delayed') ? (
	                    <>
	                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">النتائج لـ:</span>
	                      {searchTerm && <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-3 py-1 rounded-full text-[9px] font-black flex items-center gap-1.5">🔍 {searchTerm} <X size={10} className="cursor-pointer" onClick={() => setSearchTerm('')}/></span>}
	                      {filterStatus !== 'live' && <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-[9px] font-black flex items-center gap-1.5">🏷️ {filterStatus === 'all' ? 'الكل' : filterStatus === '__UNPAID__' ? 'يحتاج تأكيد التحصيل' : filterStatus} <X size={10} className="cursor-pointer" onClick={() => setFilterStatus('live')}/></span>}
	                      {filterTechnician && <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 px-3 py-1 rounded-full text-[9px] font-black flex items-center gap-1.5">👨‍🔧 {filterTechnician === '__NONE__' ? 'بدون فني' : filterTechnician} <X size={10} className="cursor-pointer" onClick={() => setFilterTechnician('')}/></span>}
	                      {filterDelay === 'delayed' && <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 rounded-full text-[9px] font-black flex items-center gap-1.5"><Ic e="🚨" /> متأخر <X size={10} className="cursor-pointer" onClick={() => setFilterDelay('all')}/></span>}
	                      
                        {filterStatus === '__UNPAID__' && isAdmin && pendingCollectionOrders.length > 0 && (
                          <button 
                            onClick={handleBatchConfirmPaid}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded-full text-[9px] font-black flex items-center gap-1.5 shadow-lg animate-pulse"
                          >
                            <CheckCircle2 size={12} /> اعتماد تحصيل الكل ({pendingCollectionOrders.length})
                          </button>
                        )}

                        <button onClick={clearFilters} className="text-[10px] font-black text-slate-500 hover:text-white transition-colors underline decoration-slate-700 underline-offset-4">مسح الكل</button>
	                    </>
	                  ) : (
	                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest italic">لا توجد فلاتر نشطة</span>
	                  )}
	                </div>
	              </div>

	            {!showDeleted && filteredOrders.length === 0 && !showCompletedOrders && (
	              <div className="bg-slate-900/50 rounded-[2rem] border border-slate-800 border-dashed py-16 text-center animate-in fade-in zoom-in duration-500">
	                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-600">
	                  <Search size={40} />
	                </div>
	                <h3 className="text-lg font-black text-white">لا توجد أوردرات مفتوحة حالياً</h3>
	                <p className="text-sm text-slate-500 mt-2 max-w-xs mx-auto">جرب استخدام أيقونة العين لاستدعاء الأوردرات المكتملة أو قم بإضافة أوردر جديد.</p>
	              </div>
	            )}

		            {!showDeleted && filteredOrders.length > 0 && (
                        <div className="space-y-6 mb-10">
                          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/50 p-2">
                            <button type="button" onClick={() => setShowQuickAnalysis((value) => !value)} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[10px] font-black transition ${showQuickAnalysis ? 'border-orange-400/50 bg-orange-500/15 text-orange-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-orange-400/40'}`} title="عدادات الأداء">
                              <LayoutDashboard size={15} /><span>العدادات</span><span className="rounded-full bg-slate-800 px-2 py-0.5 text-[9px] text-orange-200">{allFilteredOrders.length}</span>
                            </button>
                            <button type="button" onClick={() => setShowStageSummary((value) => !value)} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[10px] font-black transition ${showStageSummary ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/40'}`} title="مراحل التشغيل">
                              <ClipboardList size={15} /><span>المراحل</span><span className="rounded-full bg-slate-800 px-2 py-0.5 text-[9px] text-cyan-200">{operationStageSummary.due + operationStageSummary.blocked}</span>
                            </button>
                            <button type="button" onClick={() => setShowCommandCenter((value) => !value)} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[10px] font-black transition ${needsAttentionSummary.total > 0 ? 'animate-pulse border-rose-400/70 bg-rose-500/20 text-rose-100 shadow-[0_0_18px_rgba(244,63,94,0.2)]' : showCommandCenter ? 'border-rose-400/50 bg-rose-500/15 text-rose-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-rose-400/40'}`} title="مركز القيادة - تنبيهات عاجلة">
                              <Bell size={15} className={needsAttentionSummary.total > 0 ? 'animate-bounce' : ''} /><span>القيادة</span><span className="rounded-full bg-slate-950/50 px-2 py-0.5 text-[9px] text-rose-200">{needsAttentionSummary.total}</span>
                            </button>
                            <button type="button" onClick={() => setShowTechnicianDistribution((value) => !value)} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[10px] font-black transition ${showTechnicianDistribution ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-400/40'}`} title="توزيع الفنيين">
                              <Users size={15} /><span>الفنيون</span><span className="rounded-full bg-slate-800 px-2 py-0.5 text-[9px] text-emerald-200">{technicians.length}</span>
                            </button>
                          </div>
                          {needsAttentionSummary.total > 0 && <button type="button" onClick={() => { stopUrgentAlert(); openCommandCenter(needsAttentionSummary.unassigned > 0 ? 'unassigned' : needsAttentionSummary.collection > 0 ? 'collection' : 'delayed'); }} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-rose-400/40 bg-gradient-to-l from-rose-500/15 via-red-500/10 to-transparent px-3 py-2 text-right shadow-[0_0_22px_rgba(244,63,94,0.12)] transition hover:border-rose-300/70 hover:bg-rose-500/20" aria-live="polite">
                            <span className="flex min-w-0 items-center gap-2"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-200"><Bell size={14} className="animate-pulse" /></span><span className="truncate text-[10px] font-black text-rose-100">تنبيه عاجل: {needsAttentionSummary.unassigned > 0 ? 'أوردرات بلا فني' : needsAttentionSummary.collection > 0 ? 'تحصيل يحتاج تأكيد' : 'طلبات متأخرة تحتاج إجراء'}</span></span><span className="shrink-0 rounded-full bg-rose-500/20 px-2.5 py-1 text-[10px] font-black text-rose-100">فتح {needsAttentionSummary.total}</span>
                          </button>}
                          {/* Quick Analysis Grid */}
                        <div className={`${showQuickAnalysis ? 'grid' : 'hidden'} grid-cols-2 md:grid-cols-4 gap-4`}>
			                  <button type="button" onClick={() => setFilterStatus('in-progress')} className="bg-blue-600/10 border border-blue-600/20 rounded-[2rem] p-5 text-center hover:bg-blue-600/20 transition-all group shadow-lg shadow-blue-900/5 active:scale-95">
			                    <div className="text-4xl font-black text-blue-400 group-hover:scale-110 transition-transform tabular-nums">{filteredOrders.filter(o => o.status === 'in-progress').length}</div>
			                    <div className="text-[10px] font-black text-blue-300/60 mt-2 uppercase tracking-widest flex items-center justify-center gap-1.5"><Wrench size={12}/> قيد التنفيذ</div>
			                  </button>
			                  <button type="button" onClick={() => setFilterDelay('delayed')} className="bg-red-600/10 border border-red-600/20 rounded-[2rem] p-5 text-center hover:bg-red-600/20 transition-all group shadow-lg shadow-red-900/5 active:scale-95">
			                    <div className="text-4xl font-black text-red-400 group-hover:scale-110 transition-transform tabular-nums">{filteredOrders.filter(o => isDelayed(o)).length}</div>
			                    <div className="text-[10px] font-black text-red-300/60 mt-2 uppercase tracking-widest flex items-center justify-center gap-1.5"><AlertCircle size={12}/> متأخرة</div>
			                  </button>
			                  <button type="button" onClick={() => { setShowCompletedOrders(true); setFilterStatus('completed'); }} className="bg-emerald-600/10 border border-emerald-600/20 rounded-[2rem] p-5 text-center hover:bg-emerald-600/20 transition-all group shadow-lg shadow-emerald-900/5 active:scale-95">
				                    <div className="text-4xl font-black text-emerald-400 group-hover:scale-110 transition-transform tabular-nums">{allFilteredOrders.filter(o => o.status === 'completed').length}</div>
				                    <div className="text-[10px] font-black text-emerald-300/60 mt-2 uppercase tracking-widest flex items-center justify-center gap-1.5"><CheckCircle2 size={12}/> مكتملة</div>
				                  </button>
					                  <button type="button" onClick={() => setFilterStatus('all')} className="bg-slate-800/50 border border-slate-700/50 rounded-[2rem] p-5 text-center hover:bg-slate-800 transition-all group shadow-lg active:scale-95">
					                    <div className="text-4xl font-black text-white group-hover:scale-110 transition-transform tabular-nums">{allFilteredOrders.length}</div>
					                    <div className="text-[10px] font-black text-slate-500 mt-2 uppercase tracking-widest flex items-center justify-center gap-1.5"><ClipboardList size={12}/> {filterStatus === 'live' ? 'العمل الحالي' : 'الإجمالي'}</div>
					                  </button>
		                </div>

                  {/* لوحة التقارير البيانية المصغرة */}
                  <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
                    <div className="flex justify-between items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                        <LayoutDashboard size={16} className="text-orange-500" /> تحليل حالة العمل
                      </h3>
                      <button type="button" onClick={() => setShowWorkAnalysis((value) => !value)} className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-[10px] font-black text-slate-300 hover:bg-slate-700">
                        {showWorkAnalysis ? 'إخفاء التحليل' : 'عرض التحليل'}
                      </button>
                    </div>
                    {showWorkAnalysis && <div className="mt-4 space-y-3">
	                      {['pending', 'in-progress', 'completed', 'cancelled'].map(status => {
	                        const count = allFilteredOrders.filter(o => o.status === status).length;
	                        const percentage = allFilteredOrders.length > 0 ? (count / allFilteredOrders.length) * 100 : 0;
                        const color = status === 'completed' ? 'bg-green-500' : status === 'in-progress' ? 'bg-blue-500' : status === 'pending' ? 'bg-yellow-500' : 'bg-red-500';
                        const label = status === 'completed' ? 'مكتمل' : status === 'in-progress' ? 'قيد التنفيذ' : status === 'pending' ? 'قيد الانتظار' : 'ملغي';

	                        return (
	                          <button 
                              key={status} 
                              type="button"
                              onClick={() => {
                                if (status === 'completed') setShowCompletedOrders(true);
                                setFilterStatus(status);
                              }}
                              className="w-full text-right space-y-1 group active:scale-[0.98] transition-all"
                            >
	                            <div className="flex justify-between text-[10px] font-bold group-hover:text-white transition-colors">
	                              <span className="text-slate-400 group-hover:text-slate-200">{label}</span>
	                              <span className="text-slate-200">{count} أوردر ({Math.round(percentage)}%)</span>
	                            </div>
	                            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-white/5">
	                              <div
	                                className={`${color} h-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(0,0,0,0.5)]`}
	                                style={{ width: `${percentage}%` }}
	                              ></div>
	                            </div>
	                          </button>
	                        );
                      })}
                    </div>}
                  </div>
	              </div>
	            )}

            {/* نظام التبويبات الذكي (Kanban Mobile) */}
	                <div className="flex flex-nowrap gap-3 overflow-x-auto no-scrollbar pb-3 mb-4 bg-slate-950/80 backdrop-blur-md py-2 -mx-4 px-4">
	                  {[
	                    { id: 'live', label: 'العمل الحالي ⚡', color: 'emerald' },
	                    { id: 'all', label: 'الكل', color: 'slate' },
	                    { id: 'pending', label: 'قيد الانتظار', color: 'amber' },
                    { id: 'in-progress', label: 'قيد التنفيذ', color: 'blue' },
                    { id: 'inspected', label: 'كشف / زيارة', color: 'cyan' },
                    { id: 'completed', label: 'مكتمل', color: 'emerald' },
                    { id: 'returned', label: 'المرتجع ⚠️', color: 'rose' },
                    { id: 'cancelled', label: 'ملغي', color: 'rose' },
                    { id: 'deferred', label: 'مؤجل', color: 'purple' }
	                  ].map(tab => {
	                    let count = 0;
	                    if (tab.id === 'all') {
	                      count = dateFilteredOrders.length;
	                    } else if (tab.id === 'live') {
	                      // حساب الأوردرات النشطة فقط (نفس منطق الفلترة الفعلي)
	                      count = dateFilteredOrders.filter(o => 
	                        isCollectionPending(o) || 
	                        pinnedOrderIds.has(o.id) || 
	                        ['in-progress', 'in_progress', 'pending', 'returned'].includes(o.status) || 
	                        !o.technician || o.technician === '-' || o.technician === ''
	                      ).length;
	                    } else {
	                      count = dateFilteredOrders.filter(o => o.status === tab.id).length;
	                    }
	                    const isActive = filterStatus === tab.id && !quickFilter && filterDelay === 'all';
                    return (
                      <button
                        key={tab.id}
                        onClick={() => { setQuickFilter(''); setFilterDelay('all'); setFilterStatus(tab.id); }}
                        className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-2xl whitespace-nowrap transition-all border-2 ${
                          isActive
                          ? `bg-${tab.color}-600 border-${tab.color}-500 text-white shadow-lg shadow-${tab.color}-900/20 scale-105`
                          : `bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700`
                        }`}
                      >
                        <span className="text-xs font-black">{tab.label}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isActive ? 'bg-white/20' : 'bg-slate-800'}`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                
                  {[
                    { key: 'late', label: 'متأخر ⏰', count: quickChipCounts.late, active: filterDelay === 'delayed', onClick: () => { setQuickFilter(''); setFilterStatus('live'); setFilterDelay(filterDelay === 'delayed' ? 'all' : 'delayed'); } },
                    { key: 'due', label: 'متابعة اليوم', count: quickChipCounts.due, active: quickFilter === 'due', onClick: () => { setFilterDelay('all'); setFilterStatus('live'); setQuickFilter(quickFilter === 'due' ? '' : 'due'); } },
                    { key: 'transfer', label: 'مقفول وفي انتظار تحويل الفني', count: quickChipCounts.transfer, active: quickFilter === 'transfer', onClick: () => { setFilterDelay('all'); setFilterStatus('live'); setQuickFilter(quickFilter === 'transfer' ? '' : 'transfer'); } },
                  ].filter(chip => chip.count > 0 || chip.active).map(chip => (
                    <button key={chip.key} type="button" onClick={chip.onClick} style={{ order: -1 }} className={'flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-2xl whitespace-nowrap transition-all border-2 ' + (chip.active ? 'bg-rose-600 border-rose-500 text-white shadow-lg' : 'bg-slate-900 border-rose-500/40 text-rose-300 hover:border-rose-400')}>
                      <span className="text-xs font-black">{chip.label}</span>
                      <span className={'text-[10px] px-2 py-0.5 rounded-full font-bold ' + (chip.active ? 'bg-white/20' : 'bg-slate-800')}>{chip.count}</span>
                    </button>
                  ))}
                </div>
                {!showDeleted && !searchTerm && !filterTechnician && (
                  <>
                  <button type="button" onClick={() => openCommandCenter(needsAttentionSummary.unassigned > 0 ? 'unassigned' : needsAttentionSummary.collection > 0 ? 'collection' : 'delayed')} className="hidden mb-4 flex w-full flex-col gap-3 rounded-3xl border border-orange-400/40 bg-gradient-to-l from-orange-500/15 via-slate-950/60 to-slate-950/40 p-4 text-right shadow-lg shadow-orange-950/10 transition hover:border-orange-300/70 hover:bg-orange-500/20 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-black text-orange-200"><AlertCircle size={17} /> يحتاج تدخلك الآن</div>
                      <p className="mt-1 text-[10px] font-bold text-slate-400">اضغط لفتح أعلى أولوية مباشرة</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-black">
                      <span className="rounded-full bg-orange-500/20 px-3 py-1 text-orange-200">{needsAttentionSummary.total} أوردر</span>
                      {needsAttentionSummary.unassigned > 0 && <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-200">بدون فني {needsAttentionSummary.unassigned}</span>}
                      {needsAttentionSummary.delayed > 0 && <span className="rounded-full bg-red-500/15 px-2.5 py-1 text-red-200">متأخر {needsAttentionSummary.delayed}</span>}
                      {needsAttentionSummary.collection > 0 && <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-rose-200">تحصيل {needsAttentionSummary.collection}</span>}
                    </div>
                  </button>
                   <section className={`${showStageSummary ? 'mb-5' : 'hidden'} rounded-3xl border border-orange-500/20 bg-orange-500/5 p-4`} aria-label="مراحل تشغيل الأوردرات">
                     <div className="mb-3 flex items-center justify-between gap-2"><div><h3 className="text-sm font-black text-white">مراحل تشغيل الأوردرات</h3><p className="mt-1 text-[10px] font-bold text-slate-500">توزيع الحالات المفتوحة بدون خلطها مع الأرشيف</p></div><div className="flex gap-2 text-[10px] font-black"><span className="rounded-full bg-red-500/15 px-2.5 py-1 text-red-200">متابعة اليوم {operationStageSummary.due}</span><span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-200">متعطل {operationStageSummary.blocked}</span></div></div>
                     <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-8">{operationStageSummary.stages.map(stage => <button type="button" key={stage.value} onClick={() => openOperationStage(stage.value)} className={`rounded-xl border p-3 text-right transition hover:-translate-y-0.5 hover:border-orange-400/60 ${filterOperationStage === stage.value ? 'border-orange-300 bg-orange-500/20 shadow-lg shadow-orange-900/20' : 'border-white/5 bg-slate-950/50'}`}><div className="text-[10px] font-black text-slate-400">{stage.label}</div><div className="mt-1 text-xl font-black text-orange-300">{stage.count}</div><div className="mt-1 text-[8px] font-black text-orange-200/60">اضغط للفتح</div></button>)}<button type="button" onClick={() => openOperationStage('__unclassified__')} className={`rounded-xl border p-3 text-right transition hover:-translate-y-0.5 hover:border-amber-300/60 ${filterOperationStage === '__unclassified__' ? 'border-amber-300 bg-amber-500/20 shadow-lg shadow-amber-900/20' : 'border-amber-500/20 bg-amber-500/5'}`}><div className="text-[10px] font-black text-amber-200">غير مصنف</div><div className="mt-1 text-xl font-black text-amber-300">{operationStageSummary.unclassified}</div><div className="mt-1 text-[8px] font-black text-amber-200/60">اضغط للفتح</div></button></div>{filterOperationStage && <button type="button" onClick={clearOperationStage} className="mt-3 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-[10px] font-black text-slate-300 hover:bg-slate-800">عرض كل الأوردرات المفتوحة ×</button>}
                   </section>
                   <section className="hidden mb-5 rounded-3xl border border-white/10 bg-slate-950/40 p-4" aria-label="قائمة مهام المدير اليوم">
                    <div className="mb-3 flex items-center justify-between gap-2"><div><h3 className="text-sm font-black text-white">قائمة مهام اليوم</h3><p className="mt-1 text-[10px] font-bold text-slate-500">كل صف يفتح الإجراء المناسب مباشرة</p></div><span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[10px] font-black text-slate-400">{dailyTaskQueue.length} مهام</span></div>
                    {dailyTaskQueue.length === 0 ? <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-center text-xs font-black text-emerald-300">لا توجد مهام عاجلة الآن</div> : <div className="grid gap-2 md:grid-cols-2">{dailyTaskQueue.map((task) => <button key={task.key} type="button" onClick={() => openCommandCenter(task.key)} className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-3 text-right transition ${task.className}`}><span className="min-w-0"><span className="block text-xs font-black text-white">{task.label}</span><span className="mt-1 block text-[10px] font-bold text-slate-500">{task.hint}</span></span><span className={`shrink-0 rounded-full px-3 py-1 text-sm font-black ${task.badgeClass}`}>{task.count}</span></button>)}</div>}
                  </section>
                  <section className={`${showCommandCenter ? 'mb-5' : 'hidden'} rounded-3xl border border-white/10 bg-slate-950/40 p-4`} aria-label="مركز قيادة الأوردرات">
                    <div className="mb-3 flex items-center justify-between">
                      <div><h3 className="text-sm font-black text-white">مركز قيادة الأوردرات</h3><p className="mt-1 text-[10px] font-bold text-slate-500">الأولوية أولًا، ثم توزيع الحمل على الفنيين</p></div>
                      <span className="rounded-full bg-slate-900 px-3 py-1 text-[10px] font-black text-slate-500">تحديث مباشر</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
                      <button type="button" onClick={() => openCommandCenter('unassigned')} className="rounded-2xl border border-amber-400/50 bg-amber-500/10 p-3 text-right transition hover:-translate-y-0.5 hover:bg-amber-500/20"><div className="flex items-center justify-between text-[10px] font-black text-amber-200"><span>بدون فني</span><AlertCircle size={15} /></div><div className="mt-2 text-2xl font-black text-amber-300">{commandCenterStats.unassigned}</div><div className="text-[9px] font-bold text-amber-200/60">أولوية التعيين</div></button>
                      <button type="button" onClick={() => openCommandCenter('collection')} className="rounded-2xl border border-rose-400/50 bg-rose-500/10 p-3 text-right transition hover:-translate-y-0.5 hover:bg-rose-500/20"><div className="flex items-center justify-between text-[10px] font-black text-rose-200"><span>يحتاج تحصيل</span><Wallet size={15} /></div><div className="mt-2 text-2xl font-black text-rose-300">{commandCenterStats.collection}</div><div className="text-[9px] font-bold text-rose-200/60">تأكيد مطلوب</div></button>
                      <button type="button" onClick={() => openCommandCenter('delayed')} className="rounded-2xl border border-red-400/50 bg-red-500/10 p-3 text-right transition hover:-translate-y-0.5 hover:bg-red-500/20"><div className="flex items-center justify-between text-[10px] font-black text-red-200"><span>متأخر</span><Clock size={15} /></div><div className="mt-2 text-2xl font-black text-red-300">{commandCenterStats.delayed}</div><div className="text-[9px] font-bold text-red-200/60">يحتاج متابعة</div></button>
                      <button type="button" onClick={() => openCommandCenter('active')} className="rounded-2xl border border-blue-400/50 bg-blue-500/10 p-3 text-right transition hover:-translate-y-0.5 hover:bg-blue-500/20"><div className="flex items-center justify-between text-[10px] font-black text-blue-200"><span>نشط الآن</span><Wrench size={15} /></div><div className="mt-2 text-2xl font-black text-blue-300">{commandCenterStats.active}</div><div className="text-[9px] font-bold text-blue-200/60">قيد التنفيذ</div></button>
                      <button type="button" onClick={() => { setSearchTerm(''); setFilterTechnician(''); setFilterDeviceType(''); setFilterDateFrom(''); setFilterDateTo(''); setFilterDelay('all'); setFilterWarranty('all'); setShowCompletedOrders(true); setFilterStatus('completed'); }} className="rounded-2xl border border-emerald-400/50 bg-emerald-500/10 p-3 text-right transition hover:-translate-y-0.5 hover:bg-emerald-500/20"><div className="flex items-center justify-between text-[10px] font-black text-emerald-200"><span>مكتمل</span><CheckCircle2 size={15} /></div><div className="mt-2 text-2xl font-black text-emerald-300">{commandCenterStats.completed}</div><div className="text-[9px] font-bold text-emerald-200/60">مخفي افتراضيًا</div></button>
                    </div>
                  </section>

                  </>
                )}
                {!showDeleted && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {filteredOrders.map(order => {
                  const delayed = isDelayed(order);
                  const noTechnician = !order.technician || order.technician === '-' || order.technician === '';
                  const statusConfig: Record<string, any> = {
                    pending: { label: 'قيد الانتظار', Icon: Clock, card: 'bg-amber-950/30 border-amber-400/50 hover:border-amber-300 hover:shadow-amber-500/20', badge: 'bg-amber-500/15 text-amber-300 border-amber-400/40', icon: 'bg-amber-500/20 text-amber-300', pulse: 'animate-pulse' },
                    'in-progress': { label: 'قيد التنفيذ', Icon: Wrench, card: 'bg-blue-950/30 border-blue-400/50 hover:border-blue-300 hover:shadow-blue-500/20', badge: 'bg-blue-500/15 text-blue-300 border-blue-400/40', icon: 'bg-blue-500/20 text-blue-300', pulse: '' },
                    in_progress: { label: 'قيد التنفيذ', Icon: Wrench, card: 'bg-blue-950/30 border-blue-400/50 hover:border-blue-300 hover:shadow-blue-500/20', badge: 'bg-blue-500/15 text-blue-300 border-blue-400/40', icon: 'bg-blue-500/20 text-blue-300', pulse: '' },
                    completed: { label: 'مكتمل', Icon: CheckCircle2, card: 'bg-emerald-950/30 border-emerald-400/50 hover:border-emerald-300 hover:shadow-emerald-500/20', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40', icon: 'bg-emerald-500/20 text-emerald-300', pulse: '' },
                    cancelled: { label: 'ملغي', Icon: AlertCircle, card: 'bg-rose-950/30 border-rose-400/50 hover:border-rose-300 hover:shadow-rose-500/20', badge: 'bg-rose-500/15 text-rose-300 border-rose-400/40', icon: 'bg-rose-500/20 text-rose-300', pulse: '' },
                    deferred: { label: 'مؤجل', Icon: Clock, card: 'bg-purple-950/30 border-purple-400/50 hover:border-purple-300 hover:shadow-purple-500/20', badge: 'bg-purple-500/15 text-purple-300 border-purple-400/40', icon: 'bg-purple-500/20 text-purple-300', pulse: '' },
                    inspected: { label: 'كشف / زيارة', Icon: Search, card: 'bg-cyan-950/30 border-cyan-400/50 hover:border-cyan-300 hover:shadow-cyan-500/20', badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40', icon: 'bg-cyan-500/20 text-cyan-300', pulse: '' },
                    returned: { label: 'مرتجع صيانة', Icon: RotateCcw, card: 'bg-rose-950/40 border-rose-500/70 hover:border-rose-300 hover:shadow-rose-500/30', badge: 'bg-rose-600 text-white border-rose-400/50', icon: 'bg-rose-500/20 text-rose-300', pulse: 'animate-pulse' },
                    delayed: { label: 'متأخر', Icon: AlertCircle, card: 'bg-red-950/40 border-red-500/70 hover:border-red-300 hover:shadow-red-500/30', badge: 'bg-red-500/20 text-red-300 border-red-400/50', icon: 'bg-red-500/20 text-red-300', pulse: 'animate-pulse' }
                  };
                  const baseConfig = statusConfig[order.status] || { label: order.status, Icon: AlertCircle, card: 'bg-slate-900 border-slate-700 hover:border-slate-500 hover:shadow-slate-500/10', badge: 'bg-slate-500/15 text-slate-300 border-slate-500/40', icon: 'bg-slate-500/20 text-slate-300', pulse: '' };
                  const config = delayed ? statusConfig.delayed : baseConfig;
                  const StatusIcon = config.Icon;
                  const statusRailClass = delayed
                    ? 'bg-rose-400 shadow-[0_0_16px_rgba(248,113,113,0.7)]'
                    : ({ pending: 'bg-cyan-400', 'in-progress': 'bg-blue-400', in_progress: 'bg-blue-400', inspected: 'bg-violet-400', completed: 'bg-emerald-400', deferred: 'bg-violet-400', cancelled: 'bg-slate-500', returned: 'bg-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.55)]' } as Record<string, string>)[order.status] || 'bg-slate-500';
                  const orderCreatedValue = getOrderCreatedValue(order);
                  const activityTime = getOrderActivityTime(order);
                  const activityAge = clockNow - activityTime;
                  const recentlyUpdated = activityTime > 0 && activityAge >= -5 * 60 * 1000 && activityAge <= 30 * 60 * 1000;
                  const elapsedTone = getElapsedTone(orderCreatedValue, clockNow);
                  const pickup = parsePickupReceipt(order);
                  const companyTransfer = parseCompanyTransfer(order.technician_note);
                  const collectionPending = isCollectionPending(order);
                  const transferPending = collectionPending && companyTransfer?.status === 'pending';
                  const followUp = getFollowUpData(order.admin_notes);
                  const shortOrderNumber = String(order.order_number || '').match(/\d{3,}$/)?.[0] || String(order.order_number || '').slice(-6);
                  const elapsedToneClass = elapsedTone === 'urgent' ? 'text-rose-200 bg-rose-500/20 border-rose-400/50 shadow-lg shadow-rose-500/20 animate-pulse' : elapsedTone === 'warning' ? 'text-amber-200 bg-amber-500/20 border-amber-400/40 shadow-lg shadow-amber-500/10' : 'text-slate-200 bg-slate-950/70 border-slate-700';
                  const cardTone = collectionPending ? 'bg-white border-yellow-300/70 shadow-yellow-400/20' : delayed ? 'bg-white border-rose-400/60 shadow-rose-900/20' : 'bg-white border-[#D8DEE6]/90';
                  const isOrderExpanded = expandedOrderIds.has(order.id);
                  const followUpDue = Boolean(followUp.followUpDate && followUp.followUpDate <= getEgyptTodayString());
                  const followUpLabel = followUp.nextAction || (noTechnician ? 'تعيين فني مسؤول' : delayed ? 'مراجعة الطلب المتأخر' : 'تحديد الإجراء التالي');
                  
                  // تحديد لون التوهج بناءً على الحالة
                  const glowColors: Record<string, string> = {
                    'pending': 'group-hover:shadow-cyan-400/25 border-cyan-400/25',
                    'in-progress': 'group-hover:shadow-blue-400/25 border-blue-400/25',
                    'completed': 'group-hover:shadow-emerald-500/20 border-emerald-500/20',
                    'cancelled': 'group-hover:shadow-rose-500/20 border-rose-500/20',
                    'returned': 'group-hover:shadow-rose-600/30 border-rose-600/30 shadow-rose-900/20',
                    'inspected': 'group-hover:shadow-violet-400/25 border-violet-400/25',
                  };
                  const statusGlow = delayed ? 'shadow-red-900/40 border-red-500/40' : glowColors[order.status] || 'border-slate-700/30';

                  return (
	                                          <div 
		                      key={order.id}
                              id={`manager-order-${order.id}`}
                              data-priority-focused={focusedPriorityOrderId === String(order.id)}
		                      role="button"
		                      tabIndex={0}
		                      aria-label={`تعديل أوردر ${order.customer_name}`}
		                      onClick={() => { stopUrgentAlert(); setEditingOrder(order); setFormData(order); setFormStep(1); setShowOrderModal(true); }}
		                      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); stopUrgentAlert(); setEditingOrder(order); setFormData(order); setFormStep(1); setShowOrderModal(true); } }}
		                      className={`group order-card-3d ${cardTone} ${statusGlow} ${recentlyUpdated ? 'ring-2 ring-emerald-300/70 shadow-[0_0_26px_rgba(52,211,153,0.28)]' : ''} w-full min-w-0 rounded-xl border p-3 sm:p-4 transition-all hover:shadow-2xl active:scale-[0.98] cursor-pointer relative overflow-hidden ${config.pulse} bg-white backdrop-blur-md border-opacity-30 hover:border-opacity-100`}
	                    >
	                      <div className={`absolute inset-y-3 right-0 z-20 w-1 rounded-full ${statusRailClass}`} aria-label={`لون حالة الأوردر: ${config.label}`}></div>
                              {collectionPending && <div className="absolute inset-0 pointer-events-none rounded-[1.35rem] border border-amber-300/50 shadow-[0_0_20px_rgba(251,191,36,0.16)]"></div>}
	                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:bg-white/10 transition-all"></div>

		                      {/* Header Section */}
		                      <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-between sm:items-start mb-3 relative z-10">
                            {/* Pin Button */}
                            <button 
                              onClick={(e) => togglePinOrder(e, order.id)}
                              className={`absolute -left-2 -top-2 w-8 h-8 rounded-full flex items-center justify-center transition-all z-20 ${pinnedOrderIds.has(order.id) ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/40 scale-110' : 'bg-slate-800/50 text-slate-500 opacity-0 group-hover:opacity-100 hover:bg-slate-700'}`}
                            >
                              {pinnedOrderIds.has(order.id) ? <Pin size={14} fill="currentColor" /> : <PinOff size={14} />}
                            </button>

<div className="flex min-w-0 flex-col gap-1">
						                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
		                            <h3 className="text-base sm:text-lg font-black text-white group-hover:text-cyan-300 transition-colors leading-tight">{order.customer_name}</h3>
		                            <span className="text-[12.5px] font-black text-slate-300">· {order.device_type || 'جهاز غير محدد'}{order.brand ? ` · ${order.brand}` : ''}</span>
		                            <div className="flex gap-1">
		                              {previousCustomerPhones.has(normalizeCustomerPhone(order.phone)) && <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-1.5 py-0.5 text-[8px] font-black text-emerald-300">✨ عميل سابق{customerOrderCounts.get(normalizeCustomerPhone(order.phone)) ? ' · ' + customerOrderCounts.get(normalizeCustomerPhone(order.phone)) : ''}</span>}
		                              {isNewOrder(order) && <span className="inline-flex items-center gap-1 rounded-full border border-blue-400/30 bg-blue-500/20 px-1.5 py-0.5 text-[8px] font-black text-blue-300 animate-pulse">🆕 جديد الآن</span>}
		                            </div>
			                          </div>
                          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                            {getWarrantyStatus(order).status !== 'none' && (
	                              <div className={`px-2 py-1 rounded-full text-[10.5px] font-black bg-${getWarrantyStatus(order).color}-500/25 text-${getWarrantyStatus(order).color}-300 border border-${getWarrantyStatus(order).color}-500/40 flex items-center gap-1`}>
	                                <ShieldCheck size={12} /> {getWarrantyStatus(order).text}
	                              </div>
	                            )}
	                            {(() => { const wd = getWarrantyDates(order); return wd ? <span className="text-[11px] font-bold text-slate-300">بداية الضمان: {wd.startText} · ينتهي: {wd.endText}</span> : null; })()}
	                          </div>
	                        </div>
	                        
                          <div className="flex w-full min-w-0 flex-wrap items-center justify-start gap-2 sm:w-auto sm:flex-col sm:items-end">
                          <div className="flex items-center gap-1.5">
                            {collectionPending && <span className="px-2.5 py-1.5 rounded-lg text-[11px] font-black border border-amber-300 bg-amber-400/35 text-amber-50 shadow-sm">تحتاج تأكيد التحصيل</span>}
                            {Number((order as any).deposit_amount) > 0 && <span className="whitespace-nowrap px-2.5 py-1.5 rounded-lg text-[11px] font-black border border-violet-300 bg-violet-500/30 text-violet-50 shadow-sm">عربون: {Number((order as any).deposit_amount).toLocaleString('ar-EG')} ج.م</span>}
                            {!transferPending && recentlyUpdated && <span className="px-2.5 py-1.5 rounded-lg text-[11px] font-black border border-emerald-300/60 bg-emerald-400/25 text-emerald-100 shadow-sm">تم التحديث الآن</span>}
                            {(() => { const created = new Date(String((order as any).created_at || '')).getTime(); if (!Number.isFinite(created)) return null; const days = Math.floor((Date.now() - created) / 86400000); return <span className="order-age whitespace-nowrap text-[11px] font-black text-slate-300">{days <= 0 ? 'اليوم' : `منذ ${days} يوم`}</span>; })()}
                            <div className={`whitespace-nowrap px-3 py-1.5 rounded-full text-[11.5px] font-black border-2 flex items-center gap-1.5 shadow-sm ${config.badge}`}>
                              <StatusIcon size={14} strokeWidth={3} />
                              {config.label}
                            </div>
                            {order.is_paid ? <><span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-black text-emerald-100">● محصل</span>{getOrderSettlementValue(order) && <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-black text-emerald-100" title="تاريخ التحصيل الفعلي">تصفّى {formatOrderDayShort(getOrderSettlementValue(order))}</span>}</> : order.status === 'completed' ? <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/35 bg-orange-500/10 px-2.5 py-1.5 text-[11px] font-black text-orange-100">● يحتاج تحصيل</span> : null}
                            <button
                              type="button"
                              onClick={(event) => { event.stopPropagation(); setExpandedOrderIds((current) => { const next = new Set(current); next.has(order.id) ? next.delete(order.id) : next.add(order.id); return next; }); }}
                              className="order-details-toggle inline-flex items-center gap-1.5 rounded-lg border border-slate-500/70 bg-slate-800 px-2.5 py-1.5 text-[11px] font-black text-slate-100 transition hover:bg-slate-700"
                              aria-expanded={isOrderExpanded}
                            >
                              {isOrderExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              {isOrderExpanded ? 'إخفاء' : 'تفاصيل'}
                            </button>
                          </div>
	                          
	                          {(order.status === 'completed' || order.status === 'returned') && canEditDelete() && (
	                            <button 
	                              onClick={(e) => { e.stopPropagation(); setSelectedOrderForReturn(order); setShowReturnModal(true); }} 
	                              className="bg-rose-600 hover:bg-rose-500 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-black flex items-center gap-1.5 shadow-md transition-all active:scale-90"
	                            >
	                              <RotateCcw size={10} /> إرجاع ⚠️
	                            </button>
	                          )}
	                        </div>
	                      </div>

                              {(() => {
                                // الشكوى هي أهم حاجة في الكارت: تظهر كاملة في صندوق كهرماني بدل المربعات المقطوعة.
                                const complaint = String(order.problem_description || '').replace(/\s+/g, ' ').trim();
                                if (!complaint) return null;
                                return <div className="order-complaint mb-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-[11.5px] font-black leading-relaxed text-amber-200">{complaint}</div>;
                              })()}
                              <div className="order-card-meta mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11px] font-bold text-slate-400">
                                <span>#{order.order_number}</span>
                                <span>·</span>
                                <span>المصدر: {String((order as any).source || 'غير معروف')}</span>
                                <span>·</span>
                                <span>سجل بواسطة: {getOrderSourceLabel(order)}</span>
                                <span>·</span>
                                <span className={noTechnician ? 'font-black text-amber-400' : ''}>الفني: {noTechnician ? 'لم يتم التعيين' : order.technician}</span>
                                <span>·</span>
                                <span>{formatOrderDateTime(orderCreatedValue)}</span>
                              </div>
<OrderFollowUpSummary
                                followUp={followUp}
                                nextAction={followUpLabel}
                                due={followUpDue}
                                expanded={isOrderExpanded}
                              />
<div className={isOrderExpanded ? 'space-y-3' : 'hidden'}>
                            <div className="mb-3 relative z-10 flex items-center justify-between gap-2 bg-slate-950/30 px-3 py-1.5 rounded-xl border border-white/5">
                              <div className="flex items-center gap-1.5 overflow-hidden">
                                <History size={10} className="text-blue-400 shrink-0" />
	                                <span className="text-[10px] font-black text-slate-300 truncate">
	                                  {order.status === 'returned' ? '⚠️ مرتجع: ' + (order.technician_note?.split('⚠️')[1]?.split('\n')[0] || 'بانتظار الفحص') : 
	                                   order.status === 'completed' ? '✅ تم الاعتماد والإغلاق' :
	                                   order.technician_note?.includes('OLD') ? '📸 تم رفع صور المعاينة' :
	                                   order.technician ? `👨‍🔧 الفني: ${order.technician}` : '⏳ بانتظار تعيين فني فوري'}
	                                </span>
                              </div>
		                              {/* Quick Action Button for Assignment */}
		                              {noTechnician && order.status === 'pending' && (
		                                <button 
		                                  onClick={(e) => { 
		                                    e.stopPropagation(); 
		                                    setEditingOrder(order); 
		                                    setFormData(order); 
		                                    setFormStep(3); // الانتقال مباشرة لخطوة التكليف
		                                    setShowOrderModal(true); 
		                                  }}
		                                  className="bg-orange-600 hover:bg-orange-500 text-white px-2 py-1 rounded-lg text-[9px] font-black flex items-center gap-1 shadow-lg shadow-orange-900/20 transition-all active:scale-90"
		                                >
		                                  <UserPlus size={10} /> تعيين فني
		                                </button>
		                              )}
	                              
	                              {/* Priority Pulse Indicator */}
	                              {(!order.technician_note || new Date().getTime() - new Date(order.updated_at || order.created_at).getTime() > 4 * 60 * 60 * 1000) && order.status !== 'completed' && !noTechnician && (
	                                <div className="flex items-center gap-1 shrink-0">
	                                  <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping"></div>
	                                  <span className="text-[7px] font-black text-orange-400 uppercase tracking-tighter">متابعة</span>
	                                </div>
	                              )}
                            </div>

                            {/* Alerts Section */}
		                      {transferPending && isAdmin && (
	                        <div className="mb-5 relative z-10 rounded-2xl border border-amber-300/70 bg-gradient-to-l from-amber-500/20 via-yellow-500/10 to-transparent p-4 shadow-lg shadow-amber-500/20 animate-in zoom-in-95 duration-300">
	                          <div className="flex items-center justify-between gap-3">
	                            <div className="flex min-w-0 items-center gap-3 text-amber-100">
	                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-200 border border-amber-400/30"><Wallet size={20} /></div>
	                              <div className="min-w-0">
	                                <p className="text-[12px] font-black">تحويل بانتظار تأكيد الاستلام</p>
	                                <p className="mt-0.5 truncate text-[10px] font-bold text-amber-200/80">نصيب الشركة: {Number(companyTransfer.amount ?? order.company_share ?? 0).toLocaleString('ar-EG')} ج.م</p>
	                              </div>
	                            </div>
	                            <button type="button" disabled={confirmingTransferId === order.id} onClick={() => confirmCompanyTransferReceipt(order)} className="shrink-0 rounded-xl bg-amber-400 px-4 py-2.5 text-[11px] font-black text-slate-950 shadow-lg shadow-amber-500/30 transition-all hover:bg-amber-300 active:scale-95 disabled:cursor-wait disabled:opacity-60">{confirmingTransferId === order.id ? 'جارٍ الاعتماد…' : 'تأكيد الاستلام'}</button>
	                          </div>
	                        </div>
	                      )}
	                      
	                      {pickup && pickup.status === 'active' && (
	                        <div className="mb-5 relative z-10 flex items-center justify-between gap-2 rounded-2xl border border-purple-400/40 bg-purple-500/10 px-4 py-3 text-purple-200 shadow-inner">
	                          <span className="flex items-center gap-2 text-[11px] font-black"><ClipboardList size={16} className="text-purple-400" /> {getPickupTypeLabel(pickup.type)}</span>
	                          <button type="button" onClick={() => window.open(`/pickup-receipt?id=${order.id}`, '_blank')} className="text-[10px] font-black text-purple-100 bg-purple-600/30 px-3 py-1.5 rounded-lg border border-purple-500/20 hover:bg-purple-600/50 transition-all">فتح الإيصال</button>
	                        </div>
	                      )}

	                      {/* Main Info Grid */}
	                      <div className="grid grid-cols-2 gap-2 mb-4 relative z-10">
	                        <div className="bg-slate-950/55 p-2.5 rounded-2xl border border-white/5 flex items-center gap-2.5 shadow-inner group/info hover:border-white/20 transition-colors">
	                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center border border-white/5 ${config.icon} shadow-md shadow-black/20`}><Cpu size={16} /></div>
	                          <div className="min-w-0">
	                            <p className="text-[8px] font-black text-slate-500 mb-0.5 uppercase tracking-tighter">الجهاز</p>
	                            <p className="text-[11px] font-black text-slate-200 truncate">{order.device_type}</p>
	                            <p className="text-[9px] font-bold text-slate-400 truncate">{order.brand}</p>
	                          </div>
	                        </div>
	                        <div className="bg-slate-950/60 p-2.5 rounded-2xl border border-white/5 flex items-center gap-2.5 shadow-inner group/info hover:border-emerald-500/30 transition-colors">
	                          <div className="w-8 h-8 rounded-xl flex items-center justify-center border border-white/5 bg-emerald-500/10 text-emerald-400 shadow-md shadow-black/20"><DollarSign size={16} /></div>
	                          <div className="min-w-0">
	                            <p className="text-[8px] font-black text-slate-500 mb-0.5 uppercase tracking-tighter">المبلغ</p>
	                            <p className="text-[12px] font-black text-orange-400 tracking-tight">{Number(order.total_amount).toLocaleString('ar-EG')} <span className="text-[8px]">ج.م</span></p>
	                          </div>
	                        </div>
	                      </div>

	                      {Number((order as any).deposit_amount) > 0 && (
                        <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-violet-300/70 bg-violet-500/15 px-3 py-2.5 text-violet-100">
                          <span className="flex items-center gap-2 text-[12px] font-black"><Wallet size={15} className="text-violet-300" /> عربون مدفوع</span>
                          <span className="text-[13px] font-black">{Number((order as any).deposit_amount).toLocaleString('ar-EG')} ج.م</span>
                        </div>
                      )}

                      {isOrderExpanded && (<div className="space-y-3">
                      {/* Photos Section */}
	                      {(getPhotoUrl(order.technician_note, 'OLD') || getPhotoUrl(order.technician_note, 'NEW')) && (
	                        <div className="grid grid-cols-2 gap-2 mb-4 relative z-10">
	                          {getPhotoUrl(order.technician_note, 'OLD') && (
		                            <div className="relative rounded-xl overflow-hidden border border-rose-500/20 h-16 shadow-sm group/photo">
		                              <img src={getPhotoUrl(order.technician_note, 'OLD') || undefined} className="w-full h-full object-cover" loading="lazy" decoding="async" />
		                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/photo:opacity-100 transition-opacity cursor-pointer" onClick={() => window.open(getPhotoUrl(order.technician_note, 'OLD') || '', '_blank')}><Camera size={14} className="text-white" /></div>
		                              <div className="absolute bottom-0 left-0 right-0 bg-rose-600/80 text-[7px] font-black text-white text-center py-0.5">قديم</div>
		                            </div>
		                          )}
		                          {getPhotoUrl(order.technician_note, 'NEW') && (
		                            <div className="relative rounded-xl overflow-hidden border border-emerald-500/20 h-16 shadow-sm group/photo">
		                              <img src={getPhotoUrl(order.technician_note, 'NEW') || undefined} className="w-full h-full object-cover" loading="lazy" decoding="async" />
	                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/photo:opacity-100 transition-opacity cursor-pointer" onClick={() => window.open(getPhotoUrl(order.technician_note, 'NEW') || '', '_blank')}><Camera size={14} className="text-white" /></div>
	                              <div className="absolute bottom-0 left-0 right-0 bg-emerald-600/80 text-[7px] font-black text-white text-center py-0.5">جديد</div>
	                            </div>
	                          )}
	                        </div>
	                      )}

	                      {/* Compact Meta Info */}
	                      <div className="space-y-2 mb-4 relative z-10 bg-slate-950/40 p-3 rounded-2xl border border-white/5 shadow-inner">
	                        <div className="flex items-start gap-2.5 text-[11px] text-slate-300">
	                          <div className="w-7 h-7 rounded-lg bg-slate-800/80 border border-slate-700/50 flex items-center justify-center text-slate-400 shrink-0 shadow-sm"><MapPin size={14} /></div>
	                          <div className="min-w-0 flex-1">
	                            <span className="line-clamp-1 font-bold leading-tight">{order.address || 'بدون عنوان'}</span>
	                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-tighter mt-0.5">الموقع</p>
	                          </div>
	                          {order.address && (
	                              <button
	                                onClick={(e) => {
	                                  e.stopPropagation();
	                                  const addr = order.address || '';
	                                  const query = addr.includes('http') ? addr : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr + (addr.includes('الساحل') || addr.includes('ك ') ? ' Egypt' : ' Alexandria Egypt'))}`;
	                                  window.open(query, '_blank');
	                                }}
	                                className="w-7 h-7 bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 rounded-lg flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all active:scale-90 shadow-sm"
	                                title="GPS"
	                              >
	                                <Navigation size={12} />
	                              </button>
	                          )}
	                        </div>
	                        
	                        <div className="flex items-center gap-2.5 text-[11px] text-slate-300">
	                          <div className="w-7 h-7 rounded-lg bg-slate-800/80 border border-slate-700/50 flex items-center justify-center text-slate-400 shrink-0 shadow-sm"><Users size={14} /></div>
	                          <div className="flex-1 min-w-0">
	                            <div className="flex items-center justify-between">
	                              <span className={`font-black truncate max-w-[120px] ${noTechnician ? 'text-orange-500 animate-pulse' : 'text-slate-200'}`}>{order.technician || 'لم يتم التعيين'}</span>
	                              {!noTechnician && canEditDelete() && (
	                                <button onClick={(e) => { e.stopPropagation(); pingTechnician(order.technician); }} className="w-6 h-6 bg-orange-600/20 text-orange-500 rounded-lg border border-orange-500/20 flex items-center justify-center hover:bg-orange-600 hover:text-white transition-all active:scale-90"><Bell size={10} className="animate-pulse" /></button>
	                              )}
	                            </div>
	                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-tighter mt-0.5">الفني</p>
	                          </div>
	                        </div>

	                        <div className="flex items-center gap-2.5 text-[11px] text-slate-300">
	                          <div className="w-7 h-7 rounded-lg bg-slate-800/80 border border-slate-700/50 flex items-center justify-center text-slate-400 shrink-0 shadow-sm"><Clock size={14} /></div>
	                          <div className="flex-1 min-w-0">
	                            <div className="flex items-center justify-between">
	                              <span className="font-bold text-slate-300 text-[10px]">{formatOrderDateTime(orderCreatedValue)}</span>
	                              <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[9px] font-black tracking-tighter shadow-sm ${elapsedToneClass}`}>منذ {formatElapsed(orderCreatedValue, clockNow)}</span>
	                            </div>
	                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-tighter mt-0.5">التوقيت</p>
	                          </div>
	                        </div>
	                      </div>

                      </div>)}
                              </div>

	                      {/* Modern Icon Actions Section */}
	                      {!isViewer && (
	                        <div className="space-y-3 relative z-10 pt-3 border-t border-white/5">
	                          {/* Primary Actions Row */}
	                          <div className="flex items-center justify-between gap-2">
	                            <div className="flex items-center gap-2">
	                              <span dir="ltr" className="order-phone text-[12px] font-black text-slate-200">{order.phone}</span>
	                              <a onClick={(e) => e.stopPropagation()} href={`tel:${order.phone}`} className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-black text-white shadow-md active:scale-95 transition-all" title="اتصال"><Phone size={14} /> اتصال</a>
	                              <button onClick={(e) => { e.stopPropagation(); sendWhatsApp(order.phone, `مرحباً أ/ ${order.customer_name}، معك مركز الصيانة بخصوص طلبك رقم ${order.order_number}`); }} className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-black text-white shadow-md active:scale-95 transition-all" title="واتساب"><Send size={14} /> واتساب</button>
                              {canEditDelete() && (
                                <div className="relative">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setTrackingShareOrderId((current) => current === order.id ? null : order.id);
                                    }}
                                    className="w-9 h-9 bg-indigo-600/90 hover:bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-md active:scale-90 transition-all border border-white/10"
                                    title="فتح خيارات رابط التتبع"
                                    aria-label="خيارات رابط التتبع"
                                  >
                                    <ExternalLink size={16} />
                                  </button>
                                  {trackingShareOrderId === order.id && (
                                    <div className="absolute left-0 top-11 z-50 w-44 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                                      <button onClick={() => window.open(getTrackingUrl(order), '_blank')} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-right text-xs font-black text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"><ExternalLink size={15} /> فتح التتبع</button>
                                      <button onClick={() => sendTrackingLinkToCustomer(order)} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-right text-xs font-black text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"><Send size={15} /> إرسال واتساب</button>
                                      <button onClick={() => { void copyTrackingLink(order); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-right text-xs font-black text-slate-700 hover:bg-purple-50 hover:text-purple-700"><Copy size={15} /> نسخ الرابط</button>
                                    </div>
                                  )}
                                </div>
                              )}
	                            </div>
	                            
	                            <div className="flex gap-2">
	                              {canEditDelete() && (
	                                <button 
	                                  onClick={(e) => { e.stopPropagation(); deleteOrder(order.id); }} 
	                                  className="w-9 h-9 bg-slate-800/80 text-rose-400 hover:bg-rose-600 hover:text-white rounded-xl flex items-center justify-center shadow-sm active:scale-90 transition-all border border-white/5" 
	                                  title="حذف الأوردر"
	                                >
	                                  <Trash2 size={16} />
	                                </button>
	                              )}
	                            </div>
	                          </div>

	                          {/* Secondary Actions Row (Status & Payment) */}
	                          {canEditDelete() && (
	                            <div className="flex gap-2 items-center" onClick={(e) => e.stopPropagation()}>
	                               <select value={order.status} onChange={e => updateOrderStatus(order.id, e.target.value)} className="h-9 text-[9px] font-black bg-slate-950/60 border border-slate-800 rounded-lg px-2 text-white flex-1 outline-none shadow-inner">
	                                 <option value="pending">الحالة...</option>
	                                 <option value="in-progress">🔧 تنفيذ</option>
                                 <option value="inspected">🔍 رسوم زيارة (قديم)</option>
	                                 <option value="completed">✅ مكتمل</option>
	                                 <option value="cancelled">❌ ملغي</option>
	                                 <option value="deferred">⏰ مؤجل</option>
	                               </select>
	                               
                               {transferPending ? (
                                 isAdmin ? (
                                   <button type="button" disabled={confirmingTransferId === order.id} onClick={() => confirmCompanyTransferReceipt(order)} className="h-9 px-3 rounded-lg bg-amber-400 text-[9px] font-black text-slate-950 shadow-md active:scale-90 transition-all flex items-center gap-1"><Wallet size={12} /> تأكيد</button>
                                 ) : (
                                   <div className="h-9 px-3 rounded-lg bg-slate-800 text-[9px] font-black text-amber-300 border border-amber-500/20 flex items-center gap-1" title="تأكيد التحصيل متاح لمدير النظام فقط"><Wallet size={12} /> بانتظار مدير النظام</div>
                                 )
                               ) : (
	                                 isAdmin ? (
	                                   <button onClick={() => togglePaidStatus(order.id, order.is_paid)} className={`h-9 px-3 rounded-lg text-[9px] font-black shadow-md active:scale-90 transition-all ${order.is_paid ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white animate-pulse'}`}>
	                                     {order.is_paid ? 'محصل ✅' : 'تحصيل؟ 💰'}
	                                   </button>
	                                 ) : (
	                                   <div className={`h-9 px-3 rounded-lg text-[9px] font-black flex items-center justify-center border ${order.is_paid ? 'bg-emerald-500/10 text-emerald-500/70 border-emerald-500/20' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
	                                     {order.is_paid ? 'تم ✅' : 'لم يتم'}
	                                   </div>
	                                 )
	                               )}
	                            </div>
	                          )}

	                                                    {collectionPending && <div className="mb-3 rounded-2xl border border-amber-300/30 bg-amber-500/10 p-3 relative z-10" onClick={(e) => e.stopPropagation()}>
                            <div className="mb-2 flex items-center justify-between gap-2"><span className="text-[10px] font-black text-amber-200">تصفية بانتظار اعتماد المدير</span><span className="text-[9px] font-black text-amber-300">لم يعتمد بعد</span></div>
                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                              <div className="rounded-lg bg-slate-950/40 p-2"><span className="block text-slate-500">مبلغ الفاتورة</span><strong className="text-white">{Number(order.total_amount || 0).toLocaleString('ar-EG')} ج.م</strong></div>
                              <div className="rounded-lg bg-slate-950/40 p-2"><span className="block text-slate-500">قطع الغيار</span><strong className="text-slate-200">{Number(order.parts_cost || 0).toLocaleString('ar-EG')} ج.م</strong></div>
                              <div className="rounded-lg bg-slate-950/40 p-2"><span className="block text-slate-500">المواصلات</span><strong className="text-slate-200">{Number(order.transport_cost || 0).toLocaleString('ar-EG')} ج.م</strong></div>
                              <div className="rounded-lg bg-slate-950/40 p-2"><span className="block text-slate-500">الصافي</span><strong className="text-cyan-300">{Number(order.net_amount || 0).toLocaleString('ar-EG')} ج.م</strong></div>
                              <div className="rounded-lg bg-slate-950/40 p-2"><span className="block text-slate-500">نصيب الفني</span><strong className="text-emerald-300">{Number(order.technician_share || 0).toLocaleString('ar-EG')} ج.م</strong></div>
                              <div className="rounded-lg bg-slate-950/40 p-2"><span className="block text-slate-500">نصيب الشركة</span><strong className="text-orange-300">{Number(order.company_share || 0).toLocaleString('ar-EG')} ج.م</strong></div>
                            </div>
                            {canEditDelete() && <button type="button" onClick={() => { setSelectedOrder(order); setSettleForm({ total_amount: order.total_amount || 0, parts_cost: order.parts_cost || 0, transport_cost: order.transport_cost || 0, net_amount: order.net_amount || 0, technician_share: order.technician_share || 0, company_share: order.company_share || 0 }); setShowSettleModal(true); }} className="mt-2 w-full rounded-xl bg-amber-500 px-3 py-2 text-[10px] font-black text-slate-950 hover:bg-amber-400">فتح التصفية واعتماد التحصيل</button>}
                          </div>}
{isOrderExpanded && (<div className="order-history-panel rounded-2xl border border-slate-200 bg-slate-50 p-3"><div className="mb-3 flex items-center justify-between"><span className="flex items-center gap-1.5 text-[10px] font-black text-slate-700"><History size={13} className="text-blue-600" /> سجل مراحل الأوردر</span><span className="text-[9px] font-bold text-slate-500">آخر تحديث: {formatOrderDateTime(order.completed_at || order.updated_at || order.created_at)}</span></div><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[ { label: 'تواصل', done: Boolean(order.created_at), time: order.created_at }, { label: 'موعد', done: Boolean(order.technician && order.technician !== '-'), time: order.created_at }, { label: 'تنفيذ', done: ['in-progress', 'in_progress', 'completed'].includes(String(order.status || '').toLowerCase()), time: order.completed_at || order.created_at }, { label: 'التحصيل والإغلاق', done: Boolean(order.is_paid), time: getOrderSettlementValue(order) } ].map((step) => <div key={step.label} className={`rounded-xl border px-2.5 py-2 ${step.done ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white'}`}><div className={`flex items-center gap-1.5 text-[9px] font-black ${step.done ? 'text-emerald-700' : 'text-slate-500'}`}><span className={`h-2 w-2 rounded-full ${step.done ? 'bg-emerald-500' : 'bg-slate-300'}`} />{step.label}</div><p className="mt-1 text-[8px] font-bold text-slate-500">{step.done && step.time ? formatOrderDateTime(step.time) : 'لم تكتمل بعد'}</p></div>)}</div></div>)}
	                      {/* Footer Buttons Row */}
	                      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>

                            {canEditDelete() && (
                              <button type="button" onClick={() => { stopUrgentAlert(); setEditingOrder(order); setFormData(order); setFormStep(1); setShowOrderModal(true); }} className="flex-1 h-9 bg-orange-600/20 hover:bg-orange-600 text-orange-300 hover:text-white rounded-lg text-[9px] font-black border border-orange-500/30 flex items-center justify-center gap-1.5 transition-all active:scale-95" title="تحويل الأوردر إلى فني آخر"><UserPlus size={14} /> تحويل لفني آخر</button>
                            )}
                            {canEditDelete() && isAutoClosedStaleOrder(order) && (
                              <button type="button" onClick={() => void reopenAutoClosedOrder(order)} className="flex-1 h-9 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white rounded-lg text-[9px] font-black border border-emerald-500/30 flex items-center justify-center gap-1.5 transition-all active:scale-95" title="إرجاع الأوردر لحالة قيد الانتظار وإزالة سبب الإغلاق الآلي"><RotateCcw size={14} /> إعادة فتح</button>
                            )}
	                            {order.status === 'completed' ? (
	                              <button onClick={() => window.open(invoiceHref(order), '_blank')} className="flex-1 h-9 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white rounded-lg text-[9px] font-black border border-blue-500/20 flex items-center justify-center gap-1.5 transition-all active:scale-95"><FileCheck size={14} /> فاتورة وتعديل</button>
	                            ) : (
	                              <button onClick={() => { void openManagerPickupReceipt(order); }} className="flex-1 h-9 bg-purple-600/20 hover:bg-purple-700 text-purple-400 hover:text-white rounded-lg text-[9px] font-black border border-purple-500/20 flex items-center justify-center gap-1.5 transition-all active:scale-95"><ClipboardList size={14} /> إيصال</button>
	                            )}
	                            
		                            {order.status === 'completed' && canEditDelete() && (
		                              <div className="flex gap-2">
		                                <button 
		                                  onClick={(e) => {
		                                    e.stopPropagation();
		                                    const invoiceUrl = `${window.location.origin}/invoice?token=${order.public_token}`;
		                                    const message = `شكراً لتعاملك مع مركز الصيانة أ/ ${order.customer_name} ✨\n\nتم إتمام صيانة جهازك (${order.device_type}) بنجاح.\n\n📄 رابط الفاتورة والضمان الرقمي الخاص بك:\n${invoiceUrl}\n\nشكرًا لثقتك في Maintenance Guide. 🌹`;
		                                    sendWhatsApp(order.phone, message);
		                                  }} 
		                                  className="w-9 h-9 bg-emerald-500/20 text-emerald-500 rounded-lg border border-emerald-500/20 flex items-center justify-center active:scale-90 transition-all" 
		                                  title="إرسال شكر وفاتورة واتساب"
		                                >
		                                  <MessageCircle size={16} />
		                                </button>
		                                <button onClick={() => sendFeedbackRequest(order)} className="w-9 h-9 bg-amber-500/20 text-amber-500 rounded-lg border border-amber-500/20 flex items-center justify-center active:scale-90 transition-all" title="طلب تقييم سريع"><Star size={16} /></button>
		                              </div>
		                            )}

	                            {order.status === 'in-progress' && canEditDelete() && (
	                              <button onClick={() => { setSelectedOrder(order); setSettleForm({ total_amount: order.total_amount || 0, parts_cost: order.parts_cost || 0, transport_cost: order.transport_cost || 0, net_amount: order.net_amount || 0, technician_share: order.technician_share || 0, company_share: order.company_share || 0 }); setShowSettleModal(true); }} className="flex-[2] h-9 bg-orange-600 text-white rounded-lg text-[10px] font-black shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all"><DollarSign size={14} /> تصفية</button>
	                            )}
	                          </div>
	                        </div>
	                      )}
	                      
	                      {delayed && (
	                        <div className="absolute top-4 left-4 bg-rose-600 text-white text-[9px] font-black px-3 py-1 rounded-full animate-bounce shadow-xl border border-white/20 z-20">متأخر <Ic e="⚠️" /></div>
	                      )}
	                    </div>
                  );
                })}
	              </div>
	            )}

              {filterStatus !== 'completed' && allFilteredOrders.length > visibleOrdersCount && !searchTerm && (
                <div className="flex justify-center py-8">
                  <button 
                    onClick={() => setVisibleOrdersCount(prev => prev + 15)}
                    className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-3 rounded-2xl font-black shadow-lg border border-slate-700 transition-all active:scale-95 flex items-center gap-2"
                  >
                    <ChevronDown size={18} /> عرض المزيد من الأوردرات ({allFilteredOrders.length - visibleOrdersCount} متبقي)
                  </button>
                </div>
              )}

              {filterStatus === 'completed' && allFilteredOrders.length > visibleCompletedCount && !searchTerm && (
                <div className="flex justify-center py-8">
                  <button 
                    onClick={() => setVisibleCompletedCount(prev => prev + 15)}
                    className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-3 rounded-2xl font-black shadow-lg border border-slate-700 transition-all active:scale-95 flex items-center gap-2"
                  >
                    <ChevronDown size={18} /> عرض المزيد من الأوردرات المكتملة ({allFilteredOrders.length - visibleCompletedCount} متبقي)
                  </button>
                </div>
              )}
	
	            {showDeleted && (
              <div className="space-y-4">
                {deletedOrders.length > 0 && canEditDelete() && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-950/20 p-4">
                    <div>
                      <h3 className="font-black text-white">سلة المحذوفات</h3>
                      <p className="text-[11px] text-rose-200/70 mt-1">الاستعادة ممكنة حالياً، أما الحذف النهائي فلا يمكن التراجع عنه.</p>
                    </div>
                    <button
                      type="button"
                      onClick={permanentlyDeleteAllOrders}
                      className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-black text-white shadow-lg shadow-rose-900/30 transition hover:bg-rose-700 active:scale-95"
                      title="حذف جميع الأوردرات المحذوفة نهائياً"
                    >
                      <Trash2 size={14} className="inline ml-1" /> مسح الكل ({deletedOrders.length}) — حذف نهائي
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {deletedOrders.length === 0 && <div className="col-span-full text-center py-8 text-slate-400">لا توجد أوردرات محذوفة</div>}
                {deletedOrders.filter(order => matchesAnyOrderQuery(order, deferredSearchTerm)).map(order => (
                  <div key={order.id} className="bg-slate-800/50 rounded-xl border border-slate-700 p-4 opacity-70">
                    <div className="flex justify-between items-start">
                      <div><h3 className="font-bold text-white">{order.customer_name}</h3><p className="text-xs text-slate-400">رقم: {order.order_number}</p><p className="text-xs text-red-400">🗑️ محذوف في {new Date(order.deleted_at).toLocaleDateString('ar-EG')}</p></div>
                      {canEditDelete() && (
                        <div className="flex items-center gap-2">
                          <button onClick={() => restoreOrder(order.id)} className="p-1 text-green-500 hover:text-green-400" title="استعادة"><RotateCcw size={16} /></button>
                          <button onClick={() => permanentlyDeleteOrder(order.id)} className="p-1 text-rose-500 hover:text-rose-400" title="حذف نهائي"><Trash2 size={16} /></button>
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-1 mt-2 text-sm">{!isViewer && <div className="text-slate-300">📞 {order.phone}{getAdditionalCustomerPhones(order.admin_notes).map((phone) => <span key={phone} className="block text-[11px] text-slate-400">📞 {phone}</span>)}</div>}<div className="text-slate-300">🔧 {order.device_type} - {order.brand}</div><div className="col-span-2 text-slate-300">📍 {order.address}</div><div className="col-span-2 text-slate-300">📝 {order.problem_description}</div><div className="text-slate-300">💰 {order.total_amount} ج.م</div><div className="text-slate-300">👨‍🔧 {order.technician || '-'}</div></div>
                  </div>
                ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'archived' && (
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
                      {Number((order as any).deposit_amount) > 0 && <span className="whitespace-nowrap rounded-lg border border-violet-400/60 bg-violet-500/25 px-2 py-1 text-[11px] font-black text-violet-100">عربون: {Number((order as any).deposit_amount).toLocaleString('ar-EG')} ج.م</span>}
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
        )}

        {activeTab === 'technicians' && userRole !== 'viewer' && (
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
        )}

        {activeTab === 'reports' && userRole !== 'viewer' && (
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
        )}

        {activeTab === 'repeatCustomers' && userRole !== 'viewer' && (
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
        )}

        {activeTab === 'invoicesReview' && userRole !== 'viewer' && (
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
        )}

        {activeTab === 'pnl' && userRole !== 'viewer' && (() => {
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
            const completedAll = [...orders, ...archivedOrders].filter((order) => order.status === 'completed' && !order.deleted_at && inRange(order.created_at));
            // فلتر الفني بيأثر على كل المؤشرات اللي جاية من الأوردرات؛ المصاريف والتوزيعات على مستوى البزنس كله.
            const completed = pnlTech ? completedAll.filter((order) => String(order.technician || '').trim() === pnlTech) : completedAll;
            const sumBy = (list: any[], key: string) => list.reduce((total, item) => total + (Number(item?.[key]) || 0), 0);
            const numOf = (value: any) => Number(value) || 0;
            const revenue = sumBy(completed, 'total_amount');
            const parts = sumBy(completed, 'parts_cost');
            const transport = sumBy(completed, 'transport_cost');
            const techShare = sumBy(completed, 'technician_share');
            const companyShare = sumBy(completed, 'company_share');
            const ledger = (pnlLedger || []).filter((entry) => inRange(entry.date));
            const cashIncome = ledger.filter((e) => e.type === 'income').reduce((t, e) => t + (Number(e.amount) || 0), 0);
            const distributions = ledger.filter((e) => e.type === 'profit_distribution').reduce((t, e) => t + (Number(e.amount) || 0), 0);

            const expenseMap = new Map<string, { category: string; total: number; count: number }>();
            ledger.filter((e) => e.type === 'expense').forEach((entry) => {
              const rawKey = expenseCategory(entry);
              // مدير العمليات مش بيشوف بند الإعلانات لوحده — بيتجمع مع «أخرى» والمجموع يفضل صح.
              const key = !isAdmin && rawKey === 'إعلانات' ? 'أخرى' : rawKey;
              const current = expenseMap.get(key) || { category: key, total: 0, count: 0 };
              current.total += Number(entry.amount) || 0;
              current.count += 1;
              expenseMap.set(key, current);
            });
            const expenseRows = Array.from(expenseMap.values()).sort((a, b) => b.total - a.total);
            const expenseTotal = expenseRows.reduce((t, row) => t + row.total, 0);

            const partnerMap = new Map<string, { name: string; total: number; count: number }>();
            ledger.filter((e) => e.type === 'profit_distribution').forEach((entry) => {
              const name = String(entry.description || '').replace(/.*توزيع أرباح:\s*/, '').replace(/\s*\(.*/, '').trim() || 'غير محدد';
              const current = partnerMap.get(name) || { name, total: 0, count: 0 };
              current.total += Number(entry.amount) || 0;
              current.count += 1;
              partnerMap.set(name, current);
            });
            const partnerRows = Array.from(partnerMap.values()).sort((a, b) => b.total - a.total);
            const visiblePartnerRows = pnlShowOldPartners || knownPartnerNames.size === 0
              ? partnerRows
              : partnerRows.filter((row) => knownPartnerNames.has(String(row.name || '').trim()));

            const incomeMap = new Map<string, { key: string; total: number; count: number }>();
            ledger.filter((e) => e.type === 'income').forEach((entry) => {
              const text = String(entry.description || '');
              const key = text.includes('عقد') ? 'أرباح عقود' : text.includes('أوردر') ? 'أرباح أوردرات' : 'دخل يدوي / أخرى';
              const current = incomeMap.get(key) || { key, total: 0, count: 0 };
              current.total += Number(entry.amount) || 0;
              current.count += 1;
              incomeMap.set(key, current);
            });
            const incomeRows = Array.from(incomeMap.values()).sort((a, b) => b.total - a.total);

            const sourceMap = new Map<string, { source: string; count: number; revenue: number; company: number }>();
            let assumedAdsCount = 0;
            let assumedRevenue = 0;
            let assumedCompany = 0;
            completed.forEach((order) => {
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
            const sourceRows = Array.from(sourceMap.values()).sort((a, b) => b.revenue - a.revenue);

            const netProfit = revenue - parts - transport - techShare - expenseTotal;
            const cashNet = cashIncome - distributions - expenseTotal;
            const avgOrder = completed.length ? revenue / completed.length : 0;
            const adsTotal = isAdmin ? (expenseRows.find((row) => row.category === 'إعلانات')?.total || 0) : 0;

            // عدد الأيام الفعلي في الفترة: أيام التقويم، ومحدود بأول حركة مسجلة وآخر يوم ليه بيانات.
            const dayMs = 86400000;
            const toMs = (value: string) => new Date(String(value || '').slice(0, 10) + 'T00:00:00').getTime();
            const activityMs = [
              ...completed.map((order) => toMs(order.created_at)),
              ...ledger.map((entry) => toMs(entry.date)),
            ].filter((value) => Number.isFinite(value) && value > 0);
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
            const scoped = [...orders, ...archivedOrders].filter((order) => order.status === 'completed' && !order.deleted_at && (!pnlTech || String(order.technician || '').trim() === pnlTech));
            const buckets = new Map<string, { month: string; label: string; revenue: number; expenses: number; parts: number; transport: number; tech: number; profit: number }>();
            const touch = (month: string) => {
              if (!buckets.has(month)) {
                const [year, monthNumber] = month.split('-').map(Number);
                const label = new Date(year, monthNumber - 1, 1).toLocaleDateString('ar-EG', { month: 'short', year: '2-digit' });
                buckets.set(month, { month, label, revenue: 0, expenses: 0, parts: 0, transport: 0, tech: 0, profit: 0 });
              }
              return buckets.get(month)!;
            };
            scoped.forEach((order) => {
              const month = String(order.created_at || '').slice(0, 7);
              if (!month) return;
              const row = touch(month);
              row.revenue += Number(order.total_amount) || 0;
              row.parts += Number(order.parts_cost) || 0;
              row.transport += Number(order.transport_cost) || 0;
              row.tech += Number(order.technician_share) || 0;
            });
            (pnlLedger || []).forEach((entry) => {
              if (entry.type !== 'expense') return;
              const month = String(entry.date || '').slice(0, 7);
              if (!month) return;
              touch(month).expenses += Number(entry.amount) || 0;
            });
            return Array.from(buckets.values())
              .sort((a, b) => a.month.localeCompare(b.month))
              .map((row) => ({ ...row, profit: row.revenue - row.parts - row.transport - row.tech - row.expenses }));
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
          const expensesShown = expenseRows.filter((row) => !pnlHiddenCats.includes(row.category)).reduce((t, row) => t + row.total, 0);
          const hasOldPartnerNames = partnerRows.some((row) => !knownPartnerNames.has(String(row.name || '').trim()));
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
              {PRESETS.map((preset) => {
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
            ...Array.from(new Set([...A.expenseRows.map((row) => row.category), ...B.expenseRows.map((row) => row.category)])).map((category) => ({
              label: 'مصروف: ' + category,
              a: A.expenseRows.find((row) => row.category === category)?.total || 0,
              b: B.expenseRows.find((row) => row.category === category)?.total || 0,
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
                  <button type="button" onClick={() => setPnlCompare((value) => !value)} className={'rounded-full border px-4 py-2 text-[11px] font-black transition ' + (pnlCompare ? 'border-orange-400 bg-orange-500/20 text-orange-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500')}>
                    {pnlCompare ? 'إلغاء المقارنة' : 'قارن فترتين'}
                  </button>
                </div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[11px] font-black text-slate-300">{pnlCompare ? 'الفترة أ' : 'الفترة'}</p>
                      <select value={pnlTech} onChange={(event) => setPnlTech(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-black text-slate-200">
                        <option value="">كل الفنيين</option>
                        {Array.from(new Set([...orders, ...archivedOrders].map((order) => String(order.technician || '').trim()).filter(Boolean))).sort().map((name) => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </select>
                      <button type="button" onClick={() => { const previous = shiftPeriod(from, to); setPnlFromB(previous.from); setPnlToB(previous.to); setPnlCompare(true); }} className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-black text-slate-300 hover:border-slate-500">قارن بالفترة السابقة</button>
                    </div>
                    {presetBar(from, to, (range) => { setPnlFrom(range.from); setPnlTo(range.to); })}
                    {pnlTech && <p className="text-[10px] font-bold text-amber-300">فلتر الفني شغال: المؤشرات الجاية من الأوردرات بس، والمصاريف والتوزيعات إجمالي البزنس.</p>}
                  </div>
                  <div className="flex flex-wrap items-end gap-2">
                    <label className="text-[11px] font-bold text-slate-400">من تاريخ
                      <input type="date" value={from} onChange={(e) => setPnlFrom(e.target.value)} className="mt-1 block rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white" />
                    </label>
                    <label className="text-[11px] font-bold text-slate-400">إلى تاريخ
                      <input type="date" value={to} onChange={(e) => setPnlTo(e.target.value)} className="mt-1 block rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white" />
                    </label>
                  </div>
                </div>
                {pnlCompare && (
                  <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-orange-400/20 bg-orange-500/5 p-3">
                    <div className="space-y-2">
                      <p className="text-[11px] font-black text-orange-200">الفترة ب</p>
                      {presetBar(fromB, toB, (range) => { setPnlFromB(range.from); setPnlToB(range.to); })}
                    </div>
                    <div className="flex flex-wrap items-end gap-2">
                      <label className="text-[11px] font-bold text-slate-400">من تاريخ
                        <input type="date" value={fromB} onChange={(e) => setPnlFromB(e.target.value)} className="mt-1 block rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white" />
                      </label>
                      <label className="text-[11px] font-bold text-slate-400">إلى تاريخ
                        <input type="date" value={toB} onChange={(e) => setPnlToB(e.target.value)} className="mt-1 block rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white" />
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
                        {compareRows.map((row) => {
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
                      {card('دخل الخزنة المسجل', cashIncome, 'text-emerald-300', (pnlLedger || []).filter((e) => { const day = String(e.date || '').slice(0, 10); return day >= from && day <= to && e.type === 'income'; }).length + ' قيد دخل')}
                      {card('متوسط قيمة الأوردر', completed.length ? revenue / completed.length : 0, 'text-white', 'إيراد الأوردرات ÷ عددها')}
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-slate-800">
                      <table className="w-full min-w-[520px] text-right text-xs">
                        <thead className="bg-slate-800/80 text-slate-300"><tr><th className="p-2.5">مصدر الدخل</th><th className="p-2.5">عدد القيود</th><th className="p-2.5">المبلغ</th><th className="p-2.5">من دخل الخزنة</th></tr></thead>
                        <tbody>
                          {incomeRows.length === 0 ? <tr><td colSpan={4} className="p-4 text-center text-slate-500">مفيش دخل مسجل في الفترة</td></tr> : incomeRows.map((row) => (
                            <tr key={row.key} className="border-t border-slate-800 text-slate-200"><td className="p-2.5 font-bold">{row.key}</td><td className="p-2.5">{row.count}</td><td className="p-2.5 text-emerald-300">{money(row.total)}</td><td className="p-2.5">{pct(row.total, cashIncome)}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                    {sectionTitle('٢) طلعت في إيه', 'قيود المصروفات في الخزنة مجمّعة بنوع المصروف — اضغط على البند تخفيه أو ترجّعه')}
                    <div className="flex flex-wrap gap-2">
                      {expenseRows.map((row) => {
                        const hidden = pnlHiddenCats.includes(row.category);
                        return (
                          <button key={row.category} type="button" onClick={() => setPnlHiddenCats((currentCats) => hidden ? currentCats.filter((item) => item !== row.category) : [...currentCats, row.category])} className={'rounded-full border px-3 py-1 text-[11px] font-black transition ' + (hidden ? 'border-slate-700 bg-slate-900 text-slate-500 line-through' : 'border-rose-400/40 bg-rose-500/10 text-rose-200')}>
                            {row.category}
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {card('المصاريف المعروضة', expensesShown, 'text-rose-300', expenseRows.filter((r) => !pnlHiddenCats.includes(r.category)).reduce((t, r) => t + r.count, 0) + ' قيد')}
                      {card('إجمالي كل المصاريف', expenseTotal, 'text-rose-300', expenseRows.reduce((t, r) => t + r.count, 0) + ' قيد')}
                      {pctCard('نسبة المصاريف من الإيرادات', revenue ? (expensesShown / revenue) * 100 : 0, 'text-amber-300', 'المصاريف ÷ إيراد الأوردرات')}
                      {pctCard('نسبة المصاريف من دخل الخزنة', cashIncome ? (expensesShown / cashIncome) * 100 : 0, 'text-amber-300', 'المصاريف ÷ دخل الخزنة')}
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-slate-800">
                      <table className="w-full min-w-[640px] text-right text-xs">
                        <thead className="bg-slate-800/80 text-slate-300"><tr><th className="p-2.5">البند</th><th className="p-2.5">المبلغ</th><th className="p-2.5">عدد القيود</th><th className="p-2.5">من المصاريف</th><th className="p-2.5">من الإيرادات</th><th className="p-2.5">المتوسط الشهري</th></tr></thead>
                        <tbody>
                          {expenseRows.length === 0 ? <tr><td colSpan={6} className="p-4 text-center text-slate-500">مفيش مصروفات مسجلة في الفترة</td></tr> : expenseRows.map((row) => (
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
                          {current.sourceRows.length === 0 ? <tr><td colSpan={6} className="p-4 text-center text-slate-500">{current.assumedAdsCount > 0 ? 'مفيش أوردرات مصدرها مسجل فعليًا في الفترة — الموجود تقديري في السطر تحت' : 'مفيش أوردرات مكتملة في الفترة'}</td></tr> : current.sourceRows.map((row) => (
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
                        const adsOrders = current.sourceRows.find((row) => row.source === 'جوجل ادس');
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
                        <button type="button" onClick={() => setPnlShowOldPartners((value) => !value)} className={'rounded-full border px-3 py-1 text-[11px] font-black transition ' + (pnlShowOldPartners ? 'border-slate-600 bg-slate-800 text-slate-200' : 'border-slate-700 bg-slate-900 text-slate-400')}>
                          {pnlShowOldPartners ? 'اخفي الأسماء القديمة' : 'اعرض الأسماء القديمة'}
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {visiblePartnerRows.length === 0 ? <p className="text-xs font-bold text-slate-500">مفيش توزيعات في الفترة</p> : visiblePartnerRows.map((row) => (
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
        })()}

        {activeTab === 'cash' && (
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
        )}

        {activeTab === 'contracts' && (userRole === 'admin' || userRole === 'manager') && <ContractsAdmin technicians={technicians} userRole={userRole} />}
        {activeTab === 'inquiries' && (userRole === 'admin' || userRole === 'manager') && <InquiriesTab />}
        {activeTab === 'ads' && userRole === 'admin' && <AdsComparisonTab userRole={userRole} />}
        {activeTab === 'partners' && userRole !== 'viewer' && (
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
        )}

        {activeTab === 'systemHealth' && userRole === 'admin' && (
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
        )}
        {activeTab === 'notifications' && (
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
        )}


        {/* تبويب الإحصائيات الذكية */}
        {activeTab === 'feedback' && canEditDelete() && (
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
        )}

        {activeTab === 'analytics' && (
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
        )}

        {activeTab === 'performance' && userRole !== 'viewer' && (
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
        )}
        {activeTab === 'permissions' && userRole === 'admin' && (
          <AdminPermissions
            users={users}
            canEdit={userRole === 'admin'}
            onEdit={(u) => { setEditingUserAccount(u); setUserForm(u || { name: '', username: '', password: '', role: 'viewer', is_active: true }); setShowUserModal(true); }}
            onDelete={deleteUserAccount}
            onToggle={toggleUserAccountStatus}
            onSync={syncTechniciansToUsers}
          />
        )}
        <div className="mt-8 flex flex-col items-center gap-2">
          <div className="text-[10px] text-slate-500 opacity-20 mt-4">
            Maintenance Guide © 2026 - All Rights Reserved
          </div>
          <div className="text-[10px] text-orange-500/30 mt-1 font-mono">
            System Time: {new Date().toLocaleTimeString('ar-EG', { timeZone: 'Africa/Cairo' })}
          </div>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-black tracking-wide text-emerald-300 shadow-[0_0_14px_rgba(52,211,153,0.12)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.9)]" />
            إصدار النظام: v4.3.8
          </div>
        </div>
        <ScrollButtons />
      </div>

      {showManualPushModal && isAdmin && (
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
      )}

      {showReturnModal && selectedOrderForReturn && (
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
      )}

      {showOrderModal && canEditDelete() && (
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
      )}

      {showTechModal && canEditDelete() && (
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
      )}

      {showPartnerModal && canEditDelete() && (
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
      )}

      {showCashModal && canEditDelete() && (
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
      )}
      {showSettleModal && selectedOrder && canEditDelete() && (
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
      )}

      {showUserModal && userRole === 'admin' && (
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
      )}
    </div>
  );
}

const MG_NAV_SHORT: Record<string, string> = { orders: 'الأوردرات', archived: 'الأرشيف', technicians: 'الفنيين', reports: 'التقارير', repeatCustomers: 'المتكررون', invoicesReview: 'الفواتير', cash: 'الخزنة', partners: 'الشركاء', notifications: 'الإشعارات', systemHealth: 'الصحة', feedback: 'التقييمات', permissions: 'الصلاحيات', analytics: 'إحصائيات', performance: 'الأداء', contracts: 'العقود', inquiries: 'الاستفسارات', ads: 'الإعلانات' };
// ٩ تبويبات للوحة الإدارة. كل تبويب بيجمع الأقسام المرتبطة ببعض في الشغل اليومي،
// والترتيب من الشغل اليومي (أوردرات → خزنة → إشعارات) للإدارة والتقارير في الآخر.
const MG_NAV_GROUPS: { id: string; label: string; icon: any; sections: string[] }[] = [
  { id: 'orders', label: 'الأوردرات', icon: <ClipboardList size={16} />, sections: ['orders', 'archived', 'invoicesReview'] },
  { id: 'cash', label: 'الخزنة', icon: <Wallet size={16} />, sections: ['cash'] },
  { id: 'notifications', label: 'الإشعارات', icon: <Bell size={16} />, sections: ['notifications'] },
  { id: 'technicians', label: 'الفنيين', icon: <Users size={16} />, sections: ['technicians', 'performance'] },
  { id: 'reports', label: 'التقارير', icon: <FileCheck size={16} />, sections: ['reports', 'pnl', 'partners', 'analytics'] },
  { id: 'customers', label: 'العملاء', icon: <Star size={16} />, sections: ['repeatCustomers', 'feedback'] },
  { id: 'contracts', label: 'العقود', icon: <ClipboardList size={16} />, sections: ['contracts'] },
  { id: 'marketing', label: 'التسويق', icon: <Megaphone size={16} />, sections: ['inquiries', 'ads'] },
  { id: 'settings', label: 'الإعدادات', icon: <ShieldCheck size={16} />, sections: ['permissions', 'systemHealth'] },
];
const MG_SECTION_LABELS: Record<string, string> = { orders: 'الأوردرات', archived: 'الأرشيف', invoicesReview: 'الفواتير', cash: 'الخزنة', notifications: 'الإشعارات', technicians: 'الفنيين', performance: 'أداء الفنيين', reports: 'التقارير', pnl: 'الأرباح والخسائر', partners: 'الشركاء', analytics: 'الإحصائيات', repeatCustomers: 'المتكررون', feedback: 'التقييمات', contracts: 'العقود', inquiries: 'الاستفسارات', ads: 'إعلانات جوجل', permissions: 'الصلاحيات', systemHealth: 'صحة النظام' };

type Stats = { total: number; pending: number; active: number; collection: number };
type Props = {
  cards: { unassigned: { total: number; collection: number; oldest?: any }; technicians: { tech: { id: string | number; name: string }; stats: Stats }[] };
  selected: string;
  onSelect: (name: string) => void;
  expanded: boolean;
  onToggle: () => void;
};

function TechnicianDistributionBar({ cards, selected, onSelect, expanded, onToggle }: Props) {
  const visible = cards.technicians.filter(({ stats }) => stats.total > 0);
  return (
    <section className="tech-distribution" aria-label="توزيع أوردرات الفنيين">
      <style>{`
        #manager-dashboard.tech-distribution-dashboard { overflow-x: clip; }
        .manager-sticky-workspace { position: sticky; top: 0; z-index: 40; background: #fff; box-shadow: 0 5px 18px #0f172a12; }
        .tech-distribution { direction: rtl; border-top: 1px solid #e2e8f0; background: #fff; color: #0f172a; padding: 9px 12px; }
        .tech-distribution button { font: inherit; cursor: pointer; box-shadow: none !important; transform: none !important; }
        .tech-distribution button:focus-visible { outline: 3px solid #f97316; outline-offset: 2px; }
        .tech-distribution-heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 7px; }
        .tech-distribution-title { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 900; }
        .tech-distribution-note { font-size: 10px; color: #64748b; font-weight: 600; }
        .tech-distribution-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .tech-distribution-toggle, .tech-distribution-reset { display: inline-flex; align-items: center; justify-content: center; gap: 4px; min-height: 32px; border: 1px solid #e2e8f0; border-radius: 9px; padding: 4px 8px; background: #f8fafc; color: #334155; font-size: 10px !important; font-weight: 800 !important; }
        .tech-distribution-track { display: flex; gap: 7px; overflow-x: auto; padding: 2px 1px 5px; scrollbar-width: thin; scrollbar-color: #cbd5e1 transparent; }
        .tech-distribution-chip { display: inline-flex; align-items: center; justify-content: space-between; gap: 9px; flex: 0 0 auto; min-height: 38px; max-width: 210px; padding: 5px 10px; border: 1px solid #e2e8f0; border-radius: 11px; background: #f8fafc; color: #334155; font-size: 11px !important; font-weight: 800 !important; }
        .tech-distribution-chip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .tech-distribution-chip b { display: inline-flex; align-items: center; justify-content: center; min-width: 24px; height: 24px; padding: 0 5px; border-radius: 7px; background: #e2e8f0; color: #0f172a; font-size: 12px; }
        .tech-distribution-chip[data-selected=true] { border-color: #ea580c; background: #fff7ed; color: #9a3412; box-shadow: inset 0 0 0 1px #ea580c !important; }
        .tech-distribution-chip[data-unassigned=true] { border-color: #fcd34d; background: #fffbeb; color: #92400e; }
        .tech-distribution-chip[data-unassigned=true] b { background: #fef3c7; color: #92400e; }
        .tech-distribution-details { max-height: min(34dvh, 270px); overflow-y: auto; overscroll-behavior: contain; margin-top: 8px; border-top: 1px solid #e2e8f0; padding-top: 8px; }
        .tech-distribution-details-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 7px; }
        .tech-distribution-row { display: flex; flex-direction: column; gap: 6px; padding: 10px; border: 1px solid #e2e8f0; border-radius: 10px; background: #f8fafc; color: #334155; text-align: right; font-size: 11px !important; }
        .tech-distribution-row-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-weight: 900; }
        .tech-distribution-statuses { display: flex; flex-wrap: wrap; gap: 8px; font-size: 10px; color: #64748b; }
        .tech-distribution-empty { padding: 7px; color: #64748b; font-size: 11px; }
        .staff-night-theme .manager-sticky-workspace, .staff-night-theme .tech-distribution { background: #0f172a; color: #f1f5f9; border-color: #334155; }
        .staff-night-theme .tech-distribution-chip, .staff-night-theme .tech-distribution-row, .staff-night-theme .tech-distribution-toggle, .staff-night-theme .tech-distribution-reset { background: #1e293b; border-color: #475569; color: #e2e8f0; }
        .staff-night-theme .tech-distribution-chip[data-selected=true] { border-color: #fb923c; color: #fdba74; }
        .staff-night-theme .tech-distribution-chip[data-unassigned=true] { background: #422006; color: #fde68a; border-color: #a16207; }
        .staff-night-theme .tech-distribution-note, .staff-night-theme .tech-distribution-statuses { color: #94a3b8; }
        @media (max-width: 639px) {
          .manager-sticky-workspace [role=tablist] { padding: 6px 10px; gap: 6px; }
          .manager-sticky-workspace [role=tab] { width: 42px; height: 42px; border-radius: 12px; }
          .manager-sticky-workspace [role=tab] > span:first-child { width: 34px; height: 34px; }
          .manager-sticky-workspace [role=tab] svg { width: 20px; height: 20px; }
          .tech-distribution { padding: 7px 10px 4px; }
          .tech-distribution-title { font-size: 11px; }
          .tech-distribution-note { font-size: 9px; }
        }
      `}</style>
      <div className="tech-distribution-heading">
        <div>
          <h3 className="tech-distribution-title"><Users size={15} color="#ea580c" /> توزيع الفنيين</h3>
          <p className="tech-distribution-note">حسب الفلاتر الحالية · اسحب واضغط للتصفية</p>
        </div>
        <div className="tech-distribution-actions">
          {selected && <button type="button" className="tech-distribution-reset" onClick={() => onSelect('')} aria-label="إلغاء فلتر الفني"><X size={13} /> الكل</button>}
          <button type="button" className="tech-distribution-toggle" onClick={onToggle} aria-expanded={expanded} aria-controls="technician-distribution-details">{expanded ? 'اختصار' : 'التفاصيل'}{expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}</button>
        </div>
      </div>
      <div className="tech-distribution-track" role="group" aria-label="تصفية الأوردرات حسب الفني">
        <button type="button" className="tech-distribution-chip" data-unassigned="true" data-selected={selected === '__NONE__'} aria-pressed={selected === '__NONE__'} onClick={() => onSelect(selected === '__NONE__' ? '' : '__NONE__')}><AlertCircle size={14} /><span>بدون فني</span>{cards.unassigned.oldest && <em style={{ fontStyle: 'normal', fontSize: 10, fontWeight: 700, opacity: 0.85 }}>منذ {String(formatElapsed(cards.unassigned.oldest, Date.now())).split(' و')[0]}</em>}<b>{cards.unassigned.total}</b></button>
        {visible.map(({ tech, stats }) => <button type="button" className="tech-distribution-chip" key={tech.id} data-selected={selected === tech.name} aria-pressed={selected === tech.name} title={tech.name} onClick={() => onSelect(selected === tech.name ? '' : tech.name)}><span>{tech.name}</span><b>{stats.total}</b></button>)}
        {visible.length === 0 && cards.unassigned.total === 0 && <p className="tech-distribution-empty">لا توجد أوردرات حسب الفلاتر الحالية</p>}
      </div>
      {expanded && <div className="tech-distribution-details" id="technician-distribution-details"><div className="tech-distribution-details-grid">
        <button type="button" className="tech-distribution-row" onClick={() => onSelect('__NONE__')}><span className="tech-distribution-row-top"><span>بدون فني</span><span>{cards.unassigned.total} أوردر</span></span><span className="tech-distribution-statuses">يحتاج تعيين{cards.unassigned.collection > 0 ? ` · تحصيل ${cards.unassigned.collection}` : ''}</span></button>
        {visible.map(({ tech, stats }) => <button type="button" key={tech.id} className="tech-distribution-row" onClick={() => onSelect(tech.name)}><span className="tech-distribution-row-top"><span>{tech.name}</span><span>{stats.total} أوردر</span></span><span className="tech-distribution-statuses"><span>تنفيذ {stats.active}</span><span>انتظار {stats.pending}</span>{stats.collection > 0 && <span>تحصيل {stats.collection}</span>}</span></button>)}
      </div></div>}
    </section>
  );
}

function OrderFollowUpSummary({ followUp, nextAction, due, expanded }: {
  followUp: FollowUpData;
  nextAction: string;
  due: boolean;
  expanded: boolean;
}) {
  return (
    <dl className="order-followup-summary" aria-label="ملخص متابعة الأوردر" data-expanded={expanded}>
      <div className="order-followup-action"><dt>التالي:</dt><dd title={nextAction}>{nextAction}</dd></div>
      <div className="order-followup-meta">
        <div><dt>المسؤول:</dt><dd>{followUp.owner || 'غير محدد'}</dd></div>
        <div data-due={due}><dt>المتابعة:</dt><dd>{followUp.followUpDate || 'غير محددة'}</dd></div>
      </div>
      {followUp.blocker && <div className="order-followup-blocker"><dt>سبب التعطيل:</dt><dd title={followUp.blocker}>{followUp.blocker}</dd></div>}
    </dl>
  );
}
