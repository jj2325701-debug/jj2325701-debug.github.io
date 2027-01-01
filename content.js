// يعرض الامتحانات والدروس المضافة من لوحة المدرس
fetch('https://firestore.googleapis.com/v1/projects/yassein-fccc7/databases/(default)/documents/content?pageSize=300', { cache: 'no-store' })
.then(r => r.ok ? r.json() : {}).then(data => {
  const items = (data.documents || []).reverse().map(d => Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, v.stringValue || ''])));
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const put = (section, list, label) => {
    if (!list.length) return;
    const box = document.querySelector('#' + section), grid = el('div', '', 'grid');
    list.filter(x => x.url.startsWith('https://')).forEach(x => {
      const card = el('article', '', 'card exam'), a = el('a', label, 'btn');
      const y = ['الصف الأول الثانوي', 'الصف الثاني الثانوي', 'الصف الثالث الثانوي'].indexOf(x.year) + 1;
      if (x.type === 'exam' && y) a.href = 'grade.html?y=' + y + '&t=exam';
      else { a.href = x.url; a.target = '_blank'; a.rel = 'noopener'; }
      card.append(el('h3', x.year), el('p', x.title), a);
      grid.append(card);
    });
    box.querySelectorAll(':scope > .grid, :scope > p').forEach(e => e.remove());
    box.append(grid);
  };
  put('exams', items.filter(x => x.type === 'exam'), 'دخول الاختبار');
  put('work', items.filter(x => x.type === 'lesson'), 'فتح');
});
