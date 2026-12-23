/* =====================================================================
   Konjam Delight - shop logic
   Products come from products.js and business settings from config.js.
   You normally do not need to edit this file.
   ===================================================================== */
(function () {
  'use strict';

  // config.js and products.js declare top-level consts, which are not window properties
  const C = typeof CONFIG !== 'undefined' ? CONFIG : null;
  const P = typeof PRODUCTS !== 'undefined' ? PRODUCTS : null;
  if (!C || !Array.isArray(P)) {
    console.error('Konjam Delight: config.js or products.js did not load.');
    return;
  }

  /* ---------- Small helpers ---------- */
  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));
  const money = n => C.currency + Number(n).toLocaleString('en-IN');
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC[c]);
  const MAX_QTY = Math.max(1, Number(C.maxQtyPerItem) || 50);
  const NEW_CAT = 'New Arrivals';
  const CART_KEY = 'kd_cart_v1';

  const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#f3e2c2"/>' +
    '<text x="200" y="208" font-family="Georgia,serif" font-size="22" fill="#6b3a22" text-anchor="middle">Photo coming soon</text></svg>');
  document.addEventListener('error', e => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && !t.dataset.fallback) { t.dataset.fallback = '1'; t.src = PLACEHOLDER; }
  }, true);

  /* ---------- Product data helpers ---------- */
  const find = id => P.find(p => p.id === id);
  const variantsOf = p => (Array.isArray(p.variants) ? p.variants : []);
  const defaultVariant = p => (variantsOf(p)[0] ? variantsOf(p)[0].label : '');
  const getVariant = (p, label) => variantsOf(p).find(v => v.label === label) || null;
  const priceOf = (p, label) => { const v = getVariant(p, label); return v && v.price != null ? Number(v.price) : Number(p.price); };
  const origOf = (p, label) => {
    const v = getVariant(p, label);
    if (v) return v.originalPrice != null ? Number(v.originalPrice) : 0;
    return Number(p.originalPrice) || 0;
  };
  const discountOf = (p, label) => {
    const o = origOf(p, label), n = priceOf(p, label);
    return o > n ? Math.round(100 - (n / o) * 100) : 0;
  };
  const isNew = p => (p.tags || []).includes(C.newArrivalTag);
  const imgSrc = (p, i) => (C.imageFolder || '') + ((p.images && p.images[i || 0]) || 'missing.jpg');
  const inCategory = (p, cat) => cat === 'All' || (cat === NEW_CAT ? isNew(p) : p.category === cat);

  // Category list: the ones from config.js first, then any extra used by products
  const categories = (() => {
    const list = Array.isArray(C.categories) ? C.categories.slice() : [];
    P.forEach(p => { if (p.category && !list.includes(p.category)) list.push(p.category); });
    return list;
  })();
  const countIn = cat => P.filter(p => inCategory(p, cat)).length;

  /* ---------- State and cart ---------- */
  const state = { cat: 'All', q: '', sort: 'default' };
  let cart = [];
  let pending = null;        // items being checked out
  let pendingFromCart = false;

  const store = {
    get() { try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch (e) { return []; } },
    set(v) { try { localStorage.setItem(CART_KEY, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const saveCart = () => store.set(cart);

  // Drop anything that no longer exists, is out of stock, or has an unknown option
  function cleanCart(items) {
    if (!Array.isArray(items)) return [];
    const out = [];
    items.forEach(i => {
      const p = i && find(i.id);
      if (!p || !p.inStock) return;
      const vs = variantsOf(p);
      let variant = typeof i.variant === 'string' ? i.variant : '';
      if (vs.length && !getVariant(p, variant)) return;
      if (!vs.length) variant = '';
      const qty = Math.min(MAX_QTY, Math.max(1, parseInt(i.qty, 10) || 1));
      const same = out.find(o => o.id === p.id && o.variant === variant);
      if (same) same.qty = Math.min(MAX_QTY, same.qty + qty); else out.push({ id: p.id, variant, qty });
    });
    return out;
  }

  const lineOf = i => { const p = find(i.id), unit = priceOf(p, i.variant); return { p, unit, amount: unit * i.qty }; };
  const totalOf = items => items.reduce((s, i) => s + lineOf(i).amount, 0);

  function addToCart(id, variant) {
    const it = cart.find(i => i.id === id && i.variant === variant);
    if (it) {
      if (it.qty >= MAX_QTY) { toast('Maximum ' + MAX_QTY + ' of one item per order'); return; }
      it.qty++;
    } else cart.push({ id, variant, qty: 1 });
    saveCart(); updateCount(); toast('Added to cart');
  }

  function updateCount() {
    const n = cart.reduce((s, i) => s + i.qty, 0);
    $('#cartCount').textContent = n;
    $('#cartBtn').setAttribute('aria-label', 'Open cart, ' + n + (n === 1 ? ' item' : ' items'));
  }

  /* ---------- Toast (uses the top layer so it shows above open popups) ---------- */
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    try { if (t.showPopover && !t.matches(':popover-open')) t.showPopover(); } catch (e) { /* older browsers */ }
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => { try { if (t.hidePopover && t.matches(':popover-open')) t.hidePopover(); } catch (e) { /* ignore */ } }, 260);
    }, 1800);
  }

  /* ---------- Rendering ---------- */
  function priceHtml(p, label) {
    const off = discountOf(p, label), o = origOf(p, label);
    const unit = !variantsOf(p).length && p.priceUnit ? `<small>${esc(p.priceUnit)}</small>` : '';
    return `<b>${money(priceOf(p, label))}</b>${off ? `<s>${money(o)}</s>` : ''}${unit}`;
  }

  const variantSelect = p => {
    const vs = variantsOf(p);
    return vs.length
      ? `<select class="var" aria-label="Choose size or option for ${esc(p.name)}">${vs.map(v =>
        `<option value="${esc(v.label)}">${esc(v.label)} - ${money(v.price != null ? v.price : p.price)}</option>`).join('')}</select>`
      : '';
  };

  const actionButtons = p => p.inStock
    ? '<button class="btn ghost" type="button" data-act="add">Add to cart</button><button class="btn" type="button" data-act="buy">Buy now</button>'
    : '<button class="btn" type="button" disabled>Out of stock</button>';

  function card(p) {
    const dv = defaultVariant(p), off = discountOf(p, dv);
    const tag = p.tags && p.tags[0] ? `<span class="tag">${esc(p.tags[0])}</span>` : '';
    return `<article class="card" data-id="${esc(p.id)}">
<button class="thumb" type="button" data-act="view" aria-label="View details of ${esc(p.name)}"><img loading="lazy" src="${esc(imgSrc(p))}" alt="${esc(p.name)}" width="400" height="400">${tag}${off ? `<span class="off">${off}% off</span>` : ''}</button>
<div class="info"><p class="cat">${esc(p.category)}</p><h3>${esc(p.name)}</h3><p class="sd">${esc(p.shortDesc)}</p>
<p class="price">${priceHtml(p, dv)}</p>${p.packNote ? `<p class="packnote">${esc(p.packNote)}</p>` : ''}${variantSelect(p)}<div class="acts">${actionButtons(p)}</div></div></article>`;
  }

  function renderShop() {
    const q = state.q.trim().toLowerCase();
    const list = P.filter(p => inCategory(p, state.cat) &&
      (!q || [p.name, p.category, p.shortDesc, p.fullDesc, (p.tags || []).join(' ')].join(' ').toLowerCase().includes(q)));
    const sortPrice = p => priceOf(p, defaultVariant(p));
    if (state.sort === 'low') list.sort((a, b) => sortPrice(a) - sortPrice(b));
    if (state.sort === 'high') list.sort((a, b) => sortPrice(b) - sortPrice(a));
    if (state.sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
    $('#grid').innerHTML = list.map(card).join('');
    $('#empty').hidden = list.length > 0;
    const chipCats = ['All'].concat(categories.filter(c => countIn(c) > 0));
    $('#chips').innerHTML = chipCats.map(c =>
      `<button class="chip" type="button" aria-pressed="${c === state.cat}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  }

  function renderStatic() {
    document.title = C.brandName + ' - Homemade Chocolates | ' + C.tagline;
    $('#brandName').textContent = C.brandName;
    $('#brandLogo').src = C.logoSmall || C.logo;
    $('#heroDesc').textContent = C.shortDescription;
    $('#fLogo').src = C.logoSmall || C.logo;
    $('#fDesc').textContent = C.tagline + '. ' + C.shortDescription;
    $('#copyName').textContent = C.brandName;
    $('#yr').textContent = new Date().getFullYear();

    $('#heroArt').innerHTML = (C.heroImages || []).slice(0, 3).map((f, i) =>
      `<img src="${esc((C.imageFolder || '') + f)}" alt="" width="400" height="400" ${i ? 'loading="lazy"' : ''}>`).join('');

    $('#catGrid').innerHTML = categories.map(c => {
      const n = countIn(c);
      return `<button class="cattile" type="button" data-cat="${esc(c)}" data-go ${n ? '' : 'disabled'}>${esc(c)}<small>${n ? n + (n === 1 ? ' product' : ' products') : 'Coming soon'}</small></button>`;
    }).join('');

    const best = P.filter(p => p.bestSeller);
    $('#featured').hidden = !best.length;
    $('#featTitle').textContent = C.featuredTitle || 'Featured treats';
    $('#featGrid').innerHTML = best.map(card).join('');

    const reviews = Array.isArray(C.testimonials) ? C.testimonials.filter(t => t && t.text) : [];
    $('#reviewsSec').hidden = !reviews.length;
    $('#reviews').innerHTML = reviews.map(t => `<blockquote><p>${esc(t.text)}</p><cite>${esc(t.name || '')}</cite></blockquote>`).join('');

    $('#faqList').innerHTML = (C.faq || []).map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');

    const digits = String(C.whatsapp || '').replace(/\D/g, '');
    $('#fWa').href = 'https://wa.me/' + digits;
    $('#fPhone').href = 'tel:+' + digits; $('#fPhone').textContent = C.phoneDisplay || ('+' + digits);
    $('#fMail').href = 'mailto:' + C.email; $('#fMail').textContent = C.email;
    $('#fLoc').textContent = C.location || '';
    $('#fLoc').hidden = !C.location;
    $('#fIg').href = C.instagram;
    if (C.fssai) { $('#fFssai').textContent = 'FSSAI Lic. No. ' + C.fssai; $('#fFssai').hidden = false; }
  }

  function renderCart() {
    const body = $('#cartBody');
    if (!cart.length) { body.innerHTML = '<p class="empty">Your cart is empty. Add a chocolate to get started.</p>'; return; }
    body.innerHTML = cart.map((i, n) => {
      const { p, unit, amount } = lineOf(i);
      return `<div class="line"><img src="${esc(imgSrc(p))}" alt="" width="64" height="64"><div><b>${esc(p.name)}</b>${i.variant ? `<small>${esc(i.variant)} &middot; ${money(unit)} each</small>` : `<small>${money(unit)} each</small>`}<span class="qty"><button type="button" data-q="-1" data-n="${n}" aria-label="Decrease quantity of ${esc(p.name)}">-</button><span aria-live="polite">${i.qty}</span><button type="button" data-q="1" data-n="${n}" aria-label="Increase quantity of ${esc(p.name)}" ${i.qty >= MAX_QTY ? 'disabled' : ''}>+</button></span></div><div><b>${money(amount)}</b><br><button class="link" type="button" data-rm="${n}" aria-label="Remove ${esc(p.name)} from cart">Remove</button></div></div>`;
    }).join('') +
      `<div class="total"><span>Total</span><span>${money(totalOf(cart))}</span></div><button class="btn wa" type="button" data-act="checkout">Checkout</button>`;
  }

  function openDetail(id) {
    const p = find(id);
    if (!p) return;
    const dv = defaultVariant(p), imgs = p.images || [];
    const d = p.details || {};
    const rows = [['Weight', d.weight], ['Ingredients', d.ingredients], ['Shelf life', d.shelfLife], ['Storage', d.storage]].filter(r => r[1]);
    $('#detailBody').innerHTML = `<div class="det" data-id="${esc(p.id)}"><div><img class="main" src="${esc(imgSrc(p))}" alt="${esc(p.name)}">${imgs.length < 2 ? '' : `<div class="thumbs">${imgs.map((f, i) => `<img src="${esc(imgSrc(p, i))}" alt="Photo ${i + 1} of ${esc(p.name)}" class="${i ? '' : 'on'}" tabindex="0">`).join('')}</div>`}</div>
<div><p class="cat">${esc(p.category)}</p><h3>${esc(p.name)}</h3><p class="price">${priceHtml(p, dv)}</p>${p.packNote ? `<p class="packnote">${esc(p.packNote)}</p>` : ''}<p class="fd">${esc(p.fullDesc || p.shortDesc)}</p>
${rows.length ? `<dl class="dl">${rows.map(r => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>` : ''}
${variantSelect(p)}<div class="acts">${actionButtons(p)}</div></div></div>`;
    openDialog($('#detailDlg'));
  }

  /* ---------- Dialog helpers ---------- */
  function openDialog(dlg) { if (!dlg.open) dlg.showModal(); }
  function closeDialogs() { $$('dialog[open]').forEach(d => d.close()); }

  /* ---------- Checkout ---------- */
  function startCheckout(items, fromCart) {
    items = cleanCart(items);
    if (!items.length) { toast('Nothing to order'); return; }
    pending = items; pendingFromCart = fromCart;
    $('#coSummary').innerHTML = items.map(i => {
      const { p, unit, amount } = lineOf(i);
      return `<p><span>${esc(p.name)}${i.variant ? ' (' + esc(i.variant) + ')' : ''} &times; ${i.qty}<br><small>${money(unit)} each</small></span><span>${money(amount)}</span></p>`;
    }).join('') + `<p><b>Total</b><b>${money(totalOf(items))}</b></p>`;
    $('#coMain').hidden = false; $('#coDone').hidden = true;
    $('#formErr').hidden = true;
    $$('#coForm [aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    closeDialogs();
    openDialog($('#coDlg'));
  }

  const normalizePhone = raw => {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? d : '';
  };

  function validateForm(f) {
    const checks = [
      ['name', String(f.get('name') || '').trim().length >= 2, 'Please enter your full name.'],
      ['phone', !!normalizePhone(f.get('phone')), 'Please enter a valid 10-digit mobile number.'],
      ['address', String(f.get('address') || '').trim().length >= 10, 'Please enter your complete delivery address.'],
      ['pin', /^[1-9]\d{5}$/.test(String(f.get('pin') || '').trim()), 'Please enter a valid 6-digit PIN code.']
    ];
    let first = null;
    checks.forEach(([field, ok, msg]) => {
      const el = $('#coForm [name="' + field + '"]');
      if (ok) el.removeAttribute('aria-invalid');
      else { el.setAttribute('aria-invalid', 'true'); if (!first) first = { el, msg }; }
    });
    return first;
  }

  function buildMessage(items, f) {
    const base = location.origin + location.pathname;
    const lines = items.map((i, n) => {
      const { p, unit, amount } = lineOf(i);
      return `${n + 1}. ${p.name}${i.variant ? ' (' + i.variant + ')' : ''}\n   ID: ${p.id} | Qty: ${i.qty}\n   Price: ${money(unit)} each | Amount: ${money(amount)}\n   Link: ${base}#p-${encodeURIComponent(p.id)}`;
    });
    const note = String(f.get('note') || '').trim();
    return `Hi ${C.brandName}, I would like to place an order.\n\n*Order details*\n${lines.join('\n')}\n\n*Order total: ${money(totalOf(items))}*\n(Delivery charges, if any, to be confirmed)\n\n*Customer details*\nName: ${String(f.get('name')).trim()}\nPhone: +91 ${normalizePhone(f.get('phone'))}\nAddress: ${String(f.get('address')).trim()}\nPIN code: ${String(f.get('pin')).trim()}${note ? '\nNote: ' + note : ''}`;
  }

  function onSubmit(e) {
    e.preventDefault();
    const form = e.target, f = new FormData(form), err = $('#formErr');
    const bad = validateForm(f);
    if (bad) { err.textContent = bad.msg; err.hidden = false; bad.el.focus(); return; }
    err.hidden = true;
    const items = cleanCart(pending);
    if (!items.length) { toast('These items are no longer available'); return; }
    const digits = String(C.whatsapp || '').replace(/\D/g, '');
    const url = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(buildMessage(items, f));
    window.open(url, '_blank', 'noopener');
    $('#reopenWa').href = url;
    $('#clearCartBtn').hidden = !pendingFromCart;
    $('#coMain').hidden = true; $('#coDone').hidden = false;
    form.reset();
  }

  /* ---------- Events ---------- */
  function refreshPrice(box) {
    const p = find(box.dataset.id), sel = $('.var', box);
    if (!p) return;
    const label = sel ? sel.value : defaultVariant(p);
    $('.price', box).innerHTML = priceHtml(p, label);
    const thumb = $('.thumb', box);
    if (thumb) {
      const old = $('.off', thumb), off = discountOf(p, label);
      if (old) old.remove();
      if (off) thumb.insertAdjacentHTML('beforeend', `<span class="off">${off}% off</span>`);
    }
  }

  document.addEventListener('click', e => {
    const t = e.target;
    if (t.tagName === 'DIALOG') {
      const r = t.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close();
      return;
    }
    const closer = t.closest('[data-close]');
    if (closer) { const d = closer.closest('dialog'); if (d) d.close(); return; }

    const catBtn = t.closest('[data-cat]');
    if (catBtn && !catBtn.disabled) {
      state.cat = catBtn.dataset.cat; renderShop();
      if (catBtn.hasAttribute('data-go')) $('#shop').scrollIntoView();
      return;
    }
    if (t.closest('#cartBtn')) { renderCart(); openDialog($('#cartDlg')); return; }

    const th = t.closest('.thumbs img');
    if (th) { $('.det .main').src = th.src; $$('.thumbs img').forEach(i => i.classList.toggle('on', i === th)); return; }

    const q = t.closest('[data-q]');
    if (q) {
      const i = cart[+q.dataset.n];
      if (i) { i.qty = Math.min(MAX_QTY, i.qty + +q.dataset.q); if (i.qty < 1) cart.splice(+q.dataset.n, 1); }
      saveCart(); updateCount(); renderCart(); return;
    }
    const rm = t.closest('[data-rm]');
    if (rm) { cart.splice(+rm.dataset.rm, 1); saveCart(); updateCount(); renderCart(); return; }

    if (t.closest('#clearCartBtn')) { cart = []; saveCart(); updateCount(); closeDialogs(); toast('Cart cleared'); return; }

    const a = t.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'checkout') { startCheckout(cart, true); return; }
    const box = a.closest('[data-id]');
    if (!box) return;
    const id = box.dataset.id, sel = $('.var', box), variant = sel ? sel.value : '';
    if (a.dataset.act === 'view') openDetail(id);
    if (a.dataset.act === 'add') addToCart(id, variant);
    if (a.dataset.act === 'buy') startCheckout([{ id, variant, qty: 1 }], false);
  });

  document.addEventListener('change', e => {
    if (e.target.matches('.var')) { const box = e.target.closest('[data-id]'); if (box) refreshPrice(box); }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.thumbs img')) { e.preventDefault(); e.target.click(); }
  });

  $('#search').addEventListener('input', e => {
    const wasEmpty = !state.q.trim();
    state.q = e.target.value; renderShop();
    const top = $('#shop').getBoundingClientRect().top;
    if (wasEmpty && state.q.trim() && top > window.innerHeight * 0.8) $('#shop').scrollIntoView();
  });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; renderShop(); });
  $('#coForm').addEventListener('submit', onSubmit);

  function openFromHash() {
    const m = location.hash.match(/^#p-(.+)$/);
    if (m && find(decodeURIComponent(m[1]))) openDetail(decodeURIComponent(m[1]));
  }
  window.addEventListener('hashchange', openFromHash);

  /* ---------- Start ---------- */
  function init() {
    cart = cleanCart(store.get());
    saveCart();
    renderStatic();
    renderShop();
    updateCount();
    openFromHash();
  }
  init();
})();
