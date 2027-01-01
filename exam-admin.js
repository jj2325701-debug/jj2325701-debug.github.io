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

  const lYear = mk('select', {}, ...[...year.options].map(o => new Option(o.value, o.value)));
  const lTitle = mk('input', { placeholder: 'اسم الحصة أو الكورس', required: true });
  const lUrl = mk('input', { type: 'url', dir: 'ltr', placeholder: 'https:// رابط الفيديو أو أي رابط' });
  const lVid = mk('input', { type: 'file', accept: 'video/*' });
  const upload = file => new Promise((ok, fail) => {
    const data = new FormData(), x = new XMLHttpRequest();
    data.append('upload_preset', 'yassein_video');
    data.append('file', file);
    x.open('POST', 'https://api.cloudinary.com/v1_1/eoaov2oa/video/upload');
    x.upload.onprogress = e => { if (e.lengthComputable) $('msg').textContent = 'جاري رفع الفيديو ' + Math.round(e.loaded / e.total * 100) + '%'; };
    x.onload = () => {
      let r = {};
      try { r = JSON.parse(x.responseText); } catch (e) {}
      if (x.status === 200 && r.secure_url) ok(r.secure_url.replace(/\.\w+$/, '.mp4'));
      else fail(new Error(r.error?.message || 'فشل رفع الفيديو'));
    };
    x.onerror = () => fail(new Error('النت قطع أثناء الرفع'));
    x.send(data);
  });
  const lImg = mk('input', { type: 'file', accept: 'image/*' });
  const lesson = mk('form', {}, lYear, lTitle, mk('label', {}, 'صورة الحصة', lImg), mk('label', {}, 'ارفع فيديو من الموبايل (أقصى 100 ميجا)', lVid), mk('small', {}, 'أو حط رابط (الفيديو والرابط اختياريين):'), lUrl, mk('button', { textContent: 'نشر الحصة' }));
  lesson.onsubmit = e => {
    e.preventDefault();
    run(async () => {
      let video = lUrl.value.trim();
      const file = lVid.files[0];
      if (file && file.size > 100 * 1024 * 1024) throw new Error('الفيديو أكبر من 100 ميجا');
      if (!file && video && !video.startsWith('https://')) throw new Error('الرابط لازم يبدأ بـ https://');
      let image = '';
      if (lImg.files[0]) {
        const b = await createImageBitmap(lImg.files[0]), s = Math.min(1, 600 / b.width), c = mk('canvas');
        c.width = b.width * s; c.height = b.height * s;
        c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
        image = c.toDataURL('image/jpeg', .7);
      }
      if (file) {
        const button = lesson.querySelector('button');
        button.disabled = true;
        try { video = await upload(file); } finally { button.disabled = false; }
        lUrl.value = video; lVid.value = '';
      }
      const id = String(Date.now());
      await db.collection('content').doc(id).set({
        type: 'lesson', year: lYear.value, title: lTitle.value.trim(), image, video,
        url: new URL('lesson.html?id=' + id, location.href.split('#')[0]).href
      });
      lesson.reset(); await list();
    }, 'تم نشر الحصة');
  };

  const rulesBox = mk('textarea', { id: 'newRules', rows: 12, dir: 'ltr', readOnly: true });
  const students = [...$('panel').children].find(e => e.textContent === 'الطلاب المسجلين');
  students.before(
    mk('h3', {}, 'إضافة حصة'), lesson,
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
