/**
 * 1318내신닷컴 - 장바구니 저장 / 구매(보관함) / 구매자 전용 다운로드
 * - 결제(PG) 연동 전: 일반 회원은 구매할 수 없고, 관리자만 '테스트 구매'가 됩니다.
 * - 구매 기록은 DB(purchases)에 저장되고, 파일은 구매자에게만 임시 링크로 제공됩니다.
 */
const CART_STORAGE_KEY = 'cart_ids_v1';
const UNIT_SET_PRICE = 9000;
const UNIT_SET_ID_RE = /^(p_(?:v?mid\d+_(?:no|jh|pym|phs)_\d+_\d+|sci\d+_\d{2}))(?:_s([1-4]))?$/;
const MID1_SCI_SERIES = [
  {
    key: 'sem1',
    setId: 'p_mid1_sci_all',
    itemRe: /^p_mid1_sci_(0[1-9]|1[0-9]|2[0-7])$/,
    count: 27,
    setPrice: 51800,
    origSum: 64800,
    saveAmt: 13000,
    storagePrefix: 'mid1_sci_1',
    label: '중1-1 과학 27편 전체 완결 세트',
    shortLabel: '27편 전체 세트',
    badgeLabel: '27편 세트 할인',
    unitRange: '1~4단원 전 범위(01~27편)',
    subtitle: '2022 개정 중1-1 과학 1~4단원 전 범위'
  },
  {
    key: 'sem2',
    setId: 'p_mid1_2_sci_all',
    itemRe: /^p_mid1_2_sci_(0[1-9]|1[0-9]|2[0-4])$/,
    count: 24,
    setPrice: 46000,
    origSum: 57600,
    saveAmt: 11600,
    storagePrefix: 'mid1_sci_2',
    label: '중1-2 과학 24편 전체 완결 세트',
    shortLabel: '24편 전체 세트',
    badgeLabel: '24편 세트 할인',
    unitRange: '5~7단원 전 범위(01~24편)',
    subtitle: '2022 개정 중1-2 과학 5~7단원 전 범위'
  },
  {
    key: 'mid2_sem1',
    setId: 'p_mid2_1_sci_all',
    itemRe: /^p_mid2_1_sci_(0[1-9]|[12][0-9]|30)$/,
    count: 30,
    setPrice: 57600,
    origSum: 72000,
    saveAmt: 14400,
    storagePrefix: 'mid2_sci_1',
    label: '중2-1 과학 30편 전체 완결 세트',
    shortLabel: '30편 전체 세트',
    badgeLabel: '30편 세트 할인',
    unitRange: '1~4단원 전 범위(01~30편)',
    subtitle: '2022 개정 중2-1 과학 1~4단원 전 범위'
  },
  {
    key: 'mid2_sem2',
    setId: 'p_mid2_2_sci_all',
    itemRe: /^p_mid2_2_sci_(0[1-9]|[12][0-9]|30)$/,
    count: 30,
    setPrice: 57600,
    origSum: 72000,
    saveAmt: 14400,
    storagePrefix: 'mid2_sci_2',
    label: '중2-2 과학 30편 전체 완결 세트',
    shortLabel: '30편 전체 세트',
    badgeLabel: '30편 세트 할인',
    unitRange: '5~8단원 전 범위(01~30편)',
    subtitle: '2022 개정 중2-2 과학 5~8단원 전 범위'
  },
  {
    key: 'pol_kor_100',
    setId: 'p_pol_kor_all',
    itemRe: /^p_pol_kor_(00[1-9]|0[1-9]\d|100)$/,
    count: 100,
    setPrice: 192000,
    origSum: 240000,
    saveAmt: 48000,
    storagePrefix: 'police_kor_2028',
    label: '2028 경찰대학 국어 100회 전체 완결 세트',
    shortLabel: '100회 전체 세트',
    badgeLabel: '100회 세트 할인',
    unitRange: '실전 모의고사 1~100회 전 범위',
    subtitle: '2028 경찰대학 국어 실전 모의고사 100선 & 초정밀 해설'
  },
  {
    key: 'pol_eng_100',
    setId: 'p_pol_eng_all',
    itemRe: /^p_pol_eng_(00[1-9]|0[1-9]\d|100)$/,
    count: 100,
    setPrice: 192000,
    origSum: 240000,
    saveAmt: 48000,
    storagePrefix: 'police_eng_2028',
    label: '2028 경찰대학 영어 100회 전체 완결 세트',
    shortLabel: '100회 전체 세트',
    badgeLabel: '100회 세트 할인',
    unitRange: '실전 모의고사 1~100회 전 범위',
    subtitle: '2028 경찰대학 영어 실전 모의고사 100선 & 초정밀 해설'
  },
  {
    key: 'acad_kor_100',
    setId: 'p_acad_kor_all',
    itemRe: /^p_acad_kor_(00[1-9]|0[1-9]\d|100)$/,
    count: 100,
    setPrice: 192000,
    origSum: 240000,
    saveAmt: 48000,
    storagePrefix: 'academy_kor_2028',
    label: '2028 사관학교 국어 100회 전체 완결 세트',
    shortLabel: '100회 전체 세트',
    badgeLabel: '100회 세트 할인',
    unitRange: '실전 모의고사 1~100회 전 범위',
    subtitle: '2028 사관학교 국어 실전 모의고사 100선 & 초정밀 해설'
  }
];
const MID1_SCI_SET_ID = 'p_mid1_sci_all';
const MID1_SCI_SET_PRICE = 51800;
let cartRestored = false;

