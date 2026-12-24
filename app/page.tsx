"use client";
import React, { useState, useRef, useEffect } from 'react';
import sfPoints from '@/data/sf-points.json';
import { LoginQrTool } from './login-qr';

let openPhotoPreview = (_src: string, _title: string) => {};

const ORDER_DRAFT_KEY = 'nurseforge-order-draft';
const SHIP_METHODS = ['post', 'sf_station', 'sf_locker', 'sf_store', 'sf_direct'];
const FREE_SF_MIN = 350;
const SPARE_POST = 5;
const IG_DM_WEB = 'https://ig.me/m/nurseforgehk';

function openIgDm(event: React.MouseEvent<HTMLAnchorElement>) {
  const ua = navigator.userAgent || '';
  const iPad = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  if (/Android/i.test(ua)) {
    event.preventDefault();
    window.location.href = `intent://ig.me/m/nurseforgehk#Intent;package=com.instagram.android;scheme=https;S.browser_fallback_url=${encodeURIComponent(IG_DM_WEB)};end`;
    return;
  }
  if (/iPhone|iPad|iPod/i.test(ua) || iPad) {
    event.preventDefault();
    window.location.assign(IG_DM_WEB);
  }
}

type SfPoint = { kind: 'station' | 'locker' | 'store'; region: string; area: string; code: string; name: string; address: string };
const SF_POINTS = sfPoints as SfPoint[];
const SF_REGIONS = ['香港島', '九龍', '新界', '離島'];

function kindOfMethod(method: string): '' | SfPoint['kind'] {
  if (method === 'sf_station') return 'station';
  if (method === 'sf_locker') return 'locker';
  if (method === 'sf_store') return 'store';
  return '';
}

function formatSfPoint(point: SfPoint) {
  const namedInAddress = point.address.includes(point.name) || (point.name === '順豐智能櫃' && /自助櫃|智能櫃/.test(point.address));
  return [point.code, namedInAddress ? '' : point.name, point.address].filter(Boolean).join(' ');
}

function pointFromTypedCode(value: string, kind: string, allowPrefix: boolean) {
  const match = value.trim().match(/^((?:H852|852)[A-Z0-9]{1,12})\s*$/i);
  if (!match || !kind) return null;
  const code = match[1].toUpperCase();
  const pool = SF_POINTS.filter((point) => point.kind === kind);
  const point = pool.find((item) => item.code === code);
  if (!point) return null;
  if (!allowPrefix && pool.some((item) => item.code !== code && item.code.startsWith(code))) return null;
  return point;
}

function SfPointPicker({ kind, onPick }: { kind: 'station' | 'locker' | 'store'; onPick: (point: SfPoint) => void }) {
  const [region, setRegion] = useState<string | null>(null);
  const [area, setArea] = useState<string | null>(null);
  const points = SF_POINTS.filter((point) => point.kind === kind);
  const regions = SF_REGIONS.filter((name) => points.some((point) => point.region === name));
  const areas = region
    ? [...new Set(points.filter((point) => point.region === region).map((point) => point.area))].sort((a, b) => a.localeCompare(b, 'zh-HK'))
    : [];
  const places = region && area ? points.filter((point) => point.region === region && point.area === area) : [];
  const regionStyle = (active: boolean): React.CSSProperties => ({
    border: '2px solid #1D4ED8',
    background: active ? '#1D4ED8' : '#DBEAFE',
    color: active ? '#fff' : '#1E3A8A',
    borderRadius: '999px',
    padding: '8px 14px',
    fontWeight: 900,
    fontSize: '14px',
    cursor: 'pointer'
  });
  const areaStyle = (active: boolean): React.CSSProperties => ({
    border: active ? '2px solid #3F4A2E' : '2px solid #3F4A2E',
    background: active ? '#3F4A2E' : '#fff',
    color: active ? '#fff' : '#111',
    borderRadius: '999px',
    padding: '8px 12px',
    fontWeight: 900,
    fontSize: '14px',
    cursor: 'pointer'
  });
  const hint = kind === 'station'
    ? '請對一對係咪你要嘅站，同埋呢個順豐站仲係咪運作緊。資料來自順豐 2026 年網點表，可能已經搬咗或者停咗。'
    : kind === 'locker'
    ? '請對一對係咪你要嘅櫃，同埋個櫃仲係咪運作緊。有啲櫃只供住戶使用。資料來自順豐自助櫃清單，可能已經搬咗或者停咗。'
    : '請對一對係咪你要嘅合作點，同埋間舖仲係咪幫順豐收件。7-Eleven 已經停止合作，呢度係 OK 便利店同其他合作店，而且有體積限制。';

  return (
    <div style={{ marginBottom: '8px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
        {regions.map((name) => (
          <button key={name} type="button" className="ship-choice" aria-pressed={region === name} onClick={() => { setRegion(name); setArea(null); }} style={regionStyle(region === name)}>{name}</button>
        ))}
      </div>
      {region && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
          {areas.map((name) => (
            <button key={name} type="button" className="ship-choice" aria-pressed={area === name} onClick={() => setArea(name)} style={areaStyle(area === name)}>{name}</button>
          ))}
        </div>
      )}
      {region && area && (
        <div style={{ maxHeight: '280px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' }}>
          {places.map((point) => (
            <button
              key={point.code}
              type="button"
              className="ship-choice"
              onClick={() => onPick(point)}
              style={{ textAlign: 'left', background: '#fff', border: '1.5px solid #77815C', borderRadius: '10px', padding: '8px 10px', cursor: 'pointer' }}
            >
              <div style={{ fontWeight: 900, fontSize: '13px', color: '#111' }}>
                <span style={{ color: '#3f4a2e' }}>{point.code}</span>
                {point.name ? ` · ${point.name}` : ''}
              </div>
              <div style={{ fontSize: '12px', color: '#444', lineHeight: 1.4 }}>{point.address}</div>
            </button>
          ))}
        </div>
      )}
      <p style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: 700, color: '#9a3412', lineHeight: 1.45 }}>{hint}</p>
    </div>
  );
}

const TAPE_COLORS = [
  { key: 'tapeWhite', label: '白色', swatch: '#ffffff' },
  { key: 'tapeGrey', label: '灰色', swatch: '#9ca3af' },
  { key: 'tapeBlack', label: '黑色', swatch: '#111111' },
  { key: 'tapeRed', label: '深紅', swatch: '#dc2626' },
  { key: 'tapeYellow', label: '暖黃', swatch: '#f59e0b' },
  { key: 'tapeOrange', label: '橙色', swatch: '#f97316' },
  { key: 'tapePurple', label: '紫色', swatch: '#a855f7' },
  { key: 'tapeGreen', label: '綠色', swatch: '#22c55e' },
  { key: 'tapePink', label: '櫻花粉', swatch: '#f472b6' },
  { key: 'tapeDesertYellow', label: '沙漠黃', swatch: '#eab308' },
  { key: 'tapeOceanBlue', label: '海洋藍', swatch: '#38bdf8' },
  { key: 'tapeIceBlue', label: '冰藍', swatch: '#7dd3fc' },
  { key: 'tapeAppleGreen', label: '青苹果绿', swatch: '#84cc16' },
  { key: 'tapeMarble', label: '大理石', swatch: '#d6d3d1' },
];

function coverSum(map: Record<string, number> | null | undefined) {
  if (!map) return 0;
  return Object.values(map).reduce((sum, qty) => sum + qty, 0);
}

function sameCoverMap(a: Record<string, number>, b: Record<string, number>) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    if ((a[key] || 0) !== (b[key] || 0)) return false;
  }
  return true;
}

function defaultCoverColors(sourceItems: any, addonQty: number) {
  const next: Record<string, number> = {};
  if (addonQty <= 0) return next;
  let left = addonQty;
  const tapes = TAPE_COLORS.filter((color) => Math.floor(Number(sourceItems?.[color.key]) || 0) > 0);
  for (const tape of tapes) {
    if (left <= 0) break;
    const take = Math.min(Math.floor(Number(sourceItems[tape.key]) || 0), left);
    if (take > 0) next[tape.key] = take;
    left -= take;
  }
  if (left > 0 && tapes.length) next[tapes[0].key] = (next[tapes[0].key] || 0) + left;
  return next;
}

function normalizeCoverColors(raw: any, addonQty: number) {
  const next: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || addonQty <= 0) return next;
  let left = addonQty;
  for (const color of TAPE_COLORS) {
    const n = Math.floor(Number(raw[color.key]));
    if (!Number.isFinite(n) || n <= 0) continue;
    const take = Math.min(n, left);
    if (take > 0) next[color.key] = take;
    left -= take;
    if (left <= 0) return next;
  }
  return next;
}

function readCoverColors(saved: any, sourceItems: any) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return null;
  const flat = Object.values(saved).every((value) => value == null || typeof value !== 'object');
  if (!flat) return null;
  const addonQty = Math.max(0, Math.floor(Number(sourceItems?.coverAddon) || 0));
  if (addonQty <= 0) return null;
  const next = normalizeCoverColors(saved, addonQty);
  return sameCoverMap(next, defaultCoverColors(sourceItems, addonQty)) ? null : next;
}

function coverColorText(map: Record<string, number>, addonQty: number, withMissing: boolean) {
  const parts: string[] = [];
  let assigned = 0;
  for (const color of TAPE_COLORS) {
    const qty = map[color.key] || 0;
    if (qty > 0) {
      parts.push(`${color.label} x${qty}`);
      assigned += qty;
    }
  }
  const missing = addonQty - assigned;
  if (withMissing && missing > 0) parts.push(`顏色未揀 x${missing}`);
  return parts.join('、');
}

function addonCoverDetail(sourceItems: any, coverColors: Record<string, number> | null) {
  const addonQty = Math.max(0, Math.floor(Number(sourceItems?.coverAddon) || 0));
  if (addonQty <= 0) return '';
  const defaults = defaultCoverColors(sourceItems, addonQty);
  const colors = coverColors == null ? defaults : normalizeCoverColors(coverColors, addonQty);
  const assigned = coverSum(colors);
  const text = coverColorText(colors, addonQty, true);
  if (!text) return '顏色未揀';
  if ((coverColors == null || sameCoverMap(colors, defaults)) && assigned === addonQty) {
    return `跟座身：${coverColorText(colors, addonQty, false)}`;
  }
  return text;
}

function newOrderId() {
  return Math.floor(Math.random() * 900000000000 + 100000000000).toString();
}

function hkToday() {
  return new Date().toLocaleString('en-GB', {
    timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit'
  }).split(',')[0].split('/').reverse().join('-');
}

