/* Responsive navigation. The game still owns purchases, rewards and saves. */
(() => {
  'use strict';
  const id = name => document.getElementById(name);
  const sheet = id('game-sheet');
  const scrim = id('sheet-scrim');
  const grip = id('sheet-grip');
  const closeButton = id('sheet-close');
  const scroll = id('sheet-scroll');
  const tabs = [...document.querySelectorAll('[data-open-sheet]')];
  const wide = matchMedia('(min-width:800px) and (min-height:501px) and (min-aspect-ratio:1/1), (min-width:960px) and (min-aspect-ratio:1/1)');
  const phone = matchMedia('(max-width:599px), (max-width:959px) and (max-height:500px) and (orientation:landscape)');
  // Give play and updates separate space on phones. Move the existing controls so their
  // handlers, live regions and state survive a rotation; return them to their original
  // places in the wide layout and the decoration workbench.
  const updates = document.createElement('section');
  updates.className = 'room-updates';
  updates.setAttribute('aria-label', 'Room updates and goals');
  updates.tabIndex = 0;
  const homes = new Map();
  const firstShift = document.documentElement.dataset.playtest === 'first-shift';
  if (firstShift) {
    document.querySelector('.location-actions').append(id('customer-open'));
    // Keep one guidance control, including its click handler and accessible description.
    document.querySelector('.hud-job').before(id('next-step'));
    installWorkshopArt();
  }

  // Use the sleeping basement cat for the sign. Keep the original controls,
  // tab names and notification dots when changing the artwork.
  function installWorkshopArt() {
    const svg = (size, art) => '<svg aria-hidden="true" focusable="false" viewBox="0 0 '+size+'" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#192f2b" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>';
    const logo = document.querySelector('.brand-mark');
    logo.innerHTML = svg("54 46", `
      <path fill="#dfc390" d="M6 17h36l6 4v17l-5 4H6z"/>
      <rect x="4" y="16" width="38" height="26" rx="3" fill="#fff1ce"/>
      <rect x="8" y="20" width="24" height="17" rx="2.5" fill="#2b5249"/>
      <path d="m13 25 3 3-3 3" stroke="#a8e1ac" stroke-width="2.3"/>
      <path class="cursor" d="M20 31h5" stroke="#a8e1ac" stroke-width="2.3"/>
      <path d="M36 22h2m-2 3h2m-2 3h2"/>
      <circle cx="37" cy="35" r="2" fill="#e66b38"/>
      <path d="M20 16c3-9 7-12 15-12 6 0 10 4 10 10l-4 2Z" fill="#ff9b49"/>
      <path d="M29 6l1 3m4-4 1 3" stroke="#b74923" stroke-width="2"/>
      <path d="M9 9 8 2l6 4q4-1 6 0l6-4-1 7q4 10-9 10C8 19 5 15 9 9Z" fill="#ffa24e"/>
      <path d="M13 16q3-5 8 0" stroke="#ffe2b1" stroke-width="3"/>
      <path d="m11 12 2 1 2-1m4 0 2 1 2-1m-7 3h1"/>
      <path d="M41 12c10 2 3 13 9 15" stroke-width="7.7"/>
      <path d="M41 12c10 2 3 13 9 15" stroke="#ff9b49" stroke-width="4.5"/>
      <path d="m45 18 3-1m-2 5 3-1" stroke="#b74923"/>
      <path d="M6 42h37" stroke="#85af95" stroke-width="1"/>
    `);
    const title = document.querySelector('.brand');
    title.innerHTML = '<span>Mom,</span> It’s a Startup';
    const mini = {
      shop:'<path d="M4 10v10h16V10" fill="#fef1cb"/><path d="M2 9 5 3h14l3 6c0 4-5 4-5 1-1 3-4 3-5 0-1 3-5 3-5 0 0 3-5 3-5-1Z" fill="#f68747"/><path d="M8 20v-5h4v5m3-5h2" fill="#95c7af"/>',
      staff:'<path d="M9 20c0-8 0-9 6-9s7 3 7 9Z" fill="#ffac59"/><circle cx="16" cy="8" r="4" fill="#fff1cf"/><path d="M2 21c0-5 2-7 7-7s7 3 7 7Z" fill="#7bb79e"/><circle cx="9" cy="10" r="4.5" fill="#fff3da"/><path d="M5 9q4 1 6-3l2 3"/>',
      goals:'<rect x="4" y="4" width="16" height="18" rx="1.8" fill="#ed955b"/><path d="M7 7h10v12H7Z" fill="#fff6d3" stroke="none"/><path d="M9 2h6v5H9z" fill="#91baa0"/><path d="m9 13 2 2 4-4"/>',
      stats:'<path d="M3 20v-7h4v7m3 0V9h4v11" fill="#80b79c"/><path d="M17 20V4h4v16" fill="#ff9357"/><path d="M2 20h20"/>'
    };
    for(const [key,art] of Object.entries(mini)){
      const el = document.querySelector('[data-open-sheet="'+key+'"] svg');
      if (el) el.outerHTML = svg("24 24",art);
    }
  }

  function moveControl(node, parent) {
    const home = document.createComment(node.id || node.className);
    node.before(home); homes.set(node, home); parent.append(node);
  }
  function arrangePhone() {
    const compact = phone.matches && !document.body.classList.contains('decorating');
    if (compact === updates.isConnected) return;
    const focused = document.activeElement;
    document.body.classList.toggle('compact-play', compact);
    if (compact) {
      document.querySelector('.room-panel').after(updates);
      if (!firstShift) moveControl(id('customer-open'), document.querySelector('.location-actions'));
      if (document.documentElement.dataset.playtest === 'sibling-backup') {
        moveControl(id('customer-bar'), document.querySelector('.room-panel'));
      }
      for (const node of [id('notice-slot'), id('incident-banner'), id('fire-rebuild'), id('goal-strip'),
        id('room-terms'), id('reputation'), document.querySelector('.room-foot'), id('news-ticker')]) moveControl(node, updates);
    } else {
      for (const [node, home] of homes) home.replaceWith(node);
      homes.clear(); updates.remove();
    }
    if (focused !== document.body && focused.isConnected && document.activeElement !== focused) focused.focus({preventScroll:true});
  }
  phone.addEventListener('change', arrangePhone);
  new MutationObserver(arrangePhone).observe(id('decorate-btn'), {attributes:true, attributeFilter:['aria-expanded']});
  arrangePhone();
  const titles = {shop:'Shop', staff:'Staff', goals:'Goals', stats:'Stats'};
  let selected = 'shop';
  let opened = false;
  let lastShop = 'machine';
  let pointer = null;
  let switching = false;
  const widthButton = id('sheet-width');
  const board = document.querySelector('.game-board');
  const widthKey = GameChannel.key('wide-shop');
  function setShopWidth(expanded) {
    board.classList.toggle('wide-shop', expanded);
    widthButton.setAttribute('aria-pressed', String(expanded));
    widthButton.querySelector('span').textContent = expanded ? 'Widen room' : 'Widen shop';
  }
  try { setShopWidth(localStorage.getItem(widthKey) === 'true'); } catch { /* Private storage. */ }
  widthButton.addEventListener('click', () => {
    const expanded = !board.classList.contains('wide-shop');
    setShopWidth(expanded);
    try { localStorage.setItem(widthKey, String(expanded)); } catch { /* Session only. */ }
  });
  // Each panel (and each shop category) keeps its own scroll position, so
  // comparing a machine with a hire never sends the player back to the top.
  const positions = new Map();
  function scrollKey() {
    if (selected !== 'shop') return selected;
    const current = document.querySelector('#shop-tabs [aria-selected="true"]');
    return current ? current.id : 'shop';
  }
  function remember() {
    if (opened || wide.matches) positions.set(scrollKey(), scroll.scrollTop);
  }
  function restore() { scroll.scrollTop = positions.get(scrollKey()) || 0; }

  function setSize(size) {
    sheet.dataset.size = size;
    grip.setAttribute('aria-label', size === 'half' ? 'Expand panel' : 'Reduce panel');
  }
  function paintPanels() {
    const visible = opened || wide.matches;
    sheet.dataset.sheet = selected;
    sheet.dataset.open = String(visible);
    sheet.inert = !visible;
    scrim.hidden = !opened || wide.matches;
    id('sheet-title').textContent = titles[selected];
    for (const tab of tabs) {
      const name = tab.dataset.openSheet;
      id('sheet-' + name).hidden = name !== selected;
      tab.setAttribute('aria-expanded', String(visible && name === selected));
    }
    document.dispatchEvent(new CustomEvent('game-panel', {detail:visible ? selected : null}));
  }
  function select(name, toggle = false) {
    if (!wide.matches && opened && name === selected && toggle) { close(); return; }
    const current = document.querySelector('#shop-tabs [aria-selected="true"]');
    if (current && current.id !== 'shop-tab-staff') lastShop = current.id.slice(9);
    remember();
    selected = name;
    opened = true;
    id('thermal-panel').hidden = true;
    id('heat-chip').setAttribute('aria-expanded','false');
    paintPanels();
    switching = true;
    try {
      if (name === 'staff') {
        if (!id('shop-tab-staff').hidden) id('shop-tab-staff').click();
      } else if (name === 'shop') {
        const tab = id('shop-tab-' + lastShop);
        if (tab && !tab.hidden) tab.click(); else id('shop-tab-machine').click();
      }
    } finally { switching = false; }
    restore();
    if (!wide.matches && !toggle) closeButton.focus({preventScroll:true});
  }
  function close() {
    if (wide.matches || !opened) return;
    remember();
    opened = false;
    paintPanels();
    tabs.find(tab=>tab.dataset.openSheet === selected)?.focus({preventScroll:true});
  }
  tabs.forEach(tab => tab.addEventListener('click', event => {
    select(tab.dataset.openSheet, true);
    if (event.detail === 0 && tab.getAttribute('aria-expanded') === 'true') {
      id('sheet-title').focus({preventScroll:true});
    }
  }));
  closeButton.addEventListener('click', close);
  scrim.addEventListener('click', close);
  let ignoreGripClick = false;
  grip.addEventListener('click', () => {
    if (!ignoreGripClick) setSize(sheet.dataset.size === 'half' ? 'full' : 'half');
    ignoreGripClick = false;
  });
  function dragStart(e) {
    if (wide.matches || !e.isPrimary || e.button !== 0) return;
    pointer = { id:e.pointerId, y:e.clientY, height:sheet.offsetHeight };
    grip.setPointerCapture(e.pointerId);
  }
  grip.addEventListener('pointerdown', dragStart);
  grip.addEventListener('pointermove', e => {
    if (pointer?.id !== e.pointerId) return;
    if (Math.abs(e.clientY - pointer.y) < 4) return;
    sheet.style.height = Math.max(60, pointer.height + pointer.y - e.clientY) + 'px';
  });
  grip.addEventListener('pointercancel', () => { pointer = null; sheet.style.height = ''; });
  grip.addEventListener('pointerup', e => {
    if (pointer?.id !== e.pointerId) return;
    sheet.style.height = '';
    const dy = e.clientY - pointer.y;
    pointer = null;
    if (Math.abs(dy) < 24) return;
    ignoreGripClick = true;
    if (dy < 0) setSize('full');
    else if (sheet.dataset.size === 'full') setSize('half'); else close();
  });
  let swipe = null;
  scroll.addEventListener('touchstart', e => {
    swipe = e.touches.length === 1 && scroll.scrollTop <= 0 ? {x:e.touches[0].clientX, y:e.touches[0].clientY} : null;
  },{passive:true});
  scroll.addEventListener('touchend', e => {
    if (!swipe || wide.matches || scroll.scrollTop > 0) return;
    const dy = e.changedTouches[0].clientY - swipe.y, dx = e.changedTouches[0].clientX - swipe.x;
    swipe = null;
    if (dy > 80 && Math.abs(dx) < dy / 2) close();
  },{passive:true});
  const heat = id('heat-chip'), thermal = id('thermal-panel');
  function showHeat(show) {
    thermal.hidden = !show;
    heat.setAttribute('aria-expanded',String(show));
    if (show && opened && !wide.matches) { close(); heat.focus(); }
  }
  heat.addEventListener('click', () => showHeat(thermal.hidden));
  id('heat-close').addEventListener('click', () => {showHeat(false); heat.focus();});
  document.addEventListener('pointerdown', e => {
    if (!thermal.hidden && !e.target.closest('.heat-chip-wrap')) showHeat(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (!thermal.hidden) { showHeat(false); heat.focus(); } else close();
  });
  wide.addEventListener('change', () => { opened = false; paintPanels(); });
  addEventListener('DOMContentLoaded', () => {
    const staffPanel = id('shop-panel-staff'), staffTab = id('shop-tab-staff');
    staffPanel.removeAttribute('role'); staffPanel.removeAttribute('aria-labelledby'); staffPanel.removeAttribute('tabindex');
    id('sheet-staff').append(staffPanel);
    // Keep the category and quantity controls pinned while the purchase list scrolls.
    const shopControls = document.createElement('div');
    shopControls.className = 'shop-controls';
    shopControls.append(id('shop-tabs'), id('shop-quantity'));
    id('sheet-shop').querySelector('.shop').prepend(shopControls);
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(() => sheet.style.setProperty('--shop-controls-height', shopControls.offsetHeight + 'px')).observe(shopControls);
    }
    // Switching shop categories also returns to where that category was left.
    const shopTabList = id('shop-tabs');
    shopTabList.addEventListener('click', () => { if (!switching) remember(); }, true);
    shopTabList.addEventListener('click', () => { if (!switching) restore(); });
    shopTabList.addEventListener('keydown', () => { if (!switching) remember(); }, true);
    shopTabList.addEventListener('keydown', () => { if (!switching) restore(); });
    function updateStaff() {
      id('staff-lock').hidden = !staffTab.hidden;
      if (selected === 'staff' && (opened || wide.matches) && !staffTab.hidden && staffTab.getAttribute('aria-selected') !== 'true') staffTab.click();
    }
    new MutationObserver(updateStaff).observe(staffTab,{attributes:true,attributeFilter:['hidden']});
    updateStaff();
    const navDot = n => tabs.find(tab=>tab.dataset.openSheet===n).querySelector('.nav-dot');
    const staffDot = staffTab.querySelector('.shop-tab-dot');
    const shopDots = [...id('shop-tabs').querySelectorAll('.shop-tab-dot')].filter(dot=>dot !== staffDot);
    const goalDot = id('goals-toggle').querySelector('.claim-dot');
    const laptop = document.querySelector('.card[data-item="laptop"]');
    const signal = () => {
      navDot('staff').hidden = staffDot.hidden;
      navDot('shop').hidden = !(shopDots.some(dot=>!dot.hidden) || (laptop && !laptop.disabled));
      navDot('goals').hidden = goalDot.hidden || id('goals-toggle').hidden;
    };
    const observer = new MutationObserver(signal);
    for (const node of [...shopDots,staffDot,goalDot,laptop]) if (node) observer.observe(node,{attributes:true,attributeFilter:['hidden','disabled']});
    signal();
    paintPanels();
    if (wide.matches && staffTab.getAttribute('aria-selected')==='true') select('shop');
  });
  window.GameShell = {open:select, close, get panel() { return opened || wide.matches ? selected : null; }};
})();