function getMid1SciSeriesByItem(id) {
  const s = String(id || '');
  return MID1_SCI_SERIES.find(ser => ser.itemRe.test(s)) || null;
}

function getMid1SciSeriesBySet(id) {
  const s = String(id || '');
  return MID1_SCI_SERIES.find(ser => ser.setId === s) || null;
}

function getMid1SciSeriesByKey(key) {
  return MID1_SCI_SERIES.find(ser => ser.key === key) || null;
}

function isMid1SciItem(id) {
  return !!getMid1SciSeriesByItem(id);
}

function hasPurchasedProduct(productId) {
  const pid = String(productId || '');
  const list = (typeof appState !== 'undefined' && Array.isArray(appState.purchasedProducts))
    ? appState.purchasedProducts
    : [];
  if (list.includes(pid)) return true;
  const ser = getMid1SciSeriesByItem(pid);
  if (ser && list.includes(ser.setId)) return true;
  return false;
}

function addMid1SciSeriesSetToCart(seriesKey, buyImmediately = false, event = null) {
  if (event && event.stopPropagation) event.stopPropagation();
  const ser = getMid1SciSeriesByKey(seriesKey);
  if (!ser) return;
  const fullSet = (typeof MOCK_PRODUCTS !== 'undefined')
    ? MOCK_PRODUCTS.find(p => p.id === ser.setId)
    : null;
  if (!fullSet) {
    if (typeof showToast === 'function') showToast(`${ser.label} 상품이 아직 준비되지 않았습니다.`, 'info');
    return;
  }
  const hasPartials = appState.cart.some(c => ser.itemRe.test(String(c.id || '')));
  const exists = appState.cart.find(c => c.id === ser.setId);
  if (!exists) {
    appState.cart.push({ ...fullSet, qty: 1 });
  }
  updateCartBadge();
  if (typeof renderCartDrawer === 'function') renderCartDrawer();
  if (typeof showToast === 'function') {
    const pStr = ser.setPrice.toLocaleString();
    if (exists) {
      showToast(`이미 ${ser.count}편 전체 완결 합본이 장바구니에 담겨 있습니다.`, 'info');
    } else if (hasPartials) {
      showToast(`${ser.count}편 전체 합본(20% 할인 ${pStr}원)을 담았습니다. 중복 단품은 장바구니에서 정리해주세요.`, 'success');
    } else {
      showToast(`${ser.label} (20% 할인 ${pStr}원)이 장바구니에 담겼습니다.`, 'success');
    }
  }
  if (buyImmediately && typeof toggleCartDrawer === 'function') {
    toggleCartDrawer(true);
  }
}

function addMid1SciFullSetToCart(buyImmediately = false, event = null) {
  return addMid1SciSeriesSetToCart('sem1', buyImmediately, event);
}

