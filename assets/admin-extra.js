// إدارة الصفوف والشهور
(() => {
  const BASE = ['الصف الأول الثانوي', 'الصف الثاني الثانوي', 'الصف الثالث الثانوي'];
  const box = document.createElement('div');
  box.innerHTML = `<h3>الصفوف وصورها</h3>
  <form id="gf"><select id="gpick"></select><input id="gname" placeholder="اسم الصف الجديد" hidden>
  <label>صورة الصف<input id="gimg" type="file" accept="image/*"></label><button>حفظ الصف</button></form><div id="gitems"></div>
  <h3>شهور الامتحانات</h3><button type="button" id="seed" hidden>إظهار كروت الشهر الحالية علشان تعدلها</button>
  <form id="mf"><select id="mpick"></select><select id="myear"></select>
  <input id="mtitle" placeholder="اسم الشهر (مثال: الشهر الأول)" required>
  <input id="murl" type="url" dir="ltr" placeholder="https://رابط الامتحان (ممكن تضيفه بعدين)">
  <label>صورة الشهر<input id="mimg" type="file" accept="image/*"></label><button>حفظ الشهر</button></form><div id="mitems"></div>`;
  $('panel').prepend(box);
  const col = () => db.collection('content');
  let months = {}, grades = {};

  async function small(file) {
    if (!file) return '';
    const b = await createImageBitmap(file), s = Math.min(1, 600 / b.width), c = document.createElement('canvas');
    c.width = b.width * s; c.height = b.height * s;
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .75);
  }
  const remove = (id, name) => () => confirm('تحذف ' + name + '؟') && run(async () => { await col().doc(id).delete(); await load(); }, 'تم الحذف');

  async function load() {
    const docs = (await col().get()).docs;
    months = {}; grades = {};
    docs.forEach(d => { const x = d.data(); if (x.type === 'month') months[d.id] = x; if (x.type === 'grade') grades[x.title] = { id: d.id, ...x }; });
    const names = [...new Set([...BASE, ...Object.keys(grades)])];
    const opts = () => names.map(n => new Option(n, n));
    $('gpick').replaceChildren(...opts(), new Option('+ صف جديد', '')); $('gname').hidden = true; $('seed').hidden = !!Object.keys(months).length; $('myear').replaceChildren(...opts()); $('year').replaceChildren(...opts());
    $('mpick').replaceChildren(new Option('+ شهر جديد', ''), ...Object.entries(months).map(([id, m]) => new Option('تعديل: ' + m.title + ' — ' + m.year, id)));
    $('gitems').replaceChildren(...Object.values(grades).map(g => card(g.title, remove(g.id, g.title))));
    $('mitems').replaceChildren(...Object.entries(months).map(([id, m]) => card(m.title + ' — ' + m.year, remove(id, m.title))));
  }
  $('gpick').onchange = () => { $('gname').hidden = !!$('gpick').value; };
  $('seed').onclick = () => run(async () => {
    await Promise.all(BASE.map((year, i) => col().doc('m-base' + (i + 1)).set({ type: 'month', year, title: 'الشهر الأول', url: '', image: '' })));
    await load();
  }, 'اختار الشهر من القايمة علشان تعدله');
  $('mpick').onchange = () => {
    const m = months[$('mpick').value];
    if (!m) return $('mf').reset();
    $('myear').value = m.year; $('mtitle').value = m.title; $('murl').value = m.url;
  };
  $('gf').onsubmit = e => { e.preventDefault(); run(async () => {
    const title = $('gpick').value || $('gname').value.trim(), old = grades[title];
    if (!title) throw new Error('اكتب اسم الصف');
    const image = await small($('gimg').files[0]) || old?.image || '';
    await col().doc(old?.id || 'g' + Date.now()).set({ type: 'grade', title, image });
    $('gf').reset(); await load();
  }, 'تم الحفظ'); };
  $('mf').onsubmit = e => { e.preventDefault(); run(async () => {
    const id = $('mpick').value, url = $('murl').value.trim();
    if (url && !url.startsWith('https://')) throw new Error('الرابط لازم يبدأ بـ https://');
    const image = await small($('mimg').files[0]) || months[id]?.image || '';
    await col().doc(id || 'm' + Date.now()).set({ type: 'month', year: $('myear').value, title: $('mtitle').value.trim(), url, image });
    $('mf').reset(); await load();
  }, 'تم الحفظ'); };
  auth.onAuthStateChanged(u => u && load().catch(() => {}));
})();

