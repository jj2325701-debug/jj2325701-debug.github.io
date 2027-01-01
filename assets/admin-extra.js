// إدارة الصفوف والشهور
(() => {
  const BASE = ['الصف الأول الثانوي', 'الصف الثاني الثانوي', 'الصف الثالث الثانوي'];
  const box = document.createElement('div');
  box.innerHTML = `<h3>الصفوف وصورها</h3>
  <form id="gf"><input id="gname" list="glist" placeholder="اسم الصف (اختار موجود أو اكتب جديد)" required><datalist id="glist"></datalist>
  <label>صورة الصف<input id="gimg" type="file" accept="image/*"></label><button>حفظ الصف</button></form><div id="gitems"></div>
  <h3>شهور الامتحانات</h3>
  <form id="mf"><select id="mpick"></select><select id="myear"></select>
  <input id="mtitle" placeholder="اسم الشهر (مثال: الشهر الأول)" required>
  <input id="murl" type="url" dir="ltr" placeholder="https://رابط الامتحان" required>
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
    $('glist').replaceChildren(...opts()); $('myear').replaceChildren(...opts()); $('year').replaceChildren(...opts());
    $('mpick').replaceChildren(new Option('+ شهر جديد', ''), ...Object.entries(months).map(([id, m]) => new Option('تعديل: ' + m.title + ' — ' + m.year, id)));
    $('gitems').replaceChildren(...Object.values(grades).map(g => card(g.title, remove(g.id, g.title))));
    $('mitems').replaceChildren(...Object.entries(months).map(([id, m]) => card(m.title + ' — ' + m.year, remove(id, m.title))));
  }
  $('mpick').onchange = () => {
    const m = months[$('mpick').value];
    if (!m) return $('mf').reset();
    $('myear').value = m.year; $('mtitle').value = m.title; $('murl').value = m.url;
  };
  $('gf').onsubmit = e => { e.preventDefault(); run(async () => {
    const title = $('gname').value.trim(), old = grades[title];
    const image = await small($('gimg').files[0]) || old?.image || '';
    await col().doc(old?.id || 'g' + Date.now()).set({ type: 'grade', title, image });
    $('gf').reset(); await load();
  }, 'تم الحفظ'); };
  $('mf').onsubmit = e => { e.preventDefault(); run(async () => {
    const id = $('mpick').value, url = $('murl').value.trim();
    if (!url.startsWith('https://')) throw new Error('الرابط لازم يبدأ بـ https://');
    const image = await small($('mimg').files[0]) || months[id]?.image || '';
    await col().doc(id || 'm' + Date.now()).set({ type: 'month', year: $('myear').value, title: $('mtitle').value.trim(), url, image });
    $('mf').reset(); await load();
  }, 'تم الحفظ'); };
  auth.onAuthStateChanged(u => u && load().catch(() => {}));
})();