async function loadUnlockedProductViewer(productId) {
  const host = document.getElementById('unlockedViewerHost');
  const btn = document.getElementById('btnLoadUnlocked');
  const client = authState && authState.client;
  if (!client || !authState.user) {
    if (typeof showToast === 'function') showToast('로그인이 필요합니다.', 'info');
    return;
  }
  if (!host) return;
  if (btn) {
    btn.disabled = true;
    btn.textContent = '불러오는 중...';
  }
  host.classList.remove('hidden');
  host.innerHTML = '<div class="py-12 text-center text-sm font-bold text-slate-500">전체 본문/PDF를 안전하게 불러오는 중입니다...</div>';

  try {
    // 관리자 + 단품 HTML 전체본이 있는 경우 우선 HTML 전체본 열람
    const isAdmin = typeof isAdminUser === 'function' && isAdminUser();
    const itemSeries = getMid1SciSeriesByItem(productId);
    const setSeries = getMid1SciSeriesBySet(productId);
    const anySeries = itemSeries || setSeries;
    if (isAdmin && itemSeries && String(itemSeries.storagePrefix || '').startsWith('mid')) {
      const htmlPath = `${itemSeries.storagePrefix}/${productId}_full.html`;
      const { data: signedHtml, error: shErr } = await client.storage
        .from('materials')
        .createSignedUrl(htmlPath, 120);
      if (!shErr && signedHtml && signedHtml.signedUrl) {
        const res = await fetch(signedHtml.signedUrl);
        if (res.ok) {
          const fullHtml = await res.text();
          host.innerHTML = `<iframe id="unlockedHtmlIframe" sandbox="allow-scripts allow-same-origin" class="w-full bg-white border-0" style="height:820px;"></iframe>`;
          const ifr = document.getElementById('unlockedHtmlIframe');
          if (ifr) {
            ifr.onload = () => {
              if (typeof bindSafeIframeAnchors === 'function') bindSafeIframeAnchors(ifr, false);
            };
            ifr.srcdoc = fullHtml;
          }
          if (btn) {
            btn.textContent = '전체 열람 중';
            btn.disabled = true;
          }
          return;
        }
      }
    }

    // 구매자(및 합본 PDF)는 get_download_path -> signed PDF Blob 뷰어
    let filePath = null;
    if (itemSeries && !appState.purchasedProducts.includes(productId) && appState.purchasedProducts.includes(itemSeries.setId)) {
      const { data, error } = await client.rpc('get_download_path', { p_product_id: itemSeries.setId });
      if (!error) {
        const row = Array.isArray(data) ? data[0] : data;
        filePath = row && row.file_path ? row.file_path : null;
      }
    }
    if (!filePath) {
      const { data, error } = await client.rpc('get_download_path', { p_product_id: productId });
      if (error) throw new Error(error.message);
      const row = Array.isArray(data) ? data[0] : data;
      filePath = row && row.file_path ? row.file_path : null;
    }
    if (!filePath && isAdmin && anySeries) {
      filePath = `${anySeries.storagePrefix}/${productId}.pdf`;
    }
    if (!filePath) throw new Error('구매 내역 또는 등록된 파일이 없습니다.');

    const { data: signed, error: sErr } = await client.storage
      .from('materials')
      .createSignedUrl(filePath, 120);
    if (sErr) throw new Error(sErr.message);

    const res = await fetch(signed.signedUrl);
    if (!res.ok) throw new Error('파일 요청 실패 (' + res.status + ')');
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    host.innerHTML = `<iframe src="${blobUrl}" title="전체 PDF 뷰어" class="w-full bg-slate-100 border-0" style="height:820px;"></iframe>`;
    if (btn) {
      btn.textContent = '전체 열람 중';
      btn.disabled = true;
    }
  } catch (e) {
    console.error('전체 열람 로드 실패:', e && e.message ? e.message : e);
    host.innerHTML = `<div class="p-6 text-center text-sm text-rose-600 font-bold">전체 열람을 불러오지 못했습니다: ${e && e.message ? e.message : e}</div>`;
    if (btn) {
      btn.disabled = false;
      btn.textContent = '전체 본문 열람하기';
    }
  }
}

function getUnitSetBaseId(id) {
  const m = String(id || '').match(UNIT_SET_ID_RE);
  return m ? m[1] : null;
}