// تعديل الصفحة الرئيسية
(() => {
  const fields = { desc: 'وصف المنصة (فوق)', about: 'عن المنصة', skills: 'المهارات', contact: 'تواصل معنا', whatsapp: 'رقم الواتساب' };
  const box = document.createElement('div');
  box.innerHTML = '<h3>الصفحة الرئيسية</h3><form id="sf">' +
    Object.entries(fields).map(([k, l]) => `<label>${l}<textarea id="s_${k}" rows="2"></textarea></label>`).join('') +
    '<label>صورة المدرس (يفضل PNG من غير خلفية)<input id="s_photo" type="file" accept="image/*"></label><button>حفظ الصفحة الرئيسية</button></form>';
  $('panel').prepend(box);
  const doc = () => db.collection('content').doc('site');
  let saved = {}, loaded = false;
  auth.onAuthStateChanged(u => u && doc().get().then(s => {
    saved = s.data() || {}; loaded = true;
    for (const k in fields) $('s_' + k).value = saved[k] || '';
  }).catch(() => {}));
  $('sf').onsubmit = e => { e.preventDefault(); run(async () => {
    if (!loaded) throw new Error('حدّث الصفحة الأول');
    const data = { type: 'site', photo: saved.photo || '' };
    for (const k in fields) data[k] = $('s_' + k).value.trim();
    const file = $('s_photo').files[0];
    if (file) {
      const b = await createImageBitmap(file), s = Math.min(1, 700 / b.height), c = document.createElement('canvas');
      c.width = b.width * s; c.height = b.height * s;
      c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
      data.photo = c.toDataURL('image/webp', .8);
      if (data.photo.length > 900000) throw new Error('الصورة كبيرة، اختار صورة أصغر');
    }
    await doc().set(data); saved = data;
  }, 'تم الحفظ'); };
})();

// إظهار رسالة الحفظ أسفل الشاشة
(() => {
  const t = document.createElement('div');
  t.setAttribute('role', 'status');
  t.style.cssText = 'position:fixed;bottom:24px;left:16px;right:16px;max-width:420px;margin:auto;padding:14px;border-radius:99px;background:#57309a;color:#fff;font-weight:700;text-align:center;box-shadow:0 8px 24px #0005;z-index:50;display:none';
  document.body.append(t);
  let timer;
  new MutationObserver(() => {
    const m = $('msg').textContent;
    clearTimeout(timer);
    t.textContent = m === 'تم الحفظ' ? 'تم الحفظ ✅' : m;
    t.style.background = m.startsWith('خطأ') ? '#b91c1c' : '#57309a';
    t.style.display = m ? 'block' : 'none';
    if (m && !m.startsWith('جاري')) timer = setTimeout(() => t.style.display = 'none', 3500);
  }).observe($('msg'), { childList: true, characterData: true, subtree: true });
})();

// قائمة أقسام لوحة التحكم: كل اختيار يفتح صفحته
(() => {
  const panel = $('panel');
  const nodes = [...panel.children].flatMap(e => e.tagName === 'DIV' && !e.id ? [...e.children] : [e]);
  const menu = document.createElement('div'), pages = [];
  let page;
  nodes.forEach(n => {
    if (n.tagName === 'H3' && n.textContent !== 'المنشور') {
      page = document.createElement('div'); pages.push(page);
      const i = pages.length, open = document.createElement('button'), back = document.createElement('button');
      open.type = back.type = 'button';
      open.textContent = n.textContent === 'إضافة جديد' ? 'الكورسات والامتحانات' : n.textContent;
      open.onclick = () => location.hash = 'p' + i;
      back.textContent = 'رجوع للقائمة';
      back.onclick = () => location.hash = '';
      open.className = 'glow'; menu.append(open); page.append(back);
    }
    page.append(n);
  });
  panel.replaceChildren(menu, ...pages);
  const show = () => {
    const i = +location.hash.slice(2) || 0;
    menu.hidden = !!i;
    pages.forEach((p, k) => p.hidden = k + 1 !== i);
    scrollTo(0, 0);
  };
  addEventListener('hashchange', show);
  show();
})();

// نور أزرق بيلف حوالين اختيارات القائمة
(() => {
  const css = document.createElement('style');
  css.textContent = `@property --a{syntax:'<angle>';inherits:false;initial-value:0deg}
  button.glow{border:3px solid transparent;margin:10px 0;color:#fff;background:linear-gradient(#57309a,#57309a) padding-box,conic-gradient(from var(--a),#57309a 55%,#1e6bff,#7ef0ff,#57309a) border-box;box-shadow:0 0 14px #1e6bff77;animation:glow 2.5s linear infinite}
  @keyframes glow{to{--a:360deg}}
  @media(prefers-reduced-motion:reduce){button.glow{animation:none}}`;
  document.head.append(css);
})();
