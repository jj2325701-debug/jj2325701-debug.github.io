// يعرض الصفوف والشهور والامتحانات والدروس المضافة من لوحة التحكم
fetch('https://firestore.googleapis.com/v1/projects/yassein-fccc7/databases/(default)/documents/content?pageSize=300', { cache: 'no-store' })
.then(r => r.ok ? r.json() : {}).then(data => {
  const items = (data.documents || []).map(d => Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, v.stringValue || ''])));
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const page = (year, exam) => 'grade.html?g=' + encodeURIComponent(year) + (exam ? '&t=exam' : '');
  const img = (src, style) => { const i = el('img'); i.src = src; i.alt = ''; i.style.cssText = style || ''; return i; };

  const years = document.querySelector('#years .grid');
  items.filter(x => x.type === 'grade').forEach(g => {
    let card = [...years.children].find(c => c.querySelector('h3').textContent === g.title);
    if (!card) { card = el('a', '', 'card year'); card.append(el('div', '', 'art'), el('h3', g.title)); card.href = page(g.title); years.append(card); }
    if (g.image) card.querySelector('.art').replaceChildren(img(g.image, 'width:100%;height:100%;object-fit:cover;border-radius:inherit'));
  });

  const put = (section, list, cardOf) => {
    if (!list.length) return;
    const box = document.querySelector('#' + section), grid = el('div', '', 'grid');
    grid.append(...list.map(cardOf));
    box.querySelectorAll(':scope > .grid, :scope > p').forEach(e => e.remove());
    box.append(grid);
  };
  put('exams', items.filter(x => x.type === 'month' || x.type === 'exam'), x => {
    const card = el('article', '', 'card exam'), a = el('a', 'دخول الاختبار', 'btn');
    if (x.image) { const pic = el('div', '', 'pic'); pic.append(img(x.image), el('strong', x.title)); card.append(pic); }
    a.href = page(x.year, true);
    card.append(el('h3', x.year), el('p', x.title), a);
    return card;
  });
  put('work', items.filter(x => x.type === 'lesson' && x.url.startsWith('https://')), x => {
    const card = el('article', '', 'card exam'), a = el('a', 'فتح', 'btn');
    a.href = page(x.year);
    card.append(el('h3', x.year), el('p', x.title), a);
    return card;
  });
});