function getUnitSetOrder(id) {
  const m = String(id || '').match(UNIT_SET_ID_RE);
  if (!m) return 99;
  return m[2] ? Number(m[2]) : 0;
}

function getUnitSetStageLabel(id) {
  const ord = getUnitSetOrder(id);
  if (ord === 0) return '개념서';
  if (ord === 1) return '1단계 피드백';
  if (ord === 2) return '2단계 적용학습';
  if (ord === 3) return '3단계 심화학습';
  if (ord === 4) return '4단계 실전학습';
  return '';
}

function getUnitSetProducts(baseId) {
  if (!baseId || typeof MOCK_PRODUCTS === 'undefined') return [];
  const ids = [baseId, `${baseId}_s1`, `${baseId}_s2`, `${baseId}_s3`, `${baseId}_s4`];
  const found = ids.map(id => MOCK_PRODUCTS.find(p => p.id === id)).filter(Boolean);
  return found.length === 5 ? found : [];
}

function computeCartPricing(items) {
  const list = Array.isArray(items) ? items : [];
  let rawOriginal = 0;
  let rawPrice = 0;
  const groups = {};
  const itemPrices = {};

  list.forEach(item => {
    const price = Number(item.price) || 0;
    const orig = item.originalPrice != null ? Number(item.originalPrice) : price;
    rawOriginal += orig;
    rawPrice += price;
    itemPrices[item.id] = price;
    const baseId = getUnitSetBaseId(item.id);
    if (baseId) {
      if (!groups[baseId]) groups[baseId] = {};
      groups[baseId][getUnitSetOrder(item.id)] = item;
    }
  });

  let setCount = 0;
  let setDiscount = 0;
  const setBaseIds = [];

  Object.keys(groups).forEach(baseId => {
    const g = groups[baseId];
    if (g[0] && g[1] && g[2] && g[3] && g[4]) {
      const sum5 = [0, 1, 2, 3, 4].reduce((acc, k) => acc + (Number(g[k].price) || 0), 0);
      const disc = Math.max(0, sum5 - UNIT_SET_PRICE);
      setCount += 1;
      setDiscount += disc;
      setBaseIds.push(baseId);
      const each = Math.floor(UNIT_SET_PRICE / 5);
      const rem = UNIT_SET_PRICE - each * 5;
      [0, 1, 2, 3, 4].forEach(k => {
        itemPrices[g[k].id] = each + (k === 0 ? rem : 0);
      });
    }
  });

  // 중1-1(27편 -> 51,800원) / 중1-2(24편 -> 46,000원) / 중2-1·중2-2(30편 -> 57,600원) 과학 전편 장바구니 자동 20% 할인
  const sciSeriesApplied = [];
  let sci27SetApplied = false;
  let sci27Discount = 0;
  MID1_SCI_SERIES.forEach(ser => {
    const serItems = list.filter(it => ser.itemRe.test(String(it.id || '')));
    const uniqueIds = new Set(serItems.map(it => it.id));
    if (uniqueIds.size === ser.count) {
      const sumAll = serItems.reduce((acc, it) => acc + (Number(it.price) || 0), 0);
      const disc = Math.max(0, sumAll - ser.setPrice);
      if (disc > 0) {
        setDiscount += disc;
        const each = Math.floor(ser.setPrice / ser.count);
        const rem = ser.setPrice - each * ser.count;
        serItems.forEach((it, idx) => {
          itemPrices[it.id] = each + (idx === 0 ? rem : 0);
        });
        sciSeriesApplied.push({
          key: ser.key,
          label: ser.label,
          badgeLabel: ser.badgeLabel,
          count: ser.count,
          discount: disc
        });
        if (ser.key === 'sem1') {
          sci27SetApplied = true;
          sci27Discount = disc;
        }
      }
    }
  });

  const finalTotal = rawPrice - setDiscount;
  return {
    rawOriginal,
    rawPrice,
    setCount,
    setDiscount,
    setBaseIds,
    sciSeriesApplied,
    sci27SetApplied,
    sci27Discount,
    finalTotal,
    itemPrices
  };
}