function readOrderDraft() {
  try {
    const raw = localStorage.getItem(ORDER_DRAFT_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  }
}

function copyPlainText(text: string) {
  const area = document.createElement('textarea');
  area.value = text;
  area.readOnly = false;
  area.style.position = 'fixed';
  area.style.left = '0';
  area.style.top = '0';
  area.style.width = '2em';
  area.style.height = '2em';
  area.style.padding = '0';
  area.style.border = 'none';
  area.style.outline = 'none';
  area.style.boxShadow = 'none';
  area.style.background = 'transparent';
  area.style.fontSize = '16px';
  document.body.appendChild(area);
  const selection = document.getSelection();
  const range = document.createRange();
  range.selectNodeContents(area);
  selection?.removeAllRanges();
  selection?.addRange(range);
  area.focus();
  area.select();
  area.setSelectionRange(0, area.value.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  selection?.removeAllRanges();
  document.body.removeChild(area);
  return ok;
}

const PRODUCT_CODES = [
  { group: '膠紙座', name: '白色膠紙座', code: '白色', price: 58 },
  { group: '膠紙座', name: '灰色膠紙座', code: '灰色', price: 58 },
  { group: '膠紙座', name: '大理石膠紙座', code: '大理石', price: 78 },
  { group: '膠紙座', name: '黑色膠紙座', code: '黑色', price: 78 },
  { group: '膠紙座', name: '深紅膠紙座', code: '深紅', price: 78 },
  { group: '膠紙座', name: '暖黃膠紙座', code: '暖黃', price: 78 },
  { group: '膠紙座', name: '橙色膠紙座', code: '橙色', price: 78 },
  { group: '膠紙座', name: '紫色膠紙座', code: '紫色', price: 78 },
  { group: '膠紙座', name: '綠色膠紙座', code: '綠色', price: 78 },
  { group: '膠紙座', name: '櫻花粉膠紙座', code: '櫻花粉', price: 78 },
  { group: '膠紙座', name: '沙漠黃膠紙座', code: '沙漠黃', price: 78 },
  { group: '膠紙座', name: '海洋藍膠紙座', code: '海洋藍', price: 78 },
  { group: '膠紙座', name: '冰藍膠紙座', code: '冰藍', price: 78 },
  { group: '膠紙座', name: '青苹果绿膠紙座', code: '青苹果绿', price: 78 },
  { group: '防塵蓋', name: '隨座加購防塵蓋', code: 'C', price: 10 },
  { group: '防塵蓋', name: '補買防塵蓋', code: 'C補', price: 15 },
  { group: '補買配件', name: '旋轉中軸', code: 'rotate', price: 10 },
  { group: '補買配件', name: '六角形', code: 'hexa', price: 5 },
  { group: '補買配件', name: '圓形防塵蓋', code: 'cir', price: 10 },
  { group: '防塵蓋', name: 'Chiikawa防塵蓋', code: 'Chi', price: 30 },
  { group: '防塵蓋', name: 'Usagi防塵蓋', code: 'US', price: 30 },
  { group: '防塵蓋', name: 'Hachiware防塵蓋', code: 'HA', price: 30 },
  { group: '防塵蓋', name: 'Miffy防塵蓋 (有耳朵版本)', code: 'Me', price: 30 },
  { group: '防塵蓋', name: '近鏡Miffy防塵蓋', code: 'Mc', price: 30 },
  { group: 'Clicker', name: '叫人鐘 (正常版本)', code: 'CB正常', price: 78 },
  { group: 'Clicker', name: '叫人鐘 (舉中指版本)', code: 'CB中指', price: 78 },
  { group: 'Clicker', name: '叫人鐘收聲先 (正常版本)', code: 'CBCM正常', price: 145 },
  { group: 'Clicker', name: '叫人鐘收聲先 (舉中指版本)', code: 'CBCM中指', price: 145 },
  { group: 'Clicker', name: '粉紅白吉床', code: 'PW', price: 78 },
  { group: 'Clicker', name: '藍白吉床', code: 'BW', price: 78 },
  { group: 'Clicker', name: '收聲先', code: 'CM', price: 78 },
  { group: '鎖匙扣', name: '「emo人員」鎖匙扣 (RN)', code: 'EMORN', price: 38 },
  { group: '鎖匙扣', name: '「emo人員」鎖匙扣 (APN)', code: 'EMOAPN', price: 38 },
  { group: '鎖匙扣', name: '不想上班鎖匙扣', code: 'SL', price: 28 },
  { group: '鎖匙扣', name: '如意吉場鎖匙扣', code: 'KC', price: 28 },
  { group: '鎖匙扣', name: '大碼尿壺鎖匙扣', code: 'Urine', price: 78 },
  { group: '夠鐘返工資訊站', name: '「夠鐘返工資訊站」電子屏幕（原價）', code: 'esp', price: 330 },
  { group: '夠鐘返工資訊站', name: '「夠鐘返工資訊站」電子屏幕（醫護九折）', code: 'esp九', price: 297 },
  { group: '夠鐘返工資訊站', name: '「夠鐘返工資訊站」電子屏幕（醫護八折）', code: 'esp八', price: 264 },
];

function shiftDeal(healthcare: boolean) {
  const price = healthcare ? 297 : 330;
  const tier = healthcare ? '醫護九折' : '原價';
  const code = healthcare ? 'esp九' : 'esp';
  return { price, tier, code };
}

function productCodeText() {
  return ['貨品\t代碼\t價錢', ...PRODUCT_CODES.map((item) => `${item.name}\t${item.code}\t$${item.price}`)].join('\n');
}

export default function App() {
  const [agreed, setAgreed] = useState(false);
  const [orderId, setOrderId] = useState(''); 
  const [today, setToday] = useState('');
  const copiedOrderRef = useRef('');
  const pendingAddJump = useRef('');
  const [randomQuote, setRandomQuote] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [showFireworks, setShowFireworks] = useState(false);
  const [showColorPreview, setShowColorPreview] = useState(false);
  const [showIvCalc, setShowIvCalc] = useState(false);
  const [showLoginQr, setShowLoginQr] = useState(false);
  const [showCodes, setShowCodes] = useState(false);
  const [showStoreStock, setShowStoreStock] = useState(false);
  const [codeUnlocked, setCodeUnlocked] = useState(false);
  const [codePassword, setCodePassword] = useState('');
  const [codePasswordWrong, setCodePasswordWrong] = useState(false);
  const [codeCopyState, setCodeCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [photoPreview, setPhotoPreview] = useState<{ src: string; title: string } | null>(null);
  const [draftReady, setDraftReady] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [copyFallback, setCopyFallback] = useState('');
  const [allowFireworks, setAllowFireworks] = useState(false);
  const [shiftHealthcare, setShiftHealthcare] = useState(false);
  const [shiftDetailsOpen, setShiftDetailsOpen] = useState(false);
  openPhotoPreview = (src, title) => setPhotoPreview({ src, title });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const copyFallbackRef = useRef<HTMLTextAreaElement | null>(null);

  const quotes = [
    "祝你準時收工！🕒", "見字飲水呀同事！💧", "記得去廁所，人工包埋㗎！🚽", 
    "祝你生意淡薄，越淡越好！🛌", "祝你日日返工靚腳靚場！✨", 
    "收工未呢？收工去食返餐好嘅！🍱", "祝你如意吉場，場場清空！🍊", 
    "祝你所有病人都 nil active c/o！😴", "返 night 同病人齊齊 sleep well！💤",
    "今日辛苦晒，NurseForge 撐住你！💪"
  ];

  const initialItems = {
    keyringEmoRn: 0, keyringEmoApn: 0,
    tapeWhite: 0, tapeGrey: 0, tapeAppleGreen: 0, tapeMarble: 0,
    tapeBlack: 0, tapeRed: 0, tapeYellow: 0, tapeOrange: 0, tapePurple: 0, tapeGreen: 0,
    tapePink: 0, tapeDesertYellow: 0, tapeOceanBlue: 0, tapeIceBlue: 0, 
    coverChiikawa: 0, coverUsagi: 0, coverHachiware: 0, coverMiffyEar: 0, coverMiffy: 0, coverAddon: 0, coverSingle: 0,
    rotate: 0, hexa: 0, cir: 0,
    keyringNoWork: 0, keyringLucky: 0, keyringSuperBig: 0,
    clickerLuckyPink: 0, clickerLuckyBlue: 0, clickerShutUp: 0, 
    clickerCallbellNormal: 0, clickerCallbellFinger: 0, 
    clickerCallcarNormal: 0, clickerCallcarFinger: 0,
    shiftStation: 0
  };

  const [items, setItems] = useState(initialItems);
  const [coverColors, setCoverColors] = useState<Record<string, number> | null>(null);
  const [coverEditorOpen, setCoverEditorOpen] = useState(false);
  const [shipping, setShipping] = useState({ 
    name: '', phone: '', igName: '', address: '', method: 'sf_station', remarks: ''
  });

  // 💧 IV Drip Rate 計算器 State
  const [ivVolume, setIvVolume] = useState<number | string>(100);
  const [ivDropFactor, setIvDropFactor] = useState<number | string>(15);
  const [ivTime, setIvTime] = useState<number | string>(30);
  const [ivTimeUnit, setIvTimeUnit] = useState<'mins' | 'hrs'>('mins');
  const [dripTaps, setDripTaps] = useState<number[]>([]);
  const [tapPressed, setTapPressed] = useState(false);

  useEffect(() => {
    if (!showIvCalc && !showLoginQr && !showCodes && !showStoreStock) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (showStoreStock) setShowStoreStock(false);
      else if (showCodes) setShowCodes(false);
      else if (showLoginQr) setShowLoginQr(false);
      else setShowIvCalc(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showIvCalc, showLoginQr, showCodes, showStoreStock]);

  useEffect(() => {
    if (!showIvCalc) setDripTaps([]);
  }, [showIvCalc]);

  useEffect(() => {
    const kind = kindOfMethod(shipping.method);
    if (!kind) return;
    const point = pointFromTypedCode(shipping.address, kind, true);
    if (!point) return;
    const handle = setTimeout(() => {
      setShipping((prev) => {
        const nextKind = kindOfMethod(prev.method);
        const next = pointFromTypedCode(prev.address, nextKind, true);
        if (!next) return prev;
        return { ...prev, address: formatSfPoint(next) };
      });
    }, 500);
    return () => clearTimeout(handle);
  }, [shipping.address, shipping.method]);

  useEffect(() => {
    try {
      const saved = readOrderDraft();
      if (saved) {
        if (saved.items && typeof saved.items === 'object') {
          setItems(prev => {
            const next = { ...prev };
            for (const key of Object.keys(prev)) {
              const qty = Number(saved.items[key]);
              if (Number.isFinite(qty) && qty >= 0) (next as any)[key] = Math.floor(qty);
            }
            const legacyEmo = Number(saved.items.keyringEmo);
            if (Number.isFinite(legacyEmo) && legacyEmo > 0 && next.keyringEmoRn === 0 && next.keyringEmoApn === 0) {
              next.keyringEmoRn = Math.floor(legacyEmo);
            }
            const legacySingle = Number(saved.items.coverSingle);
            if (Number.isFinite(legacySingle) && legacySingle > 0 && next.cir === 0) {
              next.cir = Math.floor(legacySingle);
            }
            next.coverSingle = 0;
            return next;
          });
        }
        if (saved.shipping && typeof saved.shipping === 'object') {
          setShipping(prev => ({
            ...prev,
            name: typeof saved.shipping.name === 'string' ? saved.shipping.name : prev.name,
            phone: typeof saved.shipping.phone === 'string' ? saved.shipping.phone : prev.phone,
            igName: typeof saved.shipping.igName === 'string' ? saved.shipping.igName : prev.igName,
            address: typeof saved.shipping.address === 'string' ? saved.shipping.address : prev.address,
            remarks: typeof saved.shipping.remarks === 'string' ? saved.shipping.remarks : prev.remarks,
            method: SHIP_METHODS.includes(saved.shipping.method) ? saved.shipping.method : prev.method,
          }));
        }
        setCoverColors(readCoverColors(saved.coverColors, saved.items));
        if (typeof saved.shiftHealthcare === 'boolean') setShiftHealthcare(saved.shiftHealthcare);
        if (typeof saved.promoCode === 'string') setPromoCode(saved.promoCode.slice(0, 40));
        if (typeof saved.agreed === 'boolean') setAgreed(saved.agreed);
        setOrderId(typeof saved.orderId === 'string' && saved.orderId ? saved.orderId : newOrderId());
        setToday(typeof saved.today === 'string' && saved.today ? saved.today : hkToday());
      } else {
        setOrderId(newOrderId());
        setToday(hkToday());
      }
    } finally {
      setRandomQuote(quotes[Math.floor(Math.random() * quotes.length)]);
      setDraftReady(true);
    }
  }, []);

  useEffect(() => {
    if (!draftReady) return;
    try {
      localStorage.setItem(ORDER_DRAFT_KEY, JSON.stringify({ items, shipping, promoCode, agreed, orderId, today, coverColors, shiftHealthcare }));
    } catch {
      // 手機儲存已滿或被封鎖時，呢一頁仍然可以落單。
    }
  }, [draftReady, items, shipping, promoCode, agreed, orderId, today, coverColors, shiftHealthcare]);

  useEffect(() => {
    if (!draftReady) return;
    if (items.coverAddon <= 0) setCoverEditorOpen(false);
    setCoverColors((prev) => {
      if (items.coverAddon <= 0) return prev == null ? prev : null;
      if (prev == null) return prev;
      const next = normalizeCoverColors(prev, items.coverAddon);
      if (sameCoverMap(next, defaultCoverColors(items, items.coverAddon))) return null;
      return sameCoverMap(next, prev) ? prev : next;
    });
  }, [items, draftReady]);

  useEffect(() => {
    const el = copyFallbackRef.current;
    if (!copyFallback || !el) return;
    el.focus();
    el.select();
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [copyFallback]);

  useEffect(() => {
    if (!showColorPreview || !pendingAddJump.current) return;
    const id = pendingAddJump.current;
    pendingAddJump.current = '';
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [showColorPreview]);

  const hasClicker = items.clickerLuckyPink > 0 || items.clickerLuckyBlue > 0 || items.clickerShutUp > 0 || items.clickerCallbellNormal > 0 || items.clickerCallbellFinger > 0 || items.clickerCallcarNormal > 0 || items.clickerCallcarFinger > 0;
  const spareQty = items.rotate + items.hexa + items.cir;
  const otherQty = Object.entries(items).reduce((sum, [key, qty]) => (
    key === 'rotate' || key === 'hexa' || key === 'cir' || key === 'coverSingle' ? sum : sum + qty
  ), 0);
  const spareOnly = spareQty > 0 && otherQty === 0;
  const sparePost = spareQty > 0 && shipping.method === 'post' && !hasClicker ? SPARE_POST : 0;
  const spareOnlySeen = useRef(false);

  useEffect(() => {
    if (hasClicker && shipping.method === 'post') {
      setShipping(s => ({ ...s, method: 'sf_station' }));
    }
  }, [hasClicker]);

  useEffect(() => {
    if (!draftReady) return;
    if (!spareOnlySeen.current) {
      spareOnlySeen.current = true;
      return;
    }
    if (spareOnly && !hasClicker) {
      setShipping((prev) => (prev.method === 'post' ? prev : { ...prev, method: 'post' }));
    }
  }, [spareOnly, draftReady, hasClicker]);

  // 優惠碼驗證邏輯
  const isPromoApplied = promoCode.trim().toUpperCase() === "MEMENFHK";

  // 🎇 煙花效果 (觸發 1 秒)
  useEffect(() => {
    if (allowFireworks && isPromoApplied) {
      setShowFireworks(true);
      const timer = setTimeout(() => {
        setShowFireworks(false);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setShowFireworks(false);
    }
  }, [isPromoApplied, allowFireworks]);

  // 🎆 Canvas 煙花繪製邏輯
  useEffect(() => {
    if (!showFireworks || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles: Array<{
      x: number; y: number; vx: number; vy: number;
      color: string; alpha: number; size: number;
    }> = [];

    const colors = ['#FF0055', '#FFDD00', '#00FFCC', '#FF00FF', '#00FF66', '#FFAA00'];

    for (let fireworkCount = 0; fireworkCount < 5; fireworkCount++) {
      const cx = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
      const cy = Math.random() * canvas.height * 0.5 + canvas.height * 0.1;
      for (let i = 0; i < 50; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          size: Math.random() * 4 + 2
        });
      }
    }

    let animationFrameId: number;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;
        p.alpha -= 0.02;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.alpha <= 0) {
          particles.splice(index, 1);
        }
      });

      if (particles.length > 0) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [showFireworks]);

  // ======= ⚙️ 智能防塵蓋提示邏輯 =======
  const tapeColorQuantities = [
    items.tapeWhite, items.tapeGrey, items.tapeAppleGreen, items.tapeMarble, items.tapeBlack, items.tapeRed, 
    items.tapeYellow, items.tapeOrange, items.tapePurple, items.tapeGreen, 
    items.tapePink, items.tapeDesertYellow, items.tapeOceanBlue, items.tapeIceBlue
  ];
  
  const totalTapeCount = tapeColorQuantities.reduce((acc, curr) => acc + curr, 0);

  const hasRealProducts = Object.values(items).some((qty) => qty > 0);
  const shift = shiftDeal(shiftHealthcare);

  const rawTotal = [
    { qty: items.keyringEmoRn + items.keyringEmoApn, p: 38 },
    { qty: items.tapeWhite, p: 58 }, { qty: items.tapeGrey, p: 58 },
    { qty: items.tapeAppleGreen + items.tapeMarble + items.tapeBlack + items.tapeRed + items.tapeYellow + items.tapeOrange + items.tapePurple + items.tapeGreen + items.tapePink + items.tapeDesertYellow + items.tapeOceanBlue + items.tapeIceBlue, p: 78 },
    { qty: items.coverChiikawa + items.coverUsagi + items.coverHachiware + items.coverMiffyEar + items.coverMiffy, p: 30 }, 
    { qty: items.coverAddon, p: 10 },
    { qty: items.rotate, p: 10 }, { qty: items.hexa, p: 5 }, { qty: items.cir, p: 10 },
    { qty: items.clickerCallbellNormal + items.clickerCallbellFinger, p: 78 }, 
    { qty: items.clickerCallcarNormal + items.clickerCallcarFinger, p: 145 },
    { qty: items.clickerLuckyPink, p: 78 }, { qty: items.clickerLuckyBlue, p: 78 },
    { qty: items.clickerShutUp, p: 78 },
    { qty: items.keyringNoWork, p: 28 }, { qty: items.keyringLucky, p: 28 }, { qty: items.keyringSuperBig, p: 78 },
    { qty: items.shiftStation, p: shift.price }
  ].reduce((acc, curr) => acc + (curr.qty * curr.p), 0);

  const goodsTotal = isPromoApplied ? Math.round(rawTotal * 0.9) : rawTotal;
  const total = goodsTotal + sparePost;
  const isFreeSF = goodsTotal >= FREE_SF_MIN;

  const customColors = [
    { k: 'Marble', n: '🏛️ 大理石' },
    { k: 'Black', n: '🖤 黑色' }, { k: 'Red', n: '❤️ 深紅' }, 
    { k: 'Yellow', n: '💛 暖黃' }, { k: 'Orange', n: '🧡 橙色' }, 
    { k: 'Purple', n: '💜 紫色' }, { k: 'Green', n: '💚 綠色' }, 
    { k: 'Pink', n: '🌸 櫻花粉' }, { k: 'DesertYellow', n: '🏜️ 沙漠黃 (Usagi黃)' },
    { k: 'OceanBlue', n: '🌊 海洋藍' },
    { k: 'IceBlue', n: '❄️ 冰藍' },
    { k: 'AppleGreen', n: '🍏 青蘋果綠' }
  ];

  const activeProducts: any[] = [
    { name: '「emo人員」鎖匙扣 (RN)', code: 'EMORN', qty: items.keyringEmoRn, price: 38, anchor: 'add-emo' },
    { name: '「emo人員」鎖匙扣 (APN)', code: 'EMOAPN', qty: items.keyringEmoApn, price: 38, anchor: 'add-emo' },
    { name: '白色膠紙座', code: '白色', qty: items.tapeWhite, price: 58, anchor: 'add-tapeWhite' },
    { name: '灰色膠紙座', code: '灰色', qty: items.tapeGrey, price: 58, anchor: 'add-tapeGrey' },
    ...customColors.map(c => ({ name: c.n + '膠紙座', code: c.n.replace(/^[^\u4e00-\u9fff]+/, '').split(' (')[0], qty: (items as any)[`tape${c.k}`], price: 78, anchor: `add-tape${c.k}`, expandColors: true })),
    { name: '隨座加購防塵蓋', code: 'C', qty: items.coverAddon, price: 10, anchor: 'add-coverAddon' },
    { name: '旋轉中軸', code: 'rotate', qty: items.rotate, price: 10, anchor: 'add-rotate' },
    { name: '六角形', code: 'hexa', qty: items.hexa, price: 5, anchor: 'add-hexa' },
    { name: '圓形防塵蓋', code: 'cir', qty: items.cir, price: 10, anchor: 'add-cir' },
    { name: 'Chiikawa防塵蓋', code: 'Chi', qty: items.coverChiikawa, price: 30, anchor: 'add-coverChiikawa' },
    { name: 'Usagi防塵蓋', code: 'US', qty: items.coverUsagi, price: 30, anchor: 'add-coverUsagi' },
    { name: 'Hachiware防塵蓋', code: 'HA', qty: items.coverHachiware, price: 30, anchor: 'add-coverHachiware' },
    { name: 'Miffy防塵蓋 (有耳朵版本)', code: 'Me', qty: items.coverMiffyEar, price: 30, anchor: 'add-coverMiffyEar' },
    { name: '近鏡Miffy防塵蓋', code: 'Mc', qty: items.coverMiffy, price: 30, anchor: 'add-coverMiffy' },
    { name: '叫人鐘 (正常版本)', code: 'CB正常', qty: items.clickerCallbellNormal, price: 78, anchor: 'add-callbell' },
    { name: '叫人鐘 (舉中指版本)', code: 'CB中指', qty: items.clickerCallbellFinger, price: 78, anchor: 'add-callbell' },
    { name: '叫人鐘收聲先 (正常版本)', code: 'CBCM正常', qty: items.clickerCallcarNormal, price: 145, anchor: 'add-callcar' },
    { name: '叫人鐘收聲先 (舉中指版本)', code: 'CBCM中指', qty: items.clickerCallcarFinger, price: 145, anchor: 'add-callcar' },
    { name: '粉紅白吉床', code: 'PW', qty: items.clickerLuckyPink, price: 78, anchor: 'add-pbed' },
    { name: '藍白吉床', code: 'BW', qty: items.clickerLuckyBlue, price: 78, anchor: 'add-bbed' },
    { name: '收聲先', code: 'CM', qty: items.clickerShutUp, price: 78, anchor: 'add-cm' },
    { name: '不想上班鎖匙扣', code: 'SL', qty: items.keyringNoWork, price: 28, anchor: 'add-sick' },
    { name: '如意吉場鎖匙扣', code: 'KC', qty: items.keyringLucky, price: 28, anchor: 'add-kc' },
    { name: '大碼尿壺鎖匙扣', code: 'Urine', qty: items.keyringSuperBig, price: 78, anchor: 'add-superbig' },
    { name: `「夠鐘返工資訊站」電子屏幕（${shift.tier}）`, code: shift.code, qty: items.shiftStation, price: shift.price, anchor: 'add-shift' },
    { name: '本地平郵郵費', code: '', qty: sparePost > 0 ? 1 : 0, price: SPARE_POST }
  ].filter(p => p && p.qty > 0);

  const methodMap: any = { 
    post: spareQty > 0 ? "本地平郵 (郵費 $5)" : "本地平郵 (包郵)",
    sf_station: isFreeSF ? "順豐站 (免運)" : "順豐站 (到付)", 
    sf_locker: isFreeSF ? "智能櫃 (免運)" : "智能櫃 (到付)",
    sf_store: "順豐合作點 (到付)",
    sf_direct: "順豐送上門 (到付)" 
  };
  const addressPlaceholder: any = {
    post: '✉️ 請填平郵收件地址：屋苑、座數、樓層、室',
    sf_station: '🏪 請填順豐站點碼（如 852XXX）同站名，方便直接對賬',
    sf_locker: '📦 請填智能櫃點碼同櫃位置（如 H852XXX）',
    sf_store: '🏬 請填合作點點碼同店舖地址',
    sf_direct: '🏠 請填送貨上門地址：屋苑、座數、樓層、室'
  };
  const sfKind = kindOfMethod(shipping.method);
  const changeAddress = (value: string) => {
    const point = pointFromTypedCode(value, sfKind, false);
    setShipping({ ...shipping, address: point ? formatSfPoint(point) : value });
  };
  const blurAddress = () => {
    const point = pointFromTypedCode(shipping.address, sfKind, true);
    if (!point) return;
    setShipping((prev) => ({ ...prev, address: formatSfPoint(point) }));
  };

  // ======= 💧 IV Drip Rate 計算邏輯 =======
  const numVol = typeof ivVolume === 'number' ? ivVolume : parseFloat(ivVolume) || 0;
  const numDrop = typeof ivDropFactor === 'number' ? ivDropFactor : parseFloat(ivDropFactor) || 0;
  const numTime = typeof ivTime === 'number' ? ivTime : parseFloat(ivTime) || 0;

  const totalMins = ivTimeUnit === 'hrs' ? numTime * 60 : numTime;
  const rawGttPerMin = totalMins > 0 ? (numVol * numDrop) / totalMins : 0;
  const targetDrops5 = rawGttPerMin / 12;
  const targetDrops10 = rawGttPerMin / 6;

  const recordDripTap = () => {
    const now = performance.now();
    setDripTaps((prev) => {
      if (prev.length === 0) return [now];
      const gap = now - prev[prev.length - 1];
      if (gap < 120) return prev;
      const intervals = prev.slice(1).map((stamp, index) => stamp - prev[index]);
      const recent = intervals.slice(-5);
      const average = recent.length ? recent.reduce((sum, gapMs) => sum + gapMs, 0) / recent.length : 0;
      const paused = average > 0 ? gap > Math.max(average * 3, 2500) : gap > 20000;
      if (paused) return [now];
      return [...prev, now].slice(-8);
    });
  };
  const dripIntervals = dripTaps.slice(1).map((stamp, index) => stamp - dripTaps[index]).slice(-6);
  const measuredGtt = dripIntervals.length
    ? 60000 / (dripIntervals.reduce((sum, gapMs) => sum + gapMs, 0) / dripIntervals.length)
    : 0;
  const projectedMins = measuredGtt > 0 && numVol > 0 && numDrop > 0 ? (numVol * numDrop) / measuredGtt : 0;
  const measuredDrops5 = measuredGtt / 12;
  const measuredDrops10 = measuredGtt / 6;
  const hasMeasuredPace = dripIntervals.length > 0;
  const formatDrops = (count: number) => {
    if (!(count > 0)) return '0';
    if (count < 2) {
      const tenths = Math.round(count * 10) / 10;
      if (tenths <= 0) return '不足 1';
      return Number.isInteger(tenths) ? String(tenths) : tenths.toFixed(1);
    }
    return String(Math.round(count));
  };
  const formatMins = (mins: number) => {
    const total = Math.max(0, Math.round(mins));
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    if (hours <= 0) return `${minutes} 分鐘`;
    if (minutes === 0) return `${hours} 小時`;
    return `${hours} 小時 ${minutes} 分`;
  };
  const paceDiff = projectedMins - totalMins;
  const paceClose = totalMins > 0 && Math.abs(paceDiff) <= Math.max(2, totalMins * 0.1);
  const paceColor = paceClose ? '#166534' : '#DC2626';
  const paceOn = hasMeasuredPace && paceClose;
  const ivTheme = paceOn
    ? { overlay: 'rgba(21, 128, 61, 0.72)', sheet: '#BBF7D0', border: '#15803D', ink: '#14532D', number: '#14532D', card: '#86EFAC', cardBorder: '#15803D', button: '#15803D', muted: '#166534', pressed: '#4ADE80' }
    : { overlay: 'rgba(17,17,17,0.62)', sheet: '#FFF8F0', border: '#DD6B20', ink: '#9C4221', number: '#C05621', card: '#FFEDD5', cardBorder: '#F97316', button: '#DD6B20', muted: '#7B341E', pressed: '#FBD38D' };
  const paceText = totalMins <= 0 || projectedMins <= 0
    ? ''
    : paceClose
      ? '差唔多岩'
      : `${paceDiff > 0 ? '慢咗' : '快咗'}約 ${formatMins(Math.abs(paceDiff))}`;

  const update = (f: string, d: number) => setItems(p => ({ ...p, [f]: Math.max(0, (p as any)[f] + d) }));
  const changeCoverQty = (colorKey: string, delta: number) => {
    setCoverColors((prev) => {
      const addonQty = Math.max(0, Math.floor(Number(items.coverAddon) || 0));
      if (addonQty <= 0) return null;
      const current = { ...(prev == null ? defaultCoverColors(items, addonQty) : normalizeCoverColors(prev, addonQty)) };
      const assigned = coverSum(current);
      if (delta > 0) {
        if (assigned < addonQty) {
          current[colorKey] = (current[colorKey] || 0) + 1;
        } else {
          const donor = [...TAPE_COLORS]
            .filter((color) => color.key !== colorKey && (current[color.key] || 0) > 0)
            .sort((a, b) => (current[b.key] - current[a.key]) || TAPE_COLORS.indexOf(b) - TAPE_COLORS.indexOf(a))[0];
          if (!donor) return prev;
          current[donor.key] -= 1;
          if (current[donor.key] <= 0) delete current[donor.key];
          current[colorKey] = (current[colorKey] || 0) + 1;
        }
      } else if ((current[colorKey] || 0) > 0) {
        current[colorKey] -= 1;
        if (current[colorKey] <= 0) delete current[colorKey];
      } else {
        return prev;
      }
      return sameCoverMap(current, defaultCoverColors(items, addonQty)) ? null : current;
    });
  };
  const resetCoverColors = () => setCoverColors(null);
  const clearAll = () => {
    if (confirm("確定要清除所有已選商品？收貨資料會保留。")) {
      setItems(initialItems);
      setCoverColors(null);
      setCoverEditorOpen(false);
    }
  };
  const clearShipping = () => {
    if (confirm("確定要清空配送及個人資料？已選商品會保留。")) {
      setShipping({ name: '', phone: '', igName: '', address: '', method: 'sf_station', remarks: '' });
    }
  };

  const coverRemark = (() => {
    const detail = addonCoverDetail(items, coverColors);
    if (!detail) return '';
    return detail.startsWith('跟座身：') ? `防塵蓋${detail}` : `防塵蓋：${detail}`;
  })();
  const remarkOutput = [shipping.remarks.trim(), coverRemark].filter(Boolean).join('\n');

  const selectedProductText = activeProducts.map((p) => {
    const qty = p.shipQty ?? p.qty;
    return `${p.name} x${qty}${p.detail ? `（${p.detail}）` : ''}`;
  }).join('、');
  const compactCodes = activeProducts.filter((p) => p.code).map((p) => {
    const code = String(p.code).endsWith('色') ? String(p.code).slice(0, -1) : p.code;
    return `${code}${p.shipQty ?? p.qty}`;
  }).join('');
  const orderTextFor = (date: string) => [
    `單號ID：${orderId || ''}${isPromoApplied ? ' (MK)' : ''}`,
    `下單日期：${date}`,
    `已選貨品：${selectedProductText}`,
    `貨品代碼：${compactCodes ? `(${compactCodes})` : ''}`,
    `Instagram AC：${shipping.igName.trim().replace(/^@+/, '')}`,
    `收件人：${shipping.name.trim()}`,
    `電話號碼：${shipping.phone.trim()}`,
    `地址：${shipping.address.trim().replace(/[\r\n]+/g, ' ')}`,
    `配送方式：${methodMap[shipping.method] || ''}`,
    `總價格：${total}${isPromoApplied ? ' 已使用優惠' : ''}`,
    `Remark：${remarkOutput.replace(/[\r\n]+/g, '；')}`
  ].join('\n');
  const orderText = orderTextFor(today || '');

  const copyOrder = () => {
    const date = hkToday();
    const text = orderTextFor(date);
    copiedOrderRef.current = text;
    if (date !== today) setToday(date);
    const legacyOk = copyPlainText(text);
    const finish = (ok: boolean) => {
      if (ok) {
        setCopyState('copied');
        setCopyFallback('');
      } else {
        setCopyState('failed');
        setCopyFallback(text);
      }
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => finish(true)).catch(() => finish(legacyOk));
    } else {
      finish(legacyOk);
    }
  };

  useEffect(() => {
    if (orderText === copiedOrderRef.current) return;
    setCopyState('idle');
    setCopyFallback('');
  }, [orderText]);

  const formReady = shipping.name.trim() !== '' && shipping.phone.trim() !== '' && shipping.igName.trim() !== '' && shipping.address.trim() !== '';
  const nextStep = !hasRealProducts
    ? 'pick'
    : !formReady
    ? 'form'
    : !agreed
    ? 'agree'
    : copyState !== 'copied'
    ? 'copy'
    : 'pay';
  const goStep = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const jumpToAdd = (anchor?: string, expandColors?: boolean) => {
    if (!anchor) return;
    if (expandColors && !showColorPreview) {
      pendingAddJump.current = anchor;
      setShowColorPreview(true);
      return;
    }
    goStep(anchor);
  };

  const renderCopyButton = (offerSend = false) => (
    <>
      <button
        type="button"
        className={hasRealProducts ? 'copy-press' : undefined}
        onClick={copyOrder}
        disabled={!hasRealProducts}
        style={{
          display: 'block',
          width: '100%',
          marginTop: '8px',
          minHeight: '44px',
          padding: '12px',
          backgroundColor: !hasRealProducts ? '#e0e0e0' : copyState === 'copied' ? '#2E7D32' : '#111',
          color: !hasRealProducts ? '#333' : '#fff',
          border: 'none',
          borderRadius: '30px',
          fontWeight: 900,
          fontSize: '15px',
          cursor: hasRealProducts ? 'pointer' : 'not-allowed'
        }}
      >
        {!hasRealProducts ? '請先揀選商品先可以複製' : copyState === 'copied' ? '已複製，撳多次都得' : copyState === 'failed' ? '再試一次複製' : '複製訂單文字'}
      </button>
      {offerSend && copyState === 'copied' && (
        <a
          href={IG_DM_WEB}
          target="_blank"
          rel="noreferrer"
          onClick={openIgDm}
          className="copy-press"
          style={{
            display: 'block',
            width: '100%',
            marginTop: '8px',
            padding: '12px',
            backgroundColor: '#fff',
            color: '#111',
            border: '3px solid #111',
            borderRadius: '30px',
            fontWeight: 900,
            fontSize: '15px',
            textAlign: 'center',
            textDecoration: 'none'
          }}
        >
          去 @nurseforgehk 傳送訂單
        </a>
      )}
    </>
  );

  if (!draftReady) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#77815C', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '28px' }}>
        NurseForgeHK
      </div>
    );
  }

  return (
    <div style={{ padding: `20px 15px ${nextStep === 'pay' ? '248px' : '188px'} 15px`, backgroundColor: '#77815C', minHeight: '100vh', fontFamily: 'system-ui, sans-serif', position: 'relative' }}>
      
      {photoPreview && <PhotoLightbox src={photoPreview.src} title={photoPreview.title} onClose={() => setPhotoPreview(null)} />}

      {/* 🎆 全螢幕煙花 Canvas */}
      {showFireworks && (
        <canvas
          ref={canvasRef}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 9999
          }}
        />
      )}

      <style>{`
        @keyframes unlockWobble {
          0% { transform: scale(1); }
          15% { transform: scale(1.04) rotate(-1deg); }
          30% { transform: scale(1.04) rotate(1deg); }
          45% { transform: scale(1.04) rotate(-1deg); }
          60% { transform: scale(1.04) rotate(1deg); }
          75% { transform: scale(1.04) rotate(0deg); }
          100% { transform: scale(1); }
        }
        .payme-active-btn {
          animation: unlockWobble 0.5s ease-in-out;
        }

        /* 🔘 按鈕實體按壓動感樣式 */
        .btn-3d {
          transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
          user-select: none;
        }
        .btn-3d:active {
          transform: scale(0.97);
        }
        .btn-3d:focus-visible,
        .product-photo:focus-visible {
          outline: 2px solid #111;
          outline-offset: 2px;
        }
        .product-photo {
          display: block;
          width: 100%;
          padding: 0;
          border: 0;
          background: #F3F4F6;
          cursor: zoom-in;
          transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
        }
        .product-photo:active {
          transform: scale(0.98);
        }
        .product-photo:focus-visible {
          outline-offset: -4px;
        }

        .modal-sheet {
          animation: modal-in 200ms cubic-bezier(0.23, 1, 0.32, 1);
        }
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        .modal-close,
        .modal-press {
          transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
        }
        .modal-close:active,
        .modal-press:active {
          transform: scale(0.97);
        }
        .ship-choice {
          min-height: 44px;
          transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1), background-color 160ms ease, color 160ms ease, border-color 160ms ease;
        }
        .ship-choice:active {
          transform: scale(0.97);
        }
        .ship-choice:focus-visible,
        .copy-press:focus-visible {
          outline: 2px solid #111;
          outline-offset: 2px;
        }
        .ship-form input:focus,
        .ship-form textarea:focus {
          outline: 2px solid #111;
          outline-offset: 1px;
        }
        .copy-press {
          box-shadow: 0 4px 0 #1f2937;
          transform: translateY(0);
          transition: transform 80ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 80ms cubic-bezier(0.23, 1, 0.32, 1), filter 80ms ease;
        }
        .copy-press:active {
          transform: translateY(4px);
          box-shadow: 0 0 0 #1f2937;
          filter: brightness(0.9);
        }
        .footer-press {
          transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
        }
        .footer-press:active {
          transform: scale(0.97);
        }
        .footer-press:focus-visible {
          outline: 2px solid #111;
          outline-offset: 2px;
        }

        .shift-card button {
          transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1), background-color 160ms ease, color 160ms ease;
        }
        .shift-card button:active {
          transform: scale(0.97);
        }
        .shift-card button:focus-visible {
          outline: 2px solid #111;
          outline-offset: 2px;
        }
        .shift-card .shift-photo {
          display: block;
          width: 100%;
          padding: 0;
          border: 0;
          background: #E8EEF5;
          cursor: zoom-in;
        }
        .shift-card .shift-photo:focus-visible {
          outline-offset: -4px;
        }
        .shift-reveal {
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows 200ms cubic-bezier(0.23, 1, 0.32, 1);
        }
        .shift-reveal[data-open="true"] {
          grid-template-rows: 1fr;
          margin-top: 12px;
        }
        .shift-reveal > div {
          overflow: hidden;
          min-height: 0;
          opacity: 0;
          transition: opacity 200ms cubic-bezier(0.23, 1, 0.32, 1);
        }
        .shift-reveal[data-open="true"] > div {
          opacity: 1;
        }
        @media (prefers-reduced-motion: reduce) {
          .shift-card button,
          .shift-reveal,
          .shift-reveal > div,
          .btn-3d,
          .product-photo,
          .modal-close,
          .modal-press,
          .ship-choice,
          .copy-press,
          .footer-press {
            transition: none;
          }
          .modal-sheet,
          .payme-active-btn {
            animation: none;
          }
          .shift-card button:active,
          .btn-3d:active,
          .product-photo:active,
          .modal-close:active,
          .modal-press:active,
          .ship-choice:active,
          .copy-press:active,
          .footer-press:active {
            transform: none;
          }
        }
      `}</style>

      <button type="button" onClick={() => setShowIvCalc(true)} style={fabLeftStyle}>
        💧 點滴計算器
      </button>
      <button type="button" onClick={() => setShowLoginQr(true)} style={fabQrStyle}>
        QR code製作
      </button>
      <button type="button" onClick={() => setShowStoreStock(true)} style={fabCenterStyle}>
        門市現貨
      </button>
      <button
        type="button"
        onClick={() => { setCodeCopyState('idle'); setCodeUnlocked(false); setCodePassword(''); setCodePasswordWrong(false); setShowCodes(true); }}
        style={fabRightStyle}
      >
        貨品代碼
      </button>

      <div style={{ textAlign: 'center', marginBottom: '20px', color: '#fff', paddingTop: '100px' }}>
        <div style={{ fontSize: '16px', fontWeight: '900', letterSpacing: '2px', marginBottom: '2px', opacity: 0.95 }}>護士鍛造工場</div>
        <h1 style={{ fontSize: '34px', fontWeight: '900', margin: '0' }}>NurseForgeHK</h1>
        <p style={{ fontSize: '13px', fontWeight: 'bold', marginTop: '4px', opacity: 0.9 }}>by @nursingmeme_hk</p>
      </div>

      <div style={{ maxWidth: '500px', margin: '0 auto 20px auto' }}>
        <div style={announcementStyle}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <span style={{ fontSize: '20px', lineHeight: '1.2' }}>📢</span>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: '900', color: '#856404', borderBottom: '1.5px solid #FFE8A3', paddingBottom: '4px' }}>
                店主公告
              </h3>
              <div style={{ fontSize: '12.5px', color: '#664d03', fontWeight: 'bold', lineHeight: '1.5', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div>1. 🆕 <b>最新產品「大碼尿壺鎖匙扣」$78 一個，快啲買俾「Super Big」嘅朋友啦！</b></div>
                <div>2. 📺 <b>「夠鐘返工資訊站」電子屏幕現已開賣。非醫護 $330，醫護九折 $297。</b></div>
                <div>3. ✨ <b>全店滿 ${FREE_SF_MIN} 即包順豐站/智能櫃運費！</b></div>
                <div style={{ paddingTop: '5px', borderTop: '1px dashed #E6C200' }}>
                  4. 📦 <b>膠紙座出貨說明：</b>
                  <div style={{ paddingLeft: '4px', marginTop: '2px', fontSize: '12px', fontWeight: '600' }}>
                    🚚 <b>順豐速遞：</b>完整組裝好（連螺絲扭緊）先寄出，加購防塵蓋一併入盒，收到即刻用得！<br />
                    ✉️ <b>本地平郵：</b>受郵政厚度限制，會以零件（散件）寄出。
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div id="add-shift" className="shift-card" style={{ backgroundColor: '#fff', border: '3px solid #111', borderRadius: '18px', overflow: 'hidden', marginBottom: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.18)', color: '#111' }}>
          <button
            type="button"
            className="shift-photo"
            aria-label="「夠鐘返工資訊站」電子屏幕，撳吓睇大圖"
            onClick={() => openPhotoPreview('/shift-station.jpg', '「夠鐘返工資訊站」電子屏幕')}
          >
            <img
              src="/shift-station.jpg"
              alt=""
              fetchPriority="high"
              decoding="async"
              style={{ width: '100%', height: 'auto', display: 'block', backgroundColor: '#E8EEF5' }}
            />
          </button>
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <h3 style={{ margin: 0, flex: 1, fontSize: '20px', fontWeight: 900, lineHeight: 1.3 }}>「夠鐘返工資訊站」電子屏幕</h3>
              <span style={{ flexShrink: 0, marginTop: '2px', fontSize: '12px', fontWeight: 900, color: '#fff', backgroundColor: '#3F4A2E', borderRadius: '999px', padding: '6px 10px' }}>現已開賣</span>
            </div>
            <div style={{ backgroundColor: '#F7F6F1', borderRadius: '14px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#3F4A2E' }}>{shift.tier}</span>
                <span style={{ fontSize: '32px', fontWeight: 900, lineHeight: 1, color: '#3F4A2E' }}>${shift.price}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" aria-pressed={!shiftHealthcare} onClick={() => setShiftHealthcare(false)} style={{ flex: 1, minHeight: '44px', padding: '8px', borderRadius: '12px', border: '2px solid #111', backgroundColor: shiftHealthcare ? '#fff' : '#111', color: shiftHealthcare ? '#111' : '#fff', fontWeight: 900, cursor: 'pointer' }}>非醫護 $330</button>
                <button type="button" aria-pressed={shiftHealthcare} onClick={() => setShiftHealthcare(true)} style={{ flex: 1, minHeight: '44px', padding: '8px', borderRadius: '12px', border: '2px solid #111', backgroundColor: shiftHealthcare ? '#111' : '#fff', color: shiftHealthcare ? '#fff' : '#111', fontWeight: 900, cursor: 'pointer' }}>醫護九折 $297</button>
              </div>
            </div>
            <div style={{ backgroundColor: '#FFFBEB', border: '2px solid #111', borderRadius: '12px', padding: '12px', fontSize: '13px', fontWeight: 700, lineHeight: 1.6 }}>
              <div>呢部機由我一個人從零研發、設計到製作。</div>
              <div>用緊有任何問題，或者想許願新功能，隨時 DM 我 <a href={IG_DM_WEB} target="_blank" rel="noreferrer" onClick={openIgDm} style={{ color: '#9D174D', fontWeight: 900 }}>@nurseforgehk</a>——你哋嘅意見係我繼續更新最大嘅動力！</div>
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, lineHeight: 1.55, color: '#333' }}>
              撳下面「加入」就落單。醫護價要連同訂單 DM <a href={IG_DM_WEB} target="_blank" rel="noreferrer" onClick={openIgDm} style={{ color: '#D63384', fontWeight: 900 }}>@nurseforgehk</a> 影張職員證／學生證，遮住敏感資料，見到學校／公司名同有效日期就 OK。
            </div>
            <div>
              <button
                type="button"
                aria-expanded={shiftDetailsOpen}
                onClick={() => setShiftDetailsOpen((open) => !open)}
                style={{ width: '100%', minHeight: '44px', padding: '10px 12px', borderRadius: '12px', border: '2px solid #111', backgroundColor: '#fff', color: '#111', fontWeight: 900, fontSize: '14px', cursor: 'pointer' }}
              >
                {shiftDetailsOpen ? '收起介紹' : '展開介紹'}
              </button>
              <div className="shift-reveal" data-open={shiftDetailsOpen ? 'true' : 'false'}>
                <div inert={shiftDetailsOpen ? undefined : true} aria-hidden={shiftDetailsOpen ? undefined : true} style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', fontWeight: 700, lineHeight: 1.65 }}>
                  <div>整咗塊插電就用得嘅小螢幕——「夠鐘返工資訊站」，而家開賣！</div>
                  <div>專為返 Shift 同日日趕車嘅大家而設。出門前擺喺檯頭望一眼，時間、天文台天氣、今日返咩更、樓下三條巴士線仲有幾耐到，仲會建議你帶唔帶遮出街，全部一目了然，唔使再不斷解鎖部電話睇幾個 App。</div>
                  <div>由電路、3D 外殼到寫 Code，全部都係 NurseForgeHK 一手一腳整出嚟。</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr', gap: '8px', backgroundColor: '#F7F6F1', borderRadius: '12px', padding: '12px' }}>
                    <div style={{ color: '#3F4A2E' }}>尺寸</div>
                    <div>54 × 90 × 13 mm</div>
                    <div style={{ color: '#3F4A2E' }}>供電</div>
                    <div>5V Type-C，或者 Android 線</div>
                  </div>
                  <div style={{ color: '#991B1B', fontWeight: 900, backgroundColor: '#FEF2F2', border: '2px solid #DC2626', borderRadius: '12px', padding: '10px 12px' }}>冇內置電池，要插電先用得。</div>
                  <div>
                    <div style={{ fontWeight: 900, marginBottom: '8px' }}>盒入面有</div>
                    <div style={{ position: 'relative' }}>
                      <img
                        src="/shift-box.jpg"
                        alt="盒入面有電子屏幕、充電線、坐枱支架同屏幕筆"
                        style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '12px', border: '2px solid #111' }}
                      />
                      <span style={{ position: 'absolute', left: '10%', top: '16%', backgroundColor: '#111', color: '#fff', fontWeight: 900, fontSize: '12px', lineHeight: 1.2, padding: '4px 8px', borderRadius: '999px', whiteSpace: 'nowrap' }}>充電線</span>
                      <span style={{ position: 'absolute', right: '8%', top: '8%', backgroundColor: '#111', color: '#fff', fontWeight: 900, fontSize: '12px', lineHeight: 1.2, padding: '4px 8px', borderRadius: '999px', whiteSpace: 'nowrap' }}>坐枱支架</span>
                      <span style={{ position: 'absolute', left: '3%', bottom: '7%', backgroundColor: '#fff', color: '#111', fontWeight: 900, fontSize: '12px', lineHeight: 1.2, padding: '4px 8px', borderRadius: '999px', border: '2px solid #111', whiteSpace: 'nowrap' }}>電子屏幕</span>
                      <span style={{ position: 'absolute', right: '8%', bottom: '8%', backgroundColor: '#111', color: '#fff', fontWeight: 900, fontSize: '12px', lineHeight: 1.2, padding: '4px 8px', borderRadius: '999px', whiteSpace: 'nowrap' }}>屏幕筆</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <PreviewAdd roomy count={items.shiftStation} onAdd={() => update('shiftStation', 1)} onSub={() => update('shiftStation', -1)} addText="加入" />
          </div>
        </div>

        <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#fff', marginBottom: '15px' }}>揀商品（撳「加入」落單，撳圖睇大圖）</h2>

        <div id="shop-catalog" style={{ marginBottom: '26px' }}>
          <CatalogTitle>膠紙座</CatalogTitle>
          <div style={{ fontSize: '12px', color: '#fff', fontWeight: 'bold', marginBottom: '10px' }}>⚙️ 膠紙座旋轉中軸已統一用白色 PETG</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '10px' }}>
            <ShowcaseCardMini id="add-tapeWhite" img="/whitetape.jpg" title="白色膠紙座" price="$58" actions={[{ key: 'tapeWhite' }]} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
            <ShowcaseCardMini id="add-tapeGrey" img="/greytape.jpg" title="灰色膠紙座" price="$58" actions={[{ key: 'tapeGrey' }]} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
          </div>
          <div style={{ backgroundColor: '#fff', borderRadius: '12px', padding: '8px 12px', marginBottom: '12px', textAlign: 'center', fontSize: '13px', fontWeight: '900', color: '#111', lineHeight: 1.5 }}>
            白色、灰色膠紙座 <span style={{ color: '#77815C' }}>$58</span>　·　其餘顏色 <span style={{ color: '#B91C1C' }}>$78</span>
          </div>

        <div style={{ marginBottom: '0' }}>
          <button
            type="button"
            onClick={() => setShowColorPreview(!showColorPreview)}
            style={{
              width: '100%',
              padding: '16px 16px 14px',
              backgroundColor: '#fff',
              color: '#111',
              border: '3px solid #111',
              borderRadius: '18px',
              cursor: 'pointer',
              boxShadow: '0 5px 0 #111',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'stretch',
              gap: '8px',
              textAlign: 'left'
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '26px', lineHeight: 1 }}>🎨</span>
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', fontSize: '17px', fontWeight: '900', lineHeight: 1.25 }}>
                  {showColorPreview ? '收起膠紙座色卡' : '展開全部膠紙座色卡'}
                </span>
                <span style={{ display: 'block', marginTop: '2px', fontSize: '12px', fontWeight: '700', color: '#444' }}>
                  {showColorPreview ? '撳一下收起' : '白色、灰色 $58，其餘顏色 $78'}
                </span>
              </span>
              <span style={{ fontSize: '18px', fontWeight: '900' }}>{showColorPreview ? '▲' : '▼'}</span>
            </span>
            <span style={{ display: 'flex', gap: '5px' }}>
              {['#ffffff', '#9ca3af', '#111111', '#dc2626', '#f59e0b', '#f472b6', '#38bdf8', '#84cc16', '#a855f7', '#d6d3d1'].map((color) => (
                <span key={color} style={{ flex: 1, height: '14px', borderRadius: '7px', backgroundColor: color, border: '1px solid rgba(0,0,0,0.18)' }} />
              ))}
            </span>
          </button>

          {showColorPreview && (
            <div style={{ backgroundColor: 'rgba(255,255,255,0.15)', padding: '12px', borderRadius: '18px', marginTop: '12px', color: '#fff' }}>
              <div style={{ fontSize: '13px', fontWeight: '900', marginBottom: '10px', textAlign: 'center', lineHeight: 1.5 }}>
                🎨 其餘顏色全部 $78（白色、灰色 $58）<br />撳圖睇大圖，撳加入就落單
              </div>
              
              <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '12px', marginBottom: '10px' }}>
                <div style={{ fontSize: '11px', fontWeight: '900', color: '#FFE8A3', marginBottom: '4px' }}>
                  ✨ PLA Matta (啞光物料)
                </div>
                <div style={{ fontSize: '10px', color: '#fff', marginBottom: '8px', opacity: 0.9 }}>
                  💡 註：選用此物料的膠紙座，<b>底部將會配搭白色</b>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                  {[
                    { img: 'pink', name: '櫻花粉', key: 'tapePink' },
                    { img: 'seablue', name: '海洋藍', key: 'tapeOceanBlue' },
                    { img: 'iceblue', name: '冰藍', key: 'tapeIceBlue' },
                    { img: 'usagiyellow', name: '沙漠黃 (Usagi黃)', key: 'tapeDesertYellow' },
                    { img: 'applegreen', name: '青蘋果綠', key: 'tapeAppleGreen' }
                  ].map((color) => (
                    <ColorShowcaseMini key={color.key} id={`add-${color.key}`} img={`/${color.img}.jpg`} title={color.name} sub="白底" price="$78" count={(items as any)[color.key]} onAdd={() => update(color.key, 1)} onSub={() => update(color.key, -1)} />
                  ))}
                </div>
              </div>

              <div style={{ backgroundColor: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: '12px', marginBottom: '10px' }}>
                <div style={{ fontSize: '11px', fontWeight: '900', color: '#fff', marginBottom: '8px' }}>
                  🔹 PLA Basic (標準光面物料)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                  {[
                    { img: 'white', name: '白色', key: 'tapeWhite', price: '$58' }, { img: 'grey', name: '灰色', key: 'tapeGrey', price: '$58' }, 
                    { img: 'black', name: '黑色', key: 'tapeBlack', price: '$78' }, { img: 'red', name: '深紅', key: 'tapeRed', price: '$78' }, 
                    { img: 'warmyellow', name: '暖黃', key: 'tapeYellow', price: '$78' }, { img: 'orange', name: '橙色', key: 'tapeOrange', price: '$78' },
                    { img: 'purple', name: '紫色', key: 'tapePurple', price: '$78' }, { img: 'green', name: '綠色', key: 'tapeGreen', price: '$78' }
                  ].map((color) => (
                    <ColorShowcaseMini key={color.key} id={color.key === 'tapeWhite' || color.key === 'tapeGrey' ? undefined : `add-${color.key}`} img={`/${color.img}.jpg`} title={color.name} price={color.price} count={(items as any)[color.key]} onAdd={() => update(color.key, 1)} onSub={() => update(color.key, -1)} />
                  ))}
                </div>
              </div>

              <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '12px' }}>
                <div style={{ fontSize: '11px', fontWeight: '900', color: '#FFE8A3', marginBottom: '4px' }}>
                  🏛️ PLA 獨立材料
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                  <ColorShowcaseMini id="add-tapeMarble" img="/marble.jpg" title="大理石" sub="獨立材料" price="$78" count={items.tapeMarble} onAdd={() => update('tapeMarble', 1)} onSub={() => update('tapeMarble', -1)} />
                </div>
              </div>
            </div>
          )}
        </div>
        </div>

        <div style={{ marginBottom: '26px' }}>
          <CatalogTitle>標準防塵蓋</CatalogTitle>
          <div id="add-coverAddon" style={{ backgroundColor: '#fff', borderRadius: '16px', padding: '12px 14px', marginBottom: '12px', color: '#000' }}>
            <Row name="隨座加購防塵蓋 $10" count={items.coverAddon} onAdd={() => update('coverAddon', 1)} onSub={() => update('coverAddon', -1)} />
            <p style={{ margin: '0 0 8px 0', fontSize: '12px', fontWeight: '700', color: '#444', lineHeight: 1.5 }}>
              膠紙座本身唔包防塵蓋。加購 $10 先有蓋，顏色預設跟座身。
            </p>
            <AddonCoverPicker
              items={items}
              tapeCount={totalTapeCount}
              coverColors={coverColors}
              open={coverEditorOpen}
              onToggle={() => setCoverEditorOpen((prev) => !prev)}
              onDelta={changeCoverQty}
              onReset={resetCoverColors}
            />
          </div>
          <a href="https://www.instagram.com/p/DW3pJ1zkuY4/" target="_blank" rel="noreferrer" style={{ ...igLinkBtnStyle, display: 'block', width: '100%', padding: '12px 14px', fontSize: '14px' }}>🛡️ 點解要加防塵蓋？</a>
        </div>

        <div style={{ marginBottom: '26px' }}>
          <CatalogTitle>補買配件</CatalogTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '10px' }}>
            <ShowcaseCardMini id="add-rotate" img="/rotate.jpg" title="旋轉中軸" price="$10" actions={[{ key: 'rotate' }]} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
            <ShowcaseCardMini id="add-hexa" img="/hexa.jpg" title="六角形" price="$5" actions={[{ key: 'hexa' }]} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
            <ShowcaseCardMini id="add-cir" img="/cir.jpg" title="圓形防塵蓋" price="$10" actions={[{ key: 'cir' }]} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
          </div>
          <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#111', lineHeight: 1.5, backgroundColor: '#fff', border: '2px solid #111', borderRadius: '12px', padding: '10px 12px' }}>
            旋轉中軸只有白色。圓形防塵蓋同六角形要咩顏色，請喺備註寫返。補買配件用本地平郵寄出，無論買幾多件，郵費都係 $5。都可以改順豐到付。
          </p>
        </div>

        <div style={{ marginBottom: '26px' }}>
          <CatalogTitle>特別版防塵蓋</CatalogTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '10px' }}>
            <ShowcaseCardMini id="add-coverChiikawa" img="/chi.jpg" title="Chiikawa防塵蓋" price="$30" actions={[{ key: 'coverChiikawa' }]} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
            <ShowcaseCardMini id="add-coverUsagi" img="/us.jpg" title="Usagi防塵蓋" price="$30" actions={[{ key: 'coverUsagi' }]} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
            <ShowcaseCardMini id="add-coverHachiware" img="/ha.jpg" title="Hachiware防塵蓋" price="$30" actions={[{ key: 'coverHachiware' }]} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
            <ShowcaseCardMini id="add-coverMiffyEar" img="/miffyear.jpg" title="Miffy防塵蓋 (有耳朵版本)" price="$30" actions={[{ key: 'coverMiffyEar' }]} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
            <ShowcaseCardMini id="add-coverMiffy" img="/miffy.jpg" title="近鏡Miffy防塵蓋" price="$30" actions={[{ key: 'coverMiffy' }]} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
          </div>
        </div>

        <div style={{ marginBottom: '26px' }}>
          <CatalogTitle>Clicker 系列</CatalogTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '10px' }}>
          {[
            { img: 'pbed', title: '粉紅白吉床', price: '$78', actions: [{ key: 'clickerLuckyPink' }] },
            { img: 'bbed', title: '藍白吉床', price: '$78', actions: [{ key: 'clickerLuckyBlue' }] },
            { img: 'cm', title: '收聲先', price: '$78', actions: [{ key: 'clickerShutUp' }] }
          ].map((item) => (
            <ShowcaseCardMini key={item.img} id={`add-${item.img}`} img={`/${item.img}.jpg`} title={item.title} price={item.price} actions={item.actions} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '10px' }}>
          {[
            { img: 'callbell', title: '叫人鐘', price: '$78', actions: [{ key: 'clickerCallbellNormal', label: '正常' }, { key: 'clickerCallbellFinger', label: '中指' }] },
            { img: 'callcar', title: '叫人鐘收聲先', price: '$145', actions: [{ key: 'clickerCallcarNormal', label: '正常' }, { key: 'clickerCallcarFinger', label: '中指' }] }
          ].map((item) => (
            <ShowcaseCardMini key={item.img} id={`add-${item.img}`} img={`/${item.img}.jpg`} title={item.title} price={item.price} actions={item.actions} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
          ))}
        </div>
        </div>

        <div style={{ marginBottom: '26px' }}>
          <CatalogTitle>鎖匙扣系列</CatalogTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
            <div id="add-superbig" style={{ gridColumn: '1 / -1', borderRadius: '12px', boxShadow: '0 3px 0 #111' }}>
            <div style={{ backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', border: '2px solid #111', color: '#000' }}>
              <SwipePhotos photos={['/superbig-1.jpg', '/superbig-2.jpg', '/superbig-3.jpg']} title="大碼尿壺鎖匙扣" />
              <div style={{ padding: '8px 10px 12px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', fontWeight: '900' }}>大碼尿壺鎖匙扣</div>
                <div style={{ fontSize: '13px', color: '#3F4A2E', fontWeight: '900' }}>$78</div>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#3F4A2E', marginTop: '2px' }}>左右掃可以轉相</div>
                <PreviewAdd count={items.keyringSuperBig} onAdd={() => update('keyringSuperBig', 1)} onSub={() => update('keyringSuperBig', -1)} />
              </div>
            </div>
            </div>
            <div id="add-emo" style={{ gridColumn: '1 / -1', borderRadius: '12px', boxShadow: '0 3px 0 #111' }}>
            <div style={{ backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', border: '2px solid #111', color: '#000' }}>
              <button type="button" className="product-photo" aria-label="「emo人員」鎖匙扣 RN 同 APN，撳吓睇大圖" onClick={() => openPhotoPreview('/emo-versions.jpg', '「emo人員」鎖匙扣 RN / APN')}>
                <img
                  src="/emo-versions.jpg"
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  style={{ width: '100%', height: 'auto', display: 'block', backgroundColor: '#F3F4F6' }}
                />
              </button>
              <div style={{ padding: '8px 10px 12px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', fontWeight: '900' }}>「emo人員」鎖匙扣</div>
                <div style={{ fontSize: '13px', color: '#3F4A2E', fontWeight: '900' }}>$38</div>
                <div style={{ fontSize: '11px', fontWeight: '800', color: '#374151', marginTop: '2px' }}>左：APN（紅框）　·　右：RN（間條）</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '6px', textAlign: 'left' }}>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: '900', marginBottom: '2px' }}>RN　$38</div>
                    <PreviewAdd count={items.keyringEmoRn} onAdd={() => update('keyringEmoRn', 1)} onSub={() => update('keyringEmoRn', -1)} addText="加入 RN" />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: '900', marginBottom: '2px' }}>APN　$38</div>
                    <PreviewAdd count={items.keyringEmoApn} onAdd={() => update('keyringEmoApn', 1)} onSub={() => update('keyringEmoApn', -1)} addText="加入 APN" />
                  </div>
                </div>
              </div>
            </div>
            </div>
            {[
              { img: 'sick', title: '不想上班', price: '$28', actions: [{ key: 'keyringNoWork' }] },
              { img: 'kc', title: '如意吉場', price: '$28', actions: [{ key: 'keyringLucky' }] }
            ].map((item) => (
              <ShowcaseCardMini key={item.img} id={`add-${item.img}`} img={`/${item.img}.jpg`} title={item.title} price={item.price} actions={item.actions} countOf={(key: string) => (items as any)[key]} onAdd={(key: string) => update(key, 1)} onSub={(key: string) => update(key, -1)} />
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: '#FFF9E6', border: '2px dashed #FFCC00', borderRadius: '12px', padding: '10px 14px', textAlign: 'center', fontSize: '13px', color: '#664d03', fontWeight: 'bold', lineHeight: '1.5' }}>
          💡 鎖匙扣或者解壓神器都可以獨立訂造顏色，詳情另外諮詢 📩
        </div>

        <div style={{ backgroundColor: '#FFF0F5', border: '1.5px solid #FFB6C1', borderRadius: '14px', padding: '12px 14px', marginTop: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', color: '#000' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', borderBottom: '1.5px solid #FFC0CB', paddingBottom: '4px' }}>
            <span style={{ fontSize: '20px' }}>🏬</span>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '900', color: '#B81D13', flex: 1 }}>
              實體體驗店現已登場！
            </h3>
          </div>
          <div style={{ fontSize: '12.5px', color: '#333', lineHeight: '1.5', fontWeight: '600', display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div>📍 <b>地點：</b>旺角中心 3 樓 T67 號舖（A44 格）</div>
            <div>⏰ <b>營業時間：</b>14:00 - 22:00</div>
            <div>🚶 <b>指路：</b>一入鋪頭左手邊（<span style={{ color: '#D63384', fontWeight: '800' }}>@hknurse_shop</span> 正右手邊）</div>
            <div style={{ marginTop: '2px', color: '#D63384', backgroundColor: '#fff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #FFD1DC', fontSize: '12px', fontWeight: 'bold' }}>
              🎁 現場擺有解壓神器及鑰匙扣樣本，附<b>門市限定優惠碼</b>！
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div id="shop-must" style={capNoticeStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '8px', fontSize: '17px', fontWeight: '900', color: '#854d0e', textAlign: 'center' }}>
            <span>📋</span>
            <span>【重要必睇】點樣把訂單交俾店主？</span>
          </div>

          <div style={{ backgroundColor: '#fff', padding: '12px 14px', borderRadius: '12px', border: '1.5px solid #EAB308', textAlign: 'left', fontSize: '13px', lineHeight: '1.6', color: '#333' }}>
            <div style={{ paddingLeft: '4px', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '12.5px', fontWeight: '700', color: '#1f2937' }}>
              {[
                <span key="1"><b>填好物流資料，核對清楚地址同點碼</b></span>,
                <span key="2"><b>剔選下面聲明</b></span>,
                <span key="3"><b>撳「複製訂單文字」</b></span>,
                <span key="4"><b>PayMe 付款，付款訊息記得寫低你嘅 IG 名</b></span>,
                <span key="5"><b>截圖 PayMe 付款成功頁面</b></span>,
                <span key="6">去 <a href={IG_DM_WEB} target="_blank" rel="noreferrer" onClick={openIgDm} style={{ color: '#D63384', textDecoration: 'underline' }}>@nurseforgehk</a> 貼上訂單文字同截圖</span>
              ].map((step, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                  <span style={{ backgroundColor: '#FEF08A', color: '#854d0e', padding: '1px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: '900', flexShrink: 0 }}>步驟 {index + 1}</span>
                  {step}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: '480px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '25px' }}>
        <div id="shop-form" className="ship-form" style={formCardStyle}>
          <Section
            title="🚚 配送及個人資訊"
            action={
              <button type="button" className="modal-press" onClick={clearShipping} style={{ ...clearBtnStyle, minHeight: '44px', padding: '8px 12px', fontSize: '13px', flexShrink: 0 }}>
                清空個人資料
              </button>
            }
          >
            <p style={{ ...privacyNoticeStyle, fontSize: '13px', color: '#333', lineHeight: 1.5 }}>🛡️ 訂單只會留喺你部手機，方便去完 PayMe 返嚟再複製。網站唔會把資料上傳。</p>
            {hasClicker && <p style={{ color: '#dc3545', fontSize: '11px', fontWeight: 'bold', marginBottom: '8px' }}>⚠️ 由於選購了 Clicker，只能選順豐。</p>}
            
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <input placeholder="收件人姓名 (必填)" style={inputStyle} value={shipping.name} onChange={e => setShipping({...shipping, name: e.target.value})} />
              <input placeholder="IG 帳號 (必填，方便搵返你)" style={inputStyle} value={shipping.igName} onChange={e => setShipping({...shipping, igName: e.target.value})} />
            </div>
            <input placeholder="聯絡電話 (必填)" style={inputStyle} value={shipping.phone} onChange={e => setShipping({...shipping, phone: e.target.value})} />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', margin: '4px 0 12px' }}>
              {!hasClicker && <Radio label={spareQty > 0 ? "本地平郵 (郵費 $5)" : "本地平郵 (包郵)"} active={shipping.method === 'post'} onClick={() => setShipping({...shipping, method: 'post'})} />}
              <Radio label={isFreeSF ? "順豐站 (免運)" : "順豐站 (到付)"} active={shipping.method === 'sf_station'} onClick={() => setShipping({...shipping, method: 'sf_station'})} />
              <Radio label={isFreeSF ? "智能櫃 (免運)" : "智能櫃 (到付)"} active={shipping.method === 'sf_locker'} onClick={() => setShipping({...shipping, method: 'sf_locker'})} />
              <Radio label="合作點 (到付)" active={shipping.method === 'sf_store'} onClick={() => setShipping({...shipping, method: 'sf_store'})} />
              <Radio label="送上門 (到付)" active={shipping.method === 'sf_direct'} onClick={() => setShipping({...shipping, method: 'sf_direct'})} />
            </div>
            
            {sfKind && (
              <SfPointPicker
                key={sfKind}
                kind={sfKind}
                onPick={(point) => setShipping({ ...shipping, address: formatSfPoint(point) })}
              />
            )}

            <textarea 
              placeholder={addressPlaceholder[shipping.method]} 
              style={{...inputStyle, height: '80px'} as any} 
              value={shipping.address} 
              onChange={e => changeAddress(e.target.value)}
              onBlur={blurAddress}
            />
            
            <input placeholder="備註" style={inputStyle} value={shipping.remarks} onChange={e => setShipping({...shipping, remarks: e.target.value})} />
            
            <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#F4F6F0', borderRadius: '12px', border: '2px solid #3F4A2E' }}>
              <label style={{ fontSize: '13px', fontWeight: '900', color: '#3F4A2E', display: 'block', marginBottom: '8px' }}>
                🎟️ 優惠碼 (請輸入大楷字母):
              </label>
              <input 
                placeholder="輸入優惠碼" 
                style={{...inputStyle, marginBottom: '0', textTransform: 'uppercase'}} 
                value={promoCode} 
                onChange={e => { setAllowFireworks(true); setPromoCode(e.target.value.toUpperCase()); }} 
              />
              {isPromoApplied ? (
                <div style={{ marginTop: '6px', fontSize: '12px', color: '#2E7D32', fontWeight: 'bold' }}>
                  🎉 已成功獲得九折優惠！
                </div>
              ) : promoCode.trim() !== '' ? (
                <div style={{ marginTop: '6px', fontSize: '12px', color: '#dc3545', fontWeight: 'bold' }}>
                  ❌ 優惠碼無效，請確認格式是否正確
                </div>
              ) : null}
            </div>

          </Section>
        </div>
      </div>

      <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div id="shop-slip" style={orderDraftStyle}>
          <div style={orderHeaderStyle}>
            <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '900', color: '#3F4A2E' }}>NurseForgeHK 執貨單</h2>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#333', fontWeight: 800 }}>
              <span>ID: {orderId}{isPromoApplied ? ' (MK)' : ''}</span>
              <span>DATE: {today}</span>
            </div>
          </div>

          <div style={orderInfoBoxStyle}>
             <div><strong>IG:</strong> @{shipping.igName || '---'} | <strong>Name:</strong> {shipping.name || '---'}</div>
             <div><strong>Tel:</strong> {shipping.phone || '---'}</div>
             <div><strong>Ship:</strong> {methodMap[shipping.method]}</div>
             <p style={addressPreviewStyle}><strong>Addr:</strong> {shipping.address || '未填寫'}</p>
             {remarkOutput && (
               <div style={{ marginTop: '5px', padding: '5px', backgroundColor: '#FFF5F7', borderRadius: '4px', borderLeft: '3px solid #D63384', fontSize: '11px', color: '#000', whiteSpace: 'pre-line' }}>
                 <strong>備註:</strong> {remarkOutput}
               </div>
             )}
             {isPromoApplied && (
               <div style={{ marginTop: '5px', padding: '5px', backgroundColor: '#E8F5E9', borderRadius: '4px', borderLeft: '3px solid #2E7D32', fontSize: '11px', color: '#2E7D32', fontWeight: 'bold' }}>
                 <strong>優惠:</strong> 已套用九折優惠碼
               </div>
             )}
          </div>
          <div style={{ minHeight: '40px' }}>
            {activeProducts.map((p, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ flex: 1, minWidth: 0, lineHeight: 1.4 }}>
                  {p.anchor ? (
                    <button
                      type="button"
                      onClick={() => jumpToAdd(p.anchor, p.expandColors)}
                      style={{ padding: 0, border: 'none', background: 'transparent', color: '#D63384', fontWeight: 900, fontSize: '13px', textAlign: 'left', cursor: 'pointer', textDecoration: 'underline', lineHeight: 1.4 }}
                    >
                      {p.name}
                    </button>
                  ) : p.name} <b style={{ color: '#3F4A2E' }}>x{p.shipQty ?? p.qty}</b>
                  {p.detail && <span style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#3f4a2e' }}>{p.detail}</span>}
                </span>
                <span style={{ fontWeight: 'bold', flexShrink: 0 }}>${p.lineTotal ?? p.qty * p.price}</span>
              </div>
            ))}
          </div>
          <div style={orderTotalAreaStyle}>
            {isPromoApplied && (
              <div style={{ fontSize: '12px', color: '#888', textDecoration: 'line-through' }}>
                原價: HKD ${rawTotal + sparePost}
              </div>
            )}
            <div style={{ fontSize: '24px', fontWeight: '900', color: '#3F4A2E' }}>Total: HKD ${total}</div>
          </div>
          {renderCopyButton(true)}
          {copyState === 'copied' && (
            <div style={{ marginTop: '8px', fontSize: '12px', fontWeight: 'bold', color: '#166534', textAlign: 'center', lineHeight: 1.5 }}>
              已複製。去 PayMe 同 IG 之後返嚟，張單仍然喺度，可以再複製。
            </div>
          )}
          <div style={quoteAreaStyle}>✨ {randomQuote}</div>
        </div>

        {copyFallback && (
          <div style={{ width: '95%', maxWidth: '380px', marginTop: '12px', padding: '12px', backgroundColor: '#fff', borderRadius: '12px', border: '3px solid #dc2626' }}>
            <p style={{ margin: '0 0 8px 0', fontSize: '13px', fontWeight: 'bold', color: '#991b1b', lineHeight: 1.5 }}>
              呢個瀏覽器未複製到。請長按下面文字，揀「複製」，然後撳「我已經複製好」。
            </p>
            <textarea
              ref={copyFallbackRef}
              readOnly
              value={copyFallback}
              style={{ width: '100%', height: '180px', fontSize: '13px', lineHeight: 1.45, padding: '8px', borderRadius: '8px', border: '1px solid #ccc' }}
            />
            <button
              type="button"
              className="modal-press"
              onClick={() => { setCopyState('copied'); setCopyFallback(''); }}
              style={{ display: 'block', width: '100%', minHeight: '44px', marginTop: '8px', padding: '12px', backgroundColor: '#111', color: '#fff', border: 'none', borderRadius: '30px', fontWeight: 900, cursor: 'pointer' }}
            >
              我已經複製好
            </button>
          </div>
        )}

        <div id="shop-agree" style={agreementBoxStyle}>
          <label style={{ display: 'flex', gap: '12px', cursor: 'pointer', alignItems: 'flex-start' }}>
            <input type="checkbox" checked={agreed} onChange={() => setAgreed(!agreed)} style={{ width: '24px', height: '24px', marginTop: '2px' }} />
            <div style={{ fontSize: '13px', color: '#664d03', fontWeight: 'bold', lineHeight: '1.6' }}>
              <p style={{ margin: '0 0 4px 0' }}>1. 我確認以上購買項目及物流資料正確無誤</p>
              <p style={{ margin: '0 0 4px 0' }}>2. 我明白 3D 打印貨品不設退換</p>
              <p style={{ margin: 0 }}>3. 我知悉如選擇本地平郵，寄失風險自付</p>
            </div>
          </label>
        </div>
      </div>

      {showLoginQr && <LoginQrTool onClose={() => setShowLoginQr(false)} />}

      {showIvCalc && (
        <div onClick={() => setShowIvCalc(false)} style={{ position: 'fixed', inset: 0, backgroundColor: ivTheme.overlay, zIndex: 2500, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '28px 12px', overflowY: 'auto', transition: 'background-color 0.2s ease' }}>
        <div onClick={(e) => e.stopPropagation()} className="modal-sheet" role="dialog" aria-modal="true" aria-label="點滴計算器" style={{ width: '100%', maxWidth: '480px' }}>
        <div style={{
          backgroundColor: ivTheme.sheet,
          borderRadius: '24px',
          padding: '20px 16px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          color: '#000',
          border: `3.5px solid ${ivTheme.border}`,
          position: 'relative',
          transition: 'background-color 0.2s ease, border-color 0.2s ease'
        }}>
          <button
            type="button"
            className="modal-close"
            aria-label="關閉點滴計算器"
            onClick={() => setShowIvCalc(false)}
            style={{ position: 'absolute', top: '12px', right: '12px', width: '44px', height: '44px', borderRadius: '50%', border: '2px solid #111', backgroundColor: '#fff', color: '#111', fontSize: '22px', fontWeight: '900', lineHeight: 1, cursor: 'pointer' }}
          >
            ×
          </button>
          <h3 style={{ margin: '0 52px 14px 0', fontSize: '18px', fontWeight: '900', color: ivTheme.border }}>
            💧 點滴直式
          </h3>

          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '8px' }}>
              <div>
                <div style={{ fontSize: '12px', fontWeight: '800', color: ivTheme.ink, marginBottom: '4px' }}>容量</div>
                <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#fff', border: `2px solid ${ivTheme.border}`, borderRadius: '12px', padding: '4px 8px' }}>
                  <input
                    type="number"
                    value={ivVolume}
                    onChange={e => setIvVolume(e.target.value === '' ? '' : Number(e.target.value))}
                    style={{ width: '72px', fontSize: '22px', fontWeight: '900', textAlign: 'center', border: 'none', outline: 'none', background: 'transparent' }}
                  />
                  <span style={{ fontSize: '13px', fontWeight: '800', color: ivTheme.ink }}>mL</span>
                </div>
              </div>
              <span style={{ fontSize: '22px', fontWeight: '900', color: ivTheme.border, paddingBottom: '6px' }}>×</span>
              <div>
                <div style={{ fontSize: '12px', fontWeight: '800', color: ivTheme.ink, marginBottom: '4px' }}>滴數</div>
                <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#fff', border: `2px solid ${ivTheme.border}`, borderRadius: '12px', padding: '4px 8px' }}>
                  <input
                    type="number"
                    value={ivDropFactor}
                    onChange={e => setIvDropFactor(e.target.value === '' ? '' : Number(e.target.value))}
                    style={{ width: '56px', fontSize: '22px', fontWeight: '900', textAlign: 'center', border: 'none', outline: 'none', background: 'transparent' }}
                  />
                  <span style={{ fontSize: '13px', fontWeight: '800', color: ivTheme.ink }}>gtt/mL</span>
                </div>
              </div>
            </div>

            <div style={{ height: '3px', backgroundColor: ivTheme.border, margin: '12px 4px', borderRadius: '2px' }} />

            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '8px' }}>
              <div>
                <div style={{ fontSize: '12px', fontWeight: '800', color: ivTheme.ink, marginBottom: '4px' }}>時間</div>
                <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#fff', border: `2px solid ${ivTheme.border}`, borderRadius: '12px', padding: '4px 8px' }}>
                  <input
                    type="number"
                    value={ivTime}
                    onChange={e => setIvTime(e.target.value === '' ? '' : Number(e.target.value))}
                    style={{ width: '64px', fontSize: '22px', fontWeight: '900', textAlign: 'center', border: 'none', outline: 'none', background: 'transparent' }}
                  />
                </div>
              </div>
              <button
                type="button"
                className="modal-press"
                onClick={() => setIvTimeUnit(u => u === 'mins' ? 'hrs' : 'mins')}
                style={{
                  backgroundColor: ivTheme.button,
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  minHeight: '44px',
                  padding: '10px 14px',
                  fontSize: '15px',
                  fontWeight: '900',
                  cursor: 'pointer',
                  marginBottom: '2px'
                }}
              >
                {ivTimeUnit === 'mins' ? '分鐘' : '小時'}
              </button>
              {ivTimeUnit === 'hrs' && (
                <span style={{ fontSize: '18px', fontWeight: '900', color: ivTheme.border, paddingBottom: '8px' }}>× 60</span>
              )}
            </div>
          </div>

          <div style={{
            marginTop: '16px',
            backgroundColor: ivTheme.card,
            border: `2px solid ${ivTheme.cardBorder}`,
            transition: 'background-color 0.2s ease, border-color 0.2s ease',
            borderRadius: '16px',
            padding: '12px 10px',
            textAlign: 'center'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '56px 1fr 1fr', columnGap: '8px', rowGap: '6px', alignItems: 'center' }}>
              <div />
              <div style={{ fontSize: '13px', fontWeight: '900', color: ivTheme.ink }}>應該</div>
              <div style={{ fontSize: '13px', fontWeight: '900', color: hasMeasuredPace ? paceColor : '#C4A484' }}>你而家</div>
              <div style={{ fontSize: '14px', fontWeight: '900', color: ivTheme.ink }}>5 秒</div>
              <div style={{ fontSize: '32px', fontWeight: '900', color: ivTheme.number, lineHeight: 1 }}>
                {rawGttPerMin > 0 ? formatDrops(targetDrops5) : '—'}<span style={{ fontSize: '13px', fontWeight: '800' }}> 滴</span>
              </div>
              <div style={{ fontSize: '32px', fontWeight: '900', lineHeight: 1, color: hasMeasuredPace ? paceColor : '#C4A484' }}>
                {hasMeasuredPace ? formatDrops(measuredDrops5) : '—'}{hasMeasuredPace && <span style={{ fontSize: '13px', fontWeight: '800' }}> 滴</span>}
              </div>
              <div style={{ fontSize: '14px', fontWeight: '900', color: ivTheme.ink }}>10 秒</div>
              <div style={{ fontSize: '32px', fontWeight: '900', color: ivTheme.number, lineHeight: 1 }}>
                {rawGttPerMin > 0 ? formatDrops(targetDrops10) : '—'}<span style={{ fontSize: '13px', fontWeight: '800' }}> 滴</span>
              </div>
              <div style={{ fontSize: '32px', fontWeight: '900', lineHeight: 1, color: hasMeasuredPace ? paceColor : '#C4A484' }}>
                {hasMeasuredPace ? formatDrops(measuredDrops10) : '—'}{hasMeasuredPace && <span style={{ fontSize: '13px', fontWeight: '800' }}> 滴</span>}
              </div>
            </div>
            <div style={{ marginTop: '8px', fontSize: '12px', fontWeight: '800', color: ivTheme.ink }}>畫面變綠就差唔多岩</div>
          </div>

          <div style={{ marginTop: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '14px', fontWeight: '900', color: ivTheme.ink }}>篤篤板</div>
            <div style={{ marginTop: '2px', fontSize: '12px', fontWeight: '700', color: ivTheme.muted }}>望住滴壺，每滴篤一下</div>
            <button
              type="button"
              aria-label="跟住每一滴篤一下"
              onPointerDown={(e) => {
                e.preventDefault();
                setTapPressed(true);
                recordDripTap();
              }}
              onPointerUp={() => setTapPressed(false)}
              onPointerLeave={() => setTapPressed(false)}
              onPointerCancel={() => setTapPressed(false)}
              style={{
                width: '168px',
                height: '168px',
                margin: '12px auto 0',
                borderRadius: '50%',
                border: `6px solid ${hasMeasuredPace && !paceOn ? paceColor : ivTheme.border}`,
                backgroundColor: tapPressed ? ivTheme.pressed : '#fff',
                color: ivTheme.number,
                fontSize: '32px',
                fontWeight: '900',
                cursor: 'pointer',
                display: 'block',
                touchAction: 'none',
                userSelect: 'none',
                transform: tapPressed ? 'scale(0.96)' : 'scale(1)'
              }}
            >
              篤
            </button>
            <div style={{ marginTop: '10px', fontSize: '15px', fontWeight: '800', color: ivTheme.muted, lineHeight: 1.5 }}>
              {dripTaps.length < 2 ? '再篤一下就有速度' : projectedMins > 0 ? `照呢個速度要 ${formatMins(projectedMins)} 滴完` : ''}
            </div>
            {paceText && (
              <div style={{ fontSize: '18px', fontWeight: '900', color: paceColor, lineHeight: 1.45 }}>
                想要 {formatMins(totalMins)}，{paceText}
              </div>
            )}
            {measuredGtt > 60 && (
              <div style={{ marginTop: '4px', fontSize: '12px', fontWeight: '700', color: ivTheme.ink }}>
                滴得太快，手會追唔切，用上面 10 秒嗰行數
              </div>
            )}
            {dripTaps.length > 0 && (
              <button
                type="button"
                onClick={() => setDripTaps([])}
                style={{ marginTop: '8px', border: 'none', background: 'transparent', color: ivTheme.ink, fontWeight: '800', fontSize: '13px', cursor: 'pointer', textDecoration: 'underline' }}
              >
                再篤過
              </button>
            )}
          </div>
        </div>
        </div>
        </div>
      )}

      <p style={{ margin: '18px 0 0', textAlign: 'center', fontSize: '12px', color: '#fff', fontWeight: 800 }}>
        呢個網站係我自己寫㗎:D
      </p>

      <footer className="shop-footer" style={footerStyle}>
        <div style={{ width: '100%', maxWidth: '480px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '8px' }}>
            <button type="button" className="footer-press" onClick={clearAll} style={{ ...clearBtnStyle, minHeight: '44px', padding: '8px 12px', justifySelf: 'start' }}>清空</button>
            <div style={{ textAlign: 'center', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '6px' }}>
                <span style={{ fontSize: '20px', fontWeight: 900, color: '#3F4A2E' }}>HKD ${total}</span>
                {isPromoApplied && <span style={{ fontSize: '12px', color: '#2E7D32', fontWeight: 900 }}>9折</span>}
              </div>
              <div style={{ marginTop: '2px', fontSize: '12px', fontWeight: 800, color: isFreeSF ? '#2E7D32' : '#3F4A2E', lineHeight: 1.3 }}>
                {isFreeSF ? '已免運' : `再多 $${FREE_SF_MIN - goodsTotal} 就免運費啦！`}
              </div>
            </div>
            {hasRealProducts ? (
              <button
                type="button"
                className="footer-press"
                onClick={() => goStep('shop-slip')}
                style={{ minHeight: '44px', padding: '8px 12px', backgroundColor: '#fff', color: '#111', border: '2px solid #111', borderRadius: '12px', fontWeight: 900, fontSize: '13px', cursor: 'pointer', justifySelf: 'end' }}
              >
                執貨單
              </button>
            ) : (
              <span />
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px', marginTop: '8px' }}>
            {[
              { id: 'pick', label: '揀商品', go: () => goStep('shop-catalog') },
              { id: 'form', label: '填物流', go: () => goStep('shop-must') },
              { id: 'agree', label: '剔聲明', go: () => goStep('shop-agree') },
              { id: 'copy', label: '複製訂單', go: () => { goStep('shop-slip'); if (hasRealProducts) copyOrder(); } }
            ].map((step) => {
              const active = nextStep === step.id;
              const disabled = step.id === 'copy' && !hasRealProducts;
              return (
                <button
                  key={step.id}
                  type="button"
                  className="footer-press"
                  disabled={disabled}
                  onClick={step.go}
                  style={{
                    minWidth: 0,
                    minHeight: '44px',
                    padding: '6px 2px',
                    backgroundColor: disabled ? '#e0e0e0' : active ? '#111' : '#fff',
                    color: disabled ? '#333' : active ? '#fff' : '#111',
                    border: disabled ? '2px solid #e0e0e0' : '2px solid #111',
                    borderRadius: '12px',
                    fontWeight: 900,
                    fontSize: '12px',
                    lineHeight: 1.2,
                    cursor: disabled ? 'not-allowed' : 'pointer'
                  }}
                >
                  {step.label}
                </button>
              );
            })}
          </div>
          {nextStep === 'pay' && (
            <button
              type="button"
              className="payme-active-btn footer-press"
              style={{ ...paymeBtnStyle, border: 'none', cursor: 'pointer', marginTop: '8px' }}
              onClick={() => {
                copyOrder();
                window.open('https://payme.hsbc/nfhk', '_blank', 'noopener,noreferrer');
              }}
            >
              PayMe
            </button>
          )}
        </div>
      </footer>
      {showStoreStock && (
        <div onClick={() => setShowStoreStock(false)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(17,17,17,0.62)', zIndex: 2550, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '28px 12px', overflowY: 'auto' }}>
          <div onClick={(e) => e.stopPropagation()} className="modal-sheet" role="dialog" aria-modal="true" aria-label="門市現貨" style={{ width: '100%', maxWidth: '480px', backgroundColor: '#fff', borderRadius: '24px', padding: '20px 16px', color: '#111', position: 'relative', border: '3px solid #B81D13' }}>
            <button
              type="button"
              className="modal-close"
              aria-label="關閉門市現貨"
              onClick={() => setShowStoreStock(false)}
              style={{ position: 'absolute', top: '12px', right: '12px', width: '44px', height: '44px', borderRadius: '50%', border: '2px solid #111', backgroundColor: '#fff', color: '#111', fontSize: '22px', fontWeight: '900', lineHeight: 1, cursor: 'pointer' }}
            >
              ×
            </button>
            <h3 style={{ margin: '0 52px 8px 0', fontSize: '18px', fontWeight: '900', color: '#B81D13' }}>🏬 門市現貨</h3>
            <p style={{ margin: '0 0 12px', fontSize: '13px', fontWeight: '800', color: '#B81D13', backgroundColor: '#FFF0F5', borderRadius: '10px', padding: '8px 10px', lineHeight: 1.5 }}>門市現場商品全部九折。最終價錢以門市為準。</p>
            {STORE_STOCK.map((item) => (
              <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', padding: '12px 0', borderBottom: '1px solid #eee' }}>
                <span style={{ fontSize: '14px', fontWeight: '800' }}>{item.name}</span>
                <span style={{ flexShrink: 0, fontSize: '16px', fontWeight: '900', color: '#B81D13' }}>${item.price}</span>
              </div>
            ))}
            <p style={{ margin: '12px 0 0', fontSize: '13px', fontWeight: '800', color: '#444', lineHeight: 1.5 }}>有冇貨最終現場而定，請詢問店員。</p>
          </div>
        </div>
      )}
      {showCodes && (
        <div onClick={() => setShowCodes(false)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(17,17,17,0.62)', zIndex: 2600, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '28px 12px', overflowY: 'auto' }}>
          <div onClick={(e) => e.stopPropagation()} className="modal-sheet" role="dialog" aria-modal="true" aria-label="貨品代碼" style={{ width: '100%', maxWidth: '480px', backgroundColor: '#fff', borderRadius: '24px', padding: '20px 16px', color: '#111', position: 'relative', border: '3px solid #111' }}>
            <button
              type="button"
              className="modal-close"
              aria-label="關閉貨品代碼"
              onClick={() => setShowCodes(false)}
              style={{ position: 'absolute', top: '12px', right: '12px', width: '44px', height: '44px', borderRadius: '50%', border: '2px solid #111', backgroundColor: '#fff', color: '#111', fontSize: '22px', fontWeight: '900', lineHeight: 1, cursor: 'pointer' }}
            >
              ×
            </button>
            <h3 style={{ margin: '0 52px 12px 0', fontSize: '18px', fontWeight: '900', color: '#3F4A2E' }}>貨品代碼</h3>
            {!codeUnlocked ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (codePassword === '0407') {
                    setCodeUnlocked(true);
                    setCodePasswordWrong(false);
                  } else {
                    setCodePasswordWrong(true);
                  }
                }}
              >
                <p style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: '700', color: '#444' }}>請輸入密碼先睇到代碼。</p>
                <input
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  value={codePassword}
                  onChange={(e) => { setCodePassword(e.target.value); setCodePasswordWrong(false); }}
                  placeholder="密碼"
                  style={{ ...inputStyle, marginBottom: '8px' }}
                />
                {codePasswordWrong && <p style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: '800', color: '#B91C1C' }}>密碼不正確</p>}
                <button type="submit" className="modal-press" style={{ display: 'block', width: '100%', minHeight: '44px', padding: '12px', border: 'none', borderRadius: '30px', backgroundColor: '#111', color: '#fff', fontWeight: 900, fontSize: '15px', cursor: 'pointer' }}>
                  進入
                </button>
              </form>
            ) : (
            <>
            <button
              type="button"
              className="modal-press"
              onClick={() => {
                const text = productCodeText();
                const legacyOk = copyPlainText(text);
                const finish = (ok: boolean) => setCodeCopyState(ok ? 'copied' : 'failed');
                if (navigator.clipboard?.writeText) {
                  navigator.clipboard.writeText(text).then(() => finish(true)).catch(() => finish(legacyOk));
                } else {
                  finish(legacyOk);
                }
              }}
              style={{ display: 'block', width: '100%', minHeight: '44px', marginBottom: '12px', padding: '12px', border: 'none', borderRadius: '30px', backgroundColor: '#111', color: '#fff', fontWeight: 900, fontSize: '15px', cursor: 'pointer' }}
            >
              {codeCopyState === 'copied' ? '已複製全部代碼' : '一鍵複製全部代碼'}
            </button>
            {codeCopyState === 'failed' && (
              <textarea readOnly value={productCodeText()} style={{ width: '100%', height: '120px', marginBottom: '12px', fontSize: '12px', padding: '8px', borderRadius: '8px', border: '1px solid #ccc' }} />
            )}
            {PRODUCT_CODES.map((item, index) => {
              const showGroup = index === 0 || item.group !== PRODUCT_CODES[index - 1].group;
              return (
                <div key={item.name}>
                  {showGroup && <div style={{ margin: index === 0 ? '0 0 8px' : '12px 0 8px', fontSize: '13px', fontWeight: '900', color: '#3F4A2E' }}>{item.group}</div>}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '8px', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #eee', fontSize: '13px' }}>
                    <span style={{ fontWeight: '700' }}>{item.name}</span>
                    <span style={{ fontWeight: '900', color: '#111' }}>{item.code}</span>
                    <span style={{ fontWeight: '900', color: '#3F4A2E', minWidth: '42px', textAlign: 'right' }}>${item.price}</span>
                  </div>
                </div>
              );
            })}
            </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// STYLES
const announcementStyle: any = { backgroundColor: '#FFF9E6', border: '1.5px solid #FFCC00', borderRadius: '14px', padding: '12px 14px', marginBottom: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', color: '#000' };
const fabLeftStyle: any = { position: 'absolute', left: '10px', top: '12px', padding: '10px 12px', borderRadius: '20px', backgroundColor: '#fff', color: '#DD6B20', fontWeight: '900', border: '2.5px solid #DD6B20', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 1100, fontSize: '11px', cursor: 'pointer' };
const fabQrStyle: any = { position: 'absolute', left: '10px', top: '58px', padding: '10px 12px', borderRadius: '20px', backgroundColor: '#fff', color: '#1E3A8A', fontWeight: '900', border: '2.5px solid #1E3A8A', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 1100, fontSize: '11px', cursor: 'pointer', whiteSpace: 'nowrap' };
const fabCenterStyle: any = { position: 'absolute', left: '50%', top: '12px', transform: 'translateX(-50%)', padding: '10px 12px', borderRadius: '20px', backgroundColor: '#fff', color: '#B81D13', fontWeight: '900', border: '2.5px solid #B81D13', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 1100, fontSize: '11px', cursor: 'pointer', whiteSpace: 'nowrap' };
const fabRightStyle: any = { position: 'absolute', right: '10px', top: '12px', padding: '10px 12px', borderRadius: '20px', backgroundColor: '#fff', color: '#77815C', fontWeight: '900', border: '2.5px solid #77815C', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 1100, fontSize: '11px', cursor: 'pointer' };
const STORE_STOCK = [
  { name: '白色膠紙座連防塵蓋', price: 68 },
  { name: '灰色膠紙座連防塵蓋', price: 68 },
  { name: '粉紅膠紙座連防塵蓋', price: 88 },
  { name: '冰藍膠紙座連防塵蓋', price: 88 },
  { name: '青苹果绿膠紙座連防塵蓋', price: 88 },
  { name: '「夠鐘返工資訊站」電子屏幕', price: 330 },
  { name: '叫人鐘 (正常版)', price: 78 },
  { name: '叫人鐘 (中指版)', price: 78 },
  { name: '收聲先鎖匙扣', price: 78 },
  { name: 'emo人員 (RN)', price: 38 },
  { name: 'emo人員 (APN)', price: 38 },
  { name: '不想上班', price: 28 }
];
const formCardStyle: any = { backgroundColor: '#fff', padding: '25px', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)', color: '#000' };
const inputStyle: any = { width: '100%', padding: '12px', borderRadius: '10px', border: '2px solid #ddd', fontSize: '16px', marginBottom: '8px' };

// 🔘 升級：低調而有質感的 3D 加減按鈕樣式
const btnStyle: any = { 
  width: '32px', 
  height: '32px', 
  borderRadius: '10px', 
  border: '1px solid #dcdcdc', 
  backgroundColor: '#f8f9fa', 
  fontWeight: 'bold', 
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#444'
};

const footerStyle: any = { position: 'fixed', bottom: '0', left: '0', width: '100%', backgroundColor: '#fff', padding: '8px 12px 10px', borderTop: '3px solid #111', display: 'flex', justifyContent: 'center', zIndex: 1000, boxShadow: '0 -8px 24px rgba(17,17,17,0.12)' };
const clearBtnStyle: any = { minHeight: '44px', padding: '8px 12px', color: '#991B1B', border: '2px solid #DC2626', borderRadius: '12px', fontSize: '13px', fontWeight: 900, cursor: 'pointer', backgroundColor: '#fff' };
const paymeBtnStyle: any = { display: 'block', width: '100%', minHeight: '44px', padding: '12px', backgroundColor: '#FF002B', color: '#fff', textDecoration: 'none', borderRadius: '30px', textAlign: 'center', fontWeight: '900', fontSize: '15px', boxShadow: '0 3px 10px rgba(255, 0, 43, 0.25)' };
const paymeBtnDisabledStyle: any = { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: '44px', padding: '12px', backgroundColor: '#e0e0e0', color: '#333', borderRadius: '30px', textAlign: 'center', fontWeight: '900', fontSize: '13px', lineHeight: 1.4 };
const capNoticeStyle: any = { backgroundColor: '#FEF08A', padding: '14px 16px', borderRadius: '16px', marginBottom: '16px', border: '3px solid #DC2626', textAlign: 'center', width: '95%', maxWidth: '380px', boxShadow: '0 6px 20px rgba(0,0,0,0.15)', color: '#000' };
const orderDraftStyle: any = { backgroundColor: '#fff', padding: '15px', width: '95%', maxWidth: '380px', border: '4px solid #77815C', color: '#000' };
const orderHeaderStyle: any = { borderBottom: '2px solid #77815C', paddingBottom: '8px', marginBottom: '10px', textAlign: 'center' };
const orderInfoBoxStyle: any = { fontSize: '12px', marginBottom: '10px', lineHeight: '1.4', backgroundColor: '#f9f9f9', padding: '10px', borderRadius: '8px' };
const addressPreviewStyle: any = { fontSize: '11px', backgroundColor: '#fff', padding: '4px', borderRadius: '4px', border: '1px solid #f0f0f0', display: 'block', marginTop: '4px' };
const orderTotalAreaStyle: any = { borderTop: '2px dashed #eee', marginTop: '10px', paddingTop: '8px', textAlign: 'right' };
const quoteAreaStyle: any = { marginTop: '10px', padding: '8px 5px', borderTop: '1px solid #eee', fontSize: '12px', color: '#3F4A2E', fontWeight: 'bold', textAlign: 'center' };
const agreementBoxStyle: any = { width: '95%', maxWidth: '380px', marginTop: '20px', padding: '18px', backgroundColor: '#FFF9E6', borderRadius: '16px', border: '2px solid #FFCC00' };
const igLinkBtnStyle: any = { flex: 1, padding: '10px', borderRadius: '12px', background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)', color: '#fff', textDecoration: 'none', fontSize: '12px', fontWeight: 'bold', textAlign: 'center' };
const privacyNoticeStyle: any = { fontSize: '11px', color: '#666', marginBottom: '10px' };

// COMPONENTS
function PreviewAdd({ count, onAdd, onSub, label, addText, compact, roomy }: any) {
  const stop = (e: any) => e.stopPropagation();
  const press = roomy ? undefined : 'btn-3d';
  if (!count) {
    return (
      <button
        type="button"
        className={press}
        onClick={(e) => { stop(e); onAdd(); }}
        style={{
          marginTop: compact ? '4px' : '8px',
          width: '100%',
          minHeight: compact ? undefined : '44px',
          padding: compact ? '5px 2px' : '10px',
          borderRadius: compact ? '8px' : '12px',
          border: '1px solid #3F4A2E',
          backgroundColor: '#3F4A2E',
          color: '#fff',
          fontSize: compact ? '11px' : '14px',
          fontWeight: '900',
          cursor: 'pointer',
          lineHeight: 1.2
        }}
      >
        {label ? `${label} 加入` : (addText || '加入')}
      </button>
    );
  }
  const step = roomy ? '44px' : compact ? '26px' : '28px';
  return (
    <div onClick={stop} style={{ marginTop: compact ? '4px' : '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: roomy ? '8px' : '4px', width: '100%' }}>
      <button type="button" className={press} aria-label="減少" onClick={onSub} style={{ ...btnStyle, width: step, height: step, fontSize: roomy ? '16px' : '14px', flex: '0 0 auto' }}>-</button>
      <span style={{ fontSize: compact ? '12px' : '15px', fontWeight: '900', color: '#3F4A2E', flex: 1, textAlign: 'center' }}>{label ? `${label} ${count}` : count}</span>
      <button type="button" className={press} aria-label="增加" onClick={onAdd} style={{ ...btnStyle, width: step, height: step, fontSize: roomy ? '16px' : '14px', flex: '0 0 auto' }}>+</button>
    </div>
  );
}

function CatalogTitle({ children }: any) {
  return (
    <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 900, color: '#111', backgroundColor: '#fff', display: 'inline-block', padding: '6px 12px', borderRadius: '999px', border: '2.5px solid #111', boxShadow: '0 3px 0 #111' }}>
      {children}
    </h3>
  );
}

function SwipePhotos({ photos, title }: { photos: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const show = (next: number) => setIndex((next + photos.length) % photos.length);

  return (
    <div>
      <div
        style={{ touchAction: 'pan-y', position: 'relative', backgroundColor: '#F3F4F6' }}
        onPointerDown={(event) => {
          startX.current = event.clientX;
          swiped.current = false;
        }}
        onPointerUp={(event) => {
          if (startX.current == null) return;
          const dx = event.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) < 40) return;
          swiped.current = true;
          show(index + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          startX.current = null;
        }}
      >
        <button
          type="button"
          className="product-photo"
          aria-label={`${title}，第 ${index + 1} 張，撳吓睇大圖，左右掃轉相`}
          onClick={() => {
            if (swiped.current) {
              swiped.current = false;
              return;
            }
            openPhotoPreview(photos[index], title);
          }}
        >
          <img src={photos[index]} alt="" decoding="async" style={{ width: '100%', height: 'auto', display: 'block', backgroundColor: '#F3F4F6' }} />
        </button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', padding: '4px 0 0' }}>
        {photos.map((photo, photoIndex) => (
          <button
            key={photo}
            type="button"
            aria-label={`${title} 第 ${photoIndex + 1} 張`}
            aria-pressed={photoIndex === index}
            onClick={() => setIndex(photoIndex)}
            style={{ width: '44px', height: '44px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <span style={{ width: photoIndex === index ? '18px' : '8px', height: '8px', borderRadius: '999px', backgroundColor: photoIndex === index ? '#111' : '#C5CBB8', display: 'block' }} />
          </button>
        ))}
      </div>
    </div>
  );
}

function ShowcaseCardMini({ id, img, title, price, actions, countOf, onAdd, onSub }: any) { 
  return ( 
    <div id={id} style={{ borderRadius: '12px', boxShadow: '0 3px 0 #111' }}>
    <div 
      className="product-card"
      style={{ 
        backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', textAlign: 'center', border: '2px solid #111'
      }}
    >
      <button type="button" className="product-photo" aria-label={`${title}，撳吓睇大圖`} onClick={() => openPhotoPreview(img, title)}>
        <img src={img} alt="" loading="lazy" decoding="async" style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', display: 'block' }} />
      </button>
      <div style={{ padding: '8px' }}>
        <div style={{ fontSize: '13px', fontWeight: 900, color: '#111', lineHeight: 1.3 }}>{title}</div>
        <div style={{ fontSize: '13px', color: '#3F4A2E', fontWeight: 900, marginTop: '2px' }}>{price}</div>
        {actions?.map((action: any) => (
          <PreviewAdd key={action.key} label={action.label} count={countOf(action.key)} onAdd={() => onAdd(action.key)} onSub={() => onSub(action.key)} />
        ))}
      </div>
    </div>
    </div> 
  ); 
}

function ColorShowcaseMini({ id, img, title, sub, price, count, onAdd, onSub }: any) {
  return (
    <div
      id={id}
      style={{
        backgroundColor: '#fff', borderRadius: '8px', overflow: 'hidden', textAlign: 'center', border: '2px solid #111'
      }}
    >
      <button type="button" className="product-photo" aria-label={`${title}，撳吓睇大圖`} onClick={() => openPhotoPreview(img, title)}>
        <img src={img} alt="" loading="lazy" decoding="async" style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', display: 'block' }} />
      </button>
      <div style={{ padding: '4px 4px 8px', fontSize: '10px', color: '#111', fontWeight: 900, lineHeight: 1.3 }}>
        {title}
        {price && <span style={{ display: 'block', fontSize: '12px', color: price === '$58' ? '#3F4A2E' : '#B91C1C', fontWeight: '900', marginTop: '2px' }}>{price}</span>}
        {sub && <span style={{ fontSize: '9px', color: '#3F4A2E', display: 'block' }}>({sub})</span>}
        {onAdd && <PreviewAdd compact count={count} onAdd={onAdd} onSub={onSub} />}
      </div>
    </div>
  );
}

function PhotoLightbox({ src, title, onClose }: any) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: '#1a1a1a', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '440px' }}>
        <img src={src} alt={title} style={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', display: 'block', backgroundColor: '#fff', borderRadius: '16px' }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: '10px' }}>
          <span style={{ color: '#fff', fontWeight: '900', fontSize: '15px' }}>{title}</span>
          <button type="button" onClick={onClose} style={{ border: 'none', backgroundColor: '#fff', color: '#111', borderRadius: '20px', padding: '8px 14px', fontWeight: '900', cursor: 'pointer' }}>關閉</button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, badge, badgeColor, action, children }: any) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '15px' }}>
        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '900', color: '#3F4A2E' }}>{title}</h3>
        {action}
        {badge && (
          <span style={{ backgroundColor: badgeColor || '#2E7D32', color: '#fff', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function Row({ name, count, onAdd, onSub }: any) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
      <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>{name}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button type="button" onClick={onSub} className="btn-3d" style={btnStyle}>-</button>
        <span style={{ fontSize: '15px', fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>{count}</span>
        <button type="button" onClick={onAdd} className="btn-3d" style={btnStyle}>+</button>
      </div>
    </div>
  );
}

function AddonCoverPicker({ items, tapeCount, coverColors, open, onToggle, onDelta, onReset }: any) {
  const addonQty = Math.max(0, Math.floor(Number(items.coverAddon) || 0));
  if (addonQty <= 0) return null;
  const defaults = defaultCoverColors(items, addonQty);
  const colors = coverColors == null ? defaults : normalizeCoverColors(coverColors, addonQty);
  const isDefault = coverColors == null || sameCoverMap(colors, defaults);
  const assigned = coverSum(colors);
  const unassigned = addonQty - assigned;
  const summary = assigned === 0
    ? '顏色未揀'
    : `${isDefault ? '跟座身：' : ''}${coverColorText(colors, addonQty, false)}`;

  return (
    <div style={{ backgroundColor: '#F4F6F0', borderRadius: '12px', padding: '10px 12px', margin: '0 0 10px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '14px', fontWeight: '900' }}>已加購 {addonQty} 隻防塵蓋</div>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#3f4a2e', lineHeight: 1.4 }}>{summary}</div>
          {tapeCount > 0 && tapeCount !== addonQty && (
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#666', lineHeight: 1.4 }}>
              膠紙座有 {tapeCount} 個，蓋有 {addonQty} 隻
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggle}
          style={{ padding: '6px 10px', borderRadius: '8px', border: '2px solid #77815C', backgroundColor: open ? '#77815C' : '#fff', color: open ? '#fff' : '#3f4a2e', fontWeight: 900, fontSize: '12px', cursor: 'pointer', flexShrink: 0 }}
        >
          {open ? '收起' : isDefault ? '轉色' : '改顏色'}
        </button>
      </div>
      {open && (
        <div style={{ marginTop: '10px' }}>
          <div style={{ padding: '8px 10px', borderRadius: '10px', backgroundColor: '#fff', fontSize: '12px', fontWeight: '800', color: '#3f4a2e', lineHeight: 1.45 }}>
            {unassigned > 0 ? `未分配 ×${unassigned}，撳加號就用呢隻。` : '撳加號會由數量最多嗰隻色借一隻過嚟。'}
          </div>
          {!isDefault && (
            <button type="button" onClick={onReset} style={{ marginTop: '8px', padding: '8px 12px', borderRadius: '8px', border: '1px solid #77815C', backgroundColor: '#fff', color: '#3f4a2e', fontWeight: 900, fontSize: '12px', cursor: 'pointer' }}>
              全部跟座身
            </button>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 10px', marginTop: '8px' }}>
            {TAPE_COLORS.map((color) => {
              const count = colors[color.key] || 0;
              const canAdd = unassigned > 0 || TAPE_COLORS.some((other) => other.key !== color.key && (colors[other.key] || 0) > 0);
              return (
                <div key={color.key} style={{ minWidth: 0, paddingBottom: '6px', borderBottom: '1px solid #e3e8d8' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '800', marginBottom: '4px' }}>
                    <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: color.swatch, border: '1px solid rgba(0,0,0,0.25)', flexShrink: 0 }} />
                    {color.label}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                    <button type="button" aria-label={`減少${color.label}防塵蓋`} disabled={count <= 0} onClick={() => onDelta(color.key, -1)} className="btn-3d" style={{ ...btnStyle, width: '28px', height: '28px', opacity: count <= 0 ? 0.35 : 1 }}>-</button>
                    <span style={{ minWidth: '16px', textAlign: 'center', fontWeight: '900', fontSize: '14px' }}>{count}</span>
                    <button type="button" aria-label={`增加${color.label}防塵蓋`} disabled={!canAdd} onClick={() => onDelta(color.key, 1)} className="btn-3d" style={{ ...btnStyle, width: '28px', height: '28px', opacity: canAdd ? 1 : 0.35 }}>+</button>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Radio({ label, active, onClick }: any) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className="ship-choice"
      onClick={onClick}
      style={{
        padding: '8px 14px',
        minHeight: '44px',
        borderRadius: '20px',
        border: active ? '2px solid #3F4A2E' : '2px solid #111',
        backgroundColor: active ? '#3F4A2E' : '#fff',
        color: active ? '#fff' : '#111',
        fontSize: '13px',
        fontWeight: 900,
        cursor: 'pointer'
      }}
    >
      {label}
    </button>
  );
}
