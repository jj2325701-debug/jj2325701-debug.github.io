// عمل الامتحانات وعرض النتائج
(() => {
  const mk = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const qs = mk('div', { id: 'qs' });
  const year = mk('select', {}, ...['الصف الأول الثانوي', 'الصف الثاني الثانوي', 'الصف الثالث الثانوي'].map(y => new Option(y, y)));
  const title = mk('input', { placeholder: 'عنوان الامتحان', required: true });
  const mins = mk('input', { type: 'number', min: 1, placeholder: 'المدة بالدقائق', required: true });
  let count = 0;
  function addEssay() {
    const box = mk('div', { className: 'item' }, mk('input', { className: 'qt', placeholder: 'نص السؤال المقالي', required: true }),
      mk('input', { className: 'marks', type: 'number', min: 1, placeholder: 'درجة السؤال', required: true }));
    box.append(mk('button', { type: 'button', textContent: 'حذف السؤال', onclick: () => box.remove() }));
    qs.append(box);
  }
  function addQuestion() {
    const n = count++;
    const box = mk('div', { className: 'item' }, mk('input', { className: 'qt', placeholder: 'نص السؤال', required: true }),
      mk('small', {}, 'علّم على الإجابة الصح. في الصح والغلط املا اختيارين بس.'));
    for (let i = 0; i < 4; i++) box.append(mk('div', { style: 'display:flex;gap:8px' },
      mk('input', { type: 'radio', name: 'c' + n, value: i, checked: !i, style: 'width:24px' }),
      mk('input', { className: 'opt', placeholder: 'اختيار ' + (i + 1), required: i < 2 })));
    box.append(mk('button', { type: 'button', textContent: 'حذف السؤال', onclick: () => box.remove() }));
    qs.append(box);
  }
  const form = mk('form', { id: 'examForm' }, year, title, mins, qs,
    mk('button', { type: 'button', textContent: '+ سؤال جديد', onclick: addQuestion }),
    mk('button', { type: 'button', textContent: '+ سؤال مقالي', onclick: addEssay }),
    mk('button', { textContent: 'نشر الامتحان' }));
  form.onsubmit = e => {
    e.preventDefault();
    run(async () => {
      const key = [], questions = [...qs.children].map(box => {
        const marks = box.querySelector('.marks');
        if (marks) { key.push(-1); return { text: box.querySelector('.qt').value.trim(), essay: true, marks: +marks.value }; }
        const picked = box.querySelector(':checked').value, options = [];
        box.querySelectorAll('.opt').forEach((o, i) => {
          if (!o.value.trim()) return;
          if (String(i) === picked) key.push(options.length);
          options.push(o.value.trim());
        });
        if (key.length !== [...qs.children].indexOf(box) + 1) throw new Error('فيه سؤال إجابته الصح فاضية');
        return { text: box.querySelector('.qt').value.trim(), options };
      });
      if (!questions.length) throw new Error('ضيف سؤال واحد على الأقل');
      const id = String(Date.now()), batch = db.batch();
      batch.set(db.collection('content').doc(id), {
        type: 'exam', year: year.value, title: title.value.trim(), minutes: mins.value,
        questions: JSON.stringify(questions), url: new URL('exam.html?id=' + id, location.href.split('#')[0]).href
      });
      batch.set(db.collection('keys').doc(id), { answers: key });
      await batch.commit();
      form.reset(); qs.replaceChildren(); addQuestion(); await list(); await exams();
    }, 'تم نشر الامتحان');
  };

  const pick = mk('select', { id: 'pick' }), out = mk('div', { id: 'resultList' });
  async function exams() {
    const s = await db.collection('content').get();
    pick.replaceChildren(new Option('اختار الامتحان', ''),
      ...s.docs.filter(d => d.data().questions).map(d => new Option(d.data().title + ' — ' + d.data().year, d.id)));
  }
  pick.onchange = () => pick.value && run(async () => {
    const key = (await db.collection('keys').doc(pick.value).get()).data().answers;
    const questions = JSON.parse((await db.collection('content').doc(pick.value).get()).data().questions);
    const max = questions.reduce((t, q) => t + (q.essay ? q.marks : 0), 0);
    const s = await db.collection('results').where('examId', '==', pick.value).get();
    out.replaceChildren(card('عدد اللي حلوا: ' + s.size), ...s.docs.map(d => {
      const x = d.data(), auto = key.filter((a, i) => a >= 0 && x.answers[i] === a).length;
      const box = card(x.name + ' — الاختياري: ' + auto + ' من ' + key.filter(a => a >= 0).length);
      if (!max) return box;
      questions.forEach((q, i) => {
        if (q.essay) box.append(mk('b', {}, q.text), mk('p', { style: 'white-space:pre-wrap' }, x.answers[i] || 'مجاوبش'));
      });
      const grade = mk('input', { type: 'number', min: 0, max, step: 'any', value: x.essay ?? '', placeholder: 'درجة المقالي من ' + max });
      box.append(grade, mk('button', { type: 'button', textContent: 'حفظ الدرجة', style: 'background:#57309a', onclick: () => run(async () => {
        const v = Number(grade.value);
        if (grade.value === '' || v < 0 || v > max) throw new Error('الدرجة لازم تكون من 0 لـ ' + max);
        await d.ref.update({ essay: v });
      }, 'تم الحفظ') }));
      return box;
    }));
  });

  const rulesBox = mk('textarea', { id: 'newRules', rows: 12, dir: 'ltr', readOnly: true });
  const students = [...$('panel').children].find(e => e.textContent === 'الطلاب المسجلين');
  students.before(
    mk('h3', {}, 'عمل امتحان'), form,
    mk('h3', {}, 'نتائج الامتحانات'), pick, out,
    mk('h3', {}, 'قواعد Firebase الجديدة'), rulesBox);
  addQuestion();

  auth.onAuthStateChanged(u => {
    if (!u) return;
    rulesBox.value = rules(u.uid).replace('match /users/{uid}', `match /keys/{id} {
      allow write: if teacher();
      allow read: if teacher() || (request.auth != null &&
        exists(/databases/$(database)/documents/results/$(id + '_' + request.auth.uid)));
    }
    match /results/{rid} {
      allow get: if teacher() || (request.auth != null && rid.split('_')[1] == request.auth.uid);
      allow list, delete, update: if teacher();
      allow create: if request.auth != null && !('essay' in request.resource.data) && request.resource.data.uid == request.auth.uid
        && rid == request.resource.data.examId + '_' + request.auth.uid;
    }
    match /users/{uid}`);
    exams().catch(() => {});
  });
})();