function addUnitSetToCart(baseId, buyImmediately = false, event = null) {
  if (event && event.stopPropagation) event.stopPropagation();
  const setItems = getUnitSetProducts(baseId);
  if (setItems.length !== 5) {
    if (typeof showToast === 'function') showToast('이 소단원의 5종 세트 자료가 아직 모두 준비되지 않았습니다.', 'info');
    return;
  }
  let added = 0;
  setItems.forEach(prod => {
    if (!appState.cart.find(c => c.id === prod.id)) {
      appState.cart.push({ ...prod, qty: 1 });
      added += 1;
    }
  });
  updateCartBadge();
  if (typeof renderCartDrawer === 'function') renderCartDrawer();
  if (typeof showToast === 'function') {
    showToast(
      added > 0
        ? '5종 완성 세트 (개념서 + 1~4단계 · 20% 할인 9,000원)가 장바구니에 담겼습니다.'
        : '이미 5종 완성 세트가 장바구니에 모두 담겨 있습니다.',
      added > 0 ? 'success' : 'info'
    );
  }
  if (buyImmediately && typeof toggleCartDrawer === 'function') {
    toggleCartDrawer(true);
  }
}

// ==========================================
// 자료 다중 선택 · 일괄 장바구니 담기 / 일괄구매
// ==========================================
const bulkSelectState = { ids: new Set() };

function isBulkSelected(prodId) {
  return bulkSelectState.ids.has(String(prodId || ''));
}

function getBulkSelectedProducts() {
  if (typeof MOCK_PRODUCTS === 'undefined') return [];
  return Array.from(bulkSelectState.ids)
    .map(id => MOCK_PRODUCTS.find(p => p.id === id))
    .filter(Boolean);
}

function toggleBulkSelect(prodId, event = null) {
  if (event && event.stopPropagation) event.stopPropagation();
  const id = String(prodId || '').trim();
  if (!id) return;
  if (bulkSelectState.ids.has(id)) {
    bulkSelectState.ids.delete(id);
  } else {
    bulkSelectState.ids.add(id);
  }
  syncBulkSelectUi();
}

function toggleBulkSelectPage(ids, checked) {
  const list = Array.isArray(ids) ? ids : [];
  list.forEach(rawId => {
    const id = String(rawId || '').trim();
    if (!id) return;
    if (checked) {
      const prod = (typeof MOCK_PRODUCTS !== 'undefined') ? MOCK_PRODUCTS.find(p => p.id === id) : null;
      if (!prod || Number(prod.price) > 0) bulkSelectState.ids.add(id);
    } else {
      bulkSelectState.ids.delete(id);
    }
  });
  syncBulkSelectUi();
}

function clearBulkSelect() {
  bulkSelectState.ids.clear();
  syncBulkSelectUi();
}

function addSelectedToCart(buyImmediately = false) {
  const selected = getBulkSelectedProducts().filter(p => Number(p.price) > 0);
  if (selected.length === 0) {
    if (typeof showToast === 'function') showToast('구매할 자료를 먼저 체크해주세요.', 'info');
    return;
  }
  let added = 0;
  selected.forEach(prod => {
    if (!appState.cart.find(c => c.id === prod.id)) {
      appState.cart.push({ ...prod, qty: 1 });
      added += 1;
    }
  });
  updateCartBadge();
  if (typeof renderCartDrawer === 'function') renderCartDrawer();
  bulkSelectState.ids.clear();
  syncBulkSelectUi();
  if (typeof showToast === 'function') {
    showToast(
      added > 0
        ? `선택한 ${added}개 자료가 장바구니에 담겼습니다.`
        : '선택한 자료가 이미 장바구니에 모두 담겨 있습니다.',
      added > 0 ? 'success' : 'info'
    );
  }
  if (buyImmediately && typeof toggleCartDrawer === 'function') {
    toggleCartDrawer(true);
  }
}

function mkRenderBulkBar(pagePaidIds) {
  const ids = Array.isArray(pagePaidIds) ? pagePaidIds.filter(Boolean) : [];
  if (!ids.length) return '';
  const selected = getBulkSelectedProducts();
  const pricing = computeCartPricing(selected);
  const allChecked = ids.length > 0 && ids.every(id => isBulkSelected(id));
  const encodedIds = ids.map(id => `'${String(id).replace(/'/g, "\\'")}'`).join(',');

  return `
    <div id="mkBulkBar" data-page-ids="${ids.join(',')}"
      class="mb-4 px-4 py-2.5 rounded-2xl border transition flex flex-wrap items-center justify-between gap-2.5 ${selected.length > 0 ? 'bg-[#EEFBFE] border-[#00B0E1]' : 'bg-white border-slate-200'}">
      <div class="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
        <label class="inline-flex items-center gap-2 font-bold text-slate-800 cursor-pointer select-none">
          <input type="checkbox" ${allChecked ? 'checked' : ''}
            onchange="toggleBulkSelectPage([${encodedIds}], this.checked)"
            class="w-4 h-4 accent-[#00B0E1] cursor-pointer rounded-xs">
          <span>이 페이지 전체 선택 (${ids.length}건)</span>
        </label>
        ${selected.length > 0 ? `
          <span class="text-slate-300">|</span>
          <span class="text-xs font-extrabold text-[#1A365D]">
            선택 <span class="text-[#0095C2]">${selected.length}</span>개 · 합계 ${pricing.finalTotal.toLocaleString()}원
          </span>
          ${pricing.setDiscount > 0 ? `<span class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-black">${(pricing.sciSeriesApplied && pricing.sciSeriesApplied.length > 0) ? '세트 할인' : '5종 세트'} -${pricing.setDiscount.toLocaleString()}원 적용</span>` : ''}
        ` : `<span class="text-xs text-slate-400">PDF 옆 네모 칸을 체크해 한 번에 담거나 일괄구매하세요.</span>`}
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        ${selected.length > 0 ? `
          <button type="button" onclick="clearBulkSelect()"
            class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold transition">
            선택 해제
          </button>
        ` : ''}
        <button type="button" onclick="addSelectedToCart(false)" ${selected.length === 0 ? 'disabled' : ''}
          class="px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${selected.length > 0 ? 'bg-white hover:bg-teal-50 border border-teal-500 text-teal-700' : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'}">
          장바구니 담기
        </button>
        <button type="button" onclick="addSelectedToCart(true)" ${selected.length === 0 ? 'disabled' : ''}
          class="px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition ${selected.length > 0 ? 'bg-[#1A365D] hover:bg-[#132a4a] text-white shadow-xs' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}">
          일괄구매${selected.length > 0 ? ` (${pricing.finalTotal.toLocaleString()}원)` : ''}
        </button>
      </div>
    </div>`;
}

function renderBulkActionFloatingBar() {
  if (typeof document === 'undefined') return;
  const page = (typeof appState !== 'undefined' && appState.currentPage) ? appState.currentPage : '';
  const selected = getBulkSelectedProducts().filter(p => Number(p.price) > 0);
  let bar = document.getElementById('bulkActionFloatingBar');

  const show = (page === 'home' || page === 'market') && selected.length > 0;
  if (!show) {
    if (bar) bar.remove();
    return;
  }

  const pricing = computeCartPricing(selected);
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'bulkActionFloatingBar';
    bar.className = 'fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[95vw] w-auto bg-[#1A365D]/95 backdrop-blur-md text-white px-4 sm:px-5 py-3 rounded-2xl shadow-2xl border border-white/15 flex flex-wrap items-center justify-center gap-3';
    document.body.appendChild(bar);
  }

  bar.innerHTML = `
    <div class="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
      <span class="px-2 py-0.5 rounded-full bg-[#00B0E1] text-white text-xs font-black">선택 ${selected.length}개</span>
      <span class="font-extrabold">합계 ${pricing.finalTotal.toLocaleString()}원</span>
      ${pricing.setDiscount > 0 ? `<span class="px-2 py-0.5 rounded-full bg-rose-500/90 text-white text-[10px] font-black">${(pricing.sciSeriesApplied && pricing.sciSeriesApplied.length > 0) ? '세트 할인' : '5종 세트'} -${pricing.setDiscount.toLocaleString()}원 적용</span>` : ''}
    </div>
    <div class="flex items-center gap-1.5">
      <button type="button" onclick="clearBulkSelect()"
        class="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition whitespace-nowrap">
        선택 해제
      </button>
      <button type="button" onclick="addSelectedToCart(false)"
        class="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-[#1A365D] text-xs font-extrabold transition whitespace-nowrap">
        장바구니 담기
      </button>
      <button type="button" onclick="addSelectedToCart(true)"
        class="px-3.5 py-1.5 rounded-lg bg-[#00B0E1] hover:bg-[#0095C2] text-white text-xs font-extrabold transition whitespace-nowrap shadow-xs">
        일괄구매
      </button>
    </div>`;
}

function syncBulkSelectUi() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-bulk-check]').forEach(el => {
    const id = el.getAttribute('data-bulk-check');
    el.checked = isBulkSelected(id);
  });
  document.querySelectorAll('[data-bulk-card]').forEach(el => {
    const id = el.getAttribute('data-bulk-card');
    const selected = isBulkSelected(id);
    if (el.classList && el.classList.toggle) {
      el.classList.toggle('ring-2', selected);
      el.classList.toggle('ring-[#00B0E1]', selected);
      el.classList.toggle('border-[#00B0E1]', selected);
    }
  });
  const topBar = document.getElementById('mkBulkBar');
  if (topBar) {
    const rawIds = topBar.getAttribute('data-page-ids') || '';
    const pageIds = rawIds ? rawIds.split(',').filter(Boolean) : [];
    const wrap = document.createElement('div');
    wrap.innerHTML = mkRenderBulkBar(pageIds);
    if (wrap.firstElementChild) {
      topBar.replaceWith(wrap.firstElementChild);
    }
  }
  renderBulkActionFloatingBar();
}

function saveCartIds() {
  if (!cartRestored) return; // 복원 전에 빈 장바구니로 덮어쓰지 않도록
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(appState.cart.map(c => c.id)));
  } catch (e) { /* 저장소 사용 불가 시 무시 */ }
}

function restoreCartIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    appState.cart = ids
      .map(id => MOCK_PRODUCTS.find(p => p.id === id))
      .filter(Boolean)
      .map(p => ({ ...p, qty: 1 }));
  } catch (e) {
    appState.cart = [];
  }
  cartRestored = true;
  updateCartBadge();
  if (typeof renderCartDrawer === 'function') renderCartDrawer();
}

// 로그인 사용자의 구매 내역을 DB에서 불러옵니다.
async function syncShopState() {
  restoreCartIds();
  const client = authState && authState.client;
  if (!client || !authState.user || catalogState.source !== 'db') {
    appState.purchasedProducts = [];
    return;
  }
  const { data, error } = await client.from('purchases').select('product_id');
  if (error) {
    console.error('구매 내역 불러오기 실패:', error.message);
    appState.purchasedProducts = [];
    return;
  }
  appState.purchasedProducts = (data || []).map(r => r.product_id);
  if (appState.currentPage === 'library') renderApp();
}

function renderLibraryLoginNotice() {
  return `
    <div class="max-w-xl mx-auto px-4 py-20 text-center space-y-3">
      <div class="text-lg font-bold text-slate-800">로그인 후 내 자료 보관함을 볼 수 있습니다.</div>
      <button onclick="toggleAuthModal(true, 'login')" class="px-5 py-2.5 bg-[#1A365D] text-white rounded-xl text-sm font-bold">로그인</button>
    </div>`;
}

async function startCheckout() {
  if (appState.cart.length === 0) {
    alert('장바구니가 비어 있습니다.');
    return;
  }
  if (!authState.client) {
    showToast('로그인 서버가 연결되지 않았습니다.', 'error');
    return;
  }
  if (!authState.user) {
    toggleCartDrawer(false);
    showToast('구매하려면 먼저 로그인해주세요.', 'info');
    toggleAuthModal(true, 'login');
    return;
  }
  if (catalogState.source !== 'db') {
    showToast('아직 구매할 수 있는 자료가 없습니다.', 'info');
    return;
  }
  const isAdmin = authState.profile && authState.profile.role === 'admin';
  if (!isAdmin) {
    alert('결제 기능을 준비 중입니다.\n정식 오픈 후 이용해주세요.');
    return;
  }
  if (!confirm('[관리자 테스트] 실제 결제 없이 구매 처리됩니다. 진행할까요?')) return;

  const client = authState.client;
  const items = appState.cart.filter(c => !appState.purchasedProducts.includes(c.id));
  if (items.length === 0) {
    showToast('이미 모두 구매한 자료입니다.', 'info');
    return;
  }

  try {
    const pricing = computeCartPricing(items);
    const total = pricing.finalTotal;
    const { data: order, error: oErr } = await client
      .from('orders')
      .insert({ user_id: authState.user.id, total_amount: total, status: 'paid', payment_method: 'test' })
      .select('id')
      .single();
    if (oErr) throw new Error(oErr.message);

    const { error: iErr } = await client
      .from('order_items')
      .insert(items.map(i => ({ order_id: order.id, product_id: i.id, price: pricing.itemPrices[i.id] != null ? pricing.itemPrices[i.id] : i.price })));
    if (iErr) throw new Error(iErr.message);

    const { error: pErr } = await client
      .from('purchases')
      .insert(items.map(i => ({ user_id: authState.user.id, product_id: i.id, order_id: order.id })));
    if (pErr) throw new Error(pErr.message);

    appState.cart = [];
    updateCartBadge();
    toggleCartDrawer(false);
    await syncShopState();
    showToast(`테스트 구매 완료 (${items.length}건). 보관함에서 받을 수 있습니다.`, 'success');
    navigateTo('library');
  } catch (e) {
    console.error('구매 처리 실패:', e.message || e);
    showToast('구매 처리에 실패했습니다: ' + (e.message || e), 'error');
  }
}

async function downloadPurchased(productId) {
  const client = authState && authState.client;
  if (!client || !authState.user) {
    showToast('로그인이 필요합니다.', 'info');
    return;
  }
  try {
    let targetId = productId;
    const itemSeries = getMid1SciSeriesByItem(productId);
    if (itemSeries && !appState.purchasedProducts.includes(productId) && appState.purchasedProducts.includes(itemSeries.setId)) {
      targetId = itemSeries.setId;
    }
    const { data, error } = await client.rpc('get_download_path', { p_product_id: targetId });
    if (error) throw new Error(error.message);
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !row.file_path) {
      showToast('아직 파일이 등록되지 않았거나 구매 내역이 없습니다.', 'info');
      return;
    }
    const { data: signed, error: sErr } = await client.storage
      .from('materials')
      .createSignedUrl(row.file_path, 60);
    if (sErr) throw new Error(sErr.message);

    // 파일을 받은 뒤 원래 이름(한글 포함)으로 저장합니다.
    const res = await fetch(signed.signedUrl);
    if (!res.ok) throw new Error('파일 요청 실패 (' + res.status + ')');
    const blob = await res.blob();
    const fileName = row.file_name || ('material.' + (row.file_path.split('.').pop() || 'pdf'));
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showToast('다운로드를 시작합니다.', 'success');
  } catch (e) {
    console.error('다운로드 실패:', e.message || e);
    showToast('다운로드에 실패했습니다: ' + (e.message || e), 'error');
  }
}

async function downloadFreeProduct(productId, event) {
  if (event && event.stopPropagation) event.stopPropagation();
  const prod = (typeof MOCK_PRODUCTS !== 'undefined' ? MOCK_PRODUCTS : []).find(p => p.id === productId);
  if (!prod || Number(prod.price) !== 0) {
    if (typeof showToast === 'function') showToast('무료 다운로드 대상 자료가 아닙니다.', 'info');
    return;
  }
  const baseUrl = (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.SUPABASE_URL)
    ? APP_CONFIG.SUPABASE_URL
    : 'https://ndcgddxnnplsiipzjqhe.supabase.co';
  const fileUrl = `${baseUrl}/storage/v1/object/public/previews/free_exams/${encodeURIComponent(productId)}.pdf`;
  const safeTitle = String(prod.title || productId).replace(/[\\/:*?"<>|]+/g, '').trim();
  const fileName = `${safeTitle}.pdf`;

  try {
    if (typeof showToast === 'function') showToast('무료 기출 PDF 다운로드를 준비 중입니다...', 'info');
    const res = await fetch(fileUrl);
    if (!res.ok) throw new Error('파일을 불러오지 못했습니다 (' + res.status + ')');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    if (typeof showToast === 'function') showToast(`무료 다운로드 시작: ${fileName}`, 'success');
  } catch (e) {
    console.error('무료 PDF 다운로드 실패:', e.message || e);
    if (typeof showToast === 'function') showToast('다운로드 실패: ' + (e.message || e), 'error');
  }
}
