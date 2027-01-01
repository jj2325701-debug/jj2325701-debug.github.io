// ====== ضع بيانات مشروعك من Firebase هنا ======
const firebaseConfig = {
  apiKey: "AIzaSyC0oGhNmQnEYkd6GI7UdE6MHkVaM3OmLq4",
  authDomain: "yassein-fccc7.firebaseapp.com",
  projectId: "yassein-fccc7",
  appId: "1:502318045628:web:17a3bd118e2840a72eb3b9"
};
// ==============================================

const $ = id => document.getElementById(id);
const live = !!firebaseConfig.apiKey;
let auth, db, user, timer;

function toast(msg){
  $('toast').textContent = msg; $('toast').classList.add('show');
  clearTimeout(timer); timer = setTimeout(()=>$('toast').classList.remove('show'), 3500);
}
function show(id){
  ['box','profile','done'].forEach(x => $(x).style.display = x===id ? 'block' : 'none');
}
function nextPage(){ const n = sessionStorage.getItem('next') || ''; return n.startsWith('grade.html') ? n : 'index.html'; }
function welcome(name){ document.querySelector('#done a[href="index.html"]')?.setAttribute('href', nextPage()); $('hello').textContent = 'أهلاً ' + name; show('done'); }
function askProfile(name){ $('pForm').name.value = name || ''; show('profile'); }

const errors = {
  'auth/email-already-in-use':'الإيميل مسجل من قبل',
  'auth/invalid-credential':'الإيميل أو كلمة السر غير صحيحة',
  'auth/popup-closed-by-user':'تم إغلاق نافذة جوجل',
  'auth/popup-blocked':'المتصفح منع النافذة، اسمح بالنوافذ المنبثقة',
  'auth/unauthorized-domain':'أضف هذا الدومين في Firebase ← Authorized domains'
};
const fail = e => toast(errors[e.code] || 'حدث خطأ: ' + (e.code || e.message));

if (live) {
  firebase.initializeApp(firebaseConfig);
  auth = firebase.auth(); db = firebase.firestore();
  auth.onAuthStateChanged(async u => {
    user = u;
    if (!u) return show('box');
    // حساب المدرس يفتح لوحة التحكم
    try { await db.collection('admin').doc('check').get(); return location.replace(nextPage()); }
    catch (e) {}
    try {
      const snap = await db.collection('users').doc(u.uid).get();
      snap.exists ? location.replace(nextPage()) : askProfile(u.displayName || $('upForm').name.value);
    } catch (e) { fail(e); }
  });
} else {
  // بدون Firebase: تُحفظ بيانات الطالب في Netlify Forms
}

// أيقونات التواصل
const google = '<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.200 9 3.6l6.700-6.700C35.600 2.600 30.200 0 24 0 14.600 0 6.500 5.400 2.600 13.200l7.800 6.100C12.300 13.600 17.700 9.500 24 9.5z"/><path fill="#4285F4" d="M47 24.500c0-1.600-.1-3.100-.4-4.500H24v9h12.900c-.6 3-2.3 5.500-4.800 7.200l7.600 5.900C44.100 38 47 31.800 47 24.500z"/><path fill="#FBBC05" d="M10.400 28.700a14.500 14.500 0 010-9.400l-7.800-6.100a24 24 0 000 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.3 0-11.7-4.1-13.6-9.9l-7.8 6.100C6.500 42.600 14.600 48 24 48z"/></svg>';
document.querySelectorAll('.icons').forEach(el => {
  el.innerHTML = `<button type="button" data-p="google" aria-label="Google">${google}</button>
  <button type="button" aria-label="Facebook">f</button>
  <button type="button" aria-label="GitHub"><svg width="18" height="18" viewBox="0 0 16 16"><path d="M8 0C3.6 0 0 3.6 0 8c0 3.5 2.3 6.5 5.5 7.6.4.1.5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.200 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.600-.9-3.600-4 0-.9.3-1.600.8-2.100-.1-.2-.4-1 .1-2.100 0 0 .7-.2 2.200.8a7.500 7.500 0 014 0c1.500-1 2.200-.8 2.200-.8.4 1.100.2 1.900.1 2.100.5.6.8 1.300.8 2.100 0 3.100-1.900 3.700-3.700 3.900.3.3.6.8.6 1.500v2.200c0 .2.1.5.6.4A8 8 0 0016 8c0-4.400-3.600-8-8-8z"/></svg></button>
  <button type="button" aria-label="LinkedIn">in</button>`;
});

document.querySelectorAll('.icons button').forEach(b => b.onclick = () => {
  if (!b.dataset.p) return toast('المتاح حالياً هو التسجيل بجوجل');
  if (!live) return netlifyGoogle();
  const provider = new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' }); // يعرض قائمة الحسابات كل مرة
  auth.signInWithPopup(provider).catch(fail);
});

$('toUp').onclick = () => $('box').classList.add('active');
$('toIn').onclick = () => $('box').classList.remove('active');

$('upForm').onsubmit = async e => {
  e.preventDefault();
  const f = e.target;
  if (!live) { $('pForm').email.value = f.email.value; return askProfile(f.name.value); }
  try { await auth.createUserWithEmailAndPassword(f.email.value, f.password.value); }
  catch (err) { fail(err); }
};
$('inForm').onsubmit = e => {
  e.preventDefault();
  const f = e.target;
  if (!live) { $('pForm').email.value = f.email.value; return askProfile(''); }
  auth.signInWithEmailAndPassword(f.email.value, f.password.value).catch(fail);
};
$('forgot').onclick = e => {
  e.preventDefault();
  const email = $('inForm').email.value;
  if (!email) return toast('اكتب الإيميل أولاً');
  if (!live) return toast('استعادة كلمة السر تعمل بعد ربط Firebase');
  auth.sendPasswordResetEmail(email).then(()=>toast('أرسلنا رابط الاستعادة لإيميلك')).catch(fail);
};

// تحويل الأرقام العربية وحذف المسافات
const clean = v => v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g,'');

$('pForm').onsubmit = async e => {
  e.preventDefault();
  const f = e.target;
  const data = { name: f.name.value.trim(), phone: clean(f.phone.value), guardian: clean(f.guardian.value) };
  if (!data.name) return toast('اكتب اسمك');
  if (![data.phone, data.guardian].every(n => /^\+?\d{9,15}$/.test(n))) return toast('اكتب أرقام هاتف صحيحة');
  if (data.phone === data.guardian) return toast('رقم ولي الأمر يجب أن يختلف عن رقمك');
  const btn = f.querySelector('.btn'); btn.disabled = true;
  try {
    if (live) await db.collection('users').doc(user.uid).set({ ...data, email: user.email });
    else {
      const body = new URLSearchParams({ 'form-name': 'students', email: f.email.value, ...data });
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      if (!res.ok) throw new Error('save');
      if (token) await api({ method: 'PUT', body: JSON.stringify({ data: { full_name: data.name, phone: data.phone, guardian: data.guardian } }) });
    }
    welcome(data.name);
  } catch (err) { live ? fail(err) : toast('لم يتم الحفظ. تأكد من الإنترنت وأن الموقع مرفوع على Netlify'); }
  btn.disabled = false;
};

$('out').onclick = () => {
  document.querySelectorAll('form').forEach(f => f.reset());
  token = '';
  live ? auth.signOut() : show('box');
};

// ====== الدخول بجوجل عن طريق Netlify Identity ======
const ID = '/.netlify/identity';
let token = '';
async function netlifyGoogle(){
  try {
    const res = await fetch(ID + '/settings');
    if (!res.ok || !(await res.json()).external.google) throw new Error('off');
    location.href = ID + '/authorize?provider=google';
  } catch (e) { toast('فعّل Identity ثم Google من لوحة Netlify أولاً'); }
}
async function api(options = {}){
  const res = await fetch(ID + '/user', { ...options, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } });
  if (!res.ok) throw new Error('identity');
  return res.json();
}
// الرجوع من صفحة جوجل
(async () => {
  const hash = new URLSearchParams(location.hash.slice(1));
  if (live || !(hash.get('access_token') || hash.get('error'))) return;
  history.replaceState(null, '', location.pathname);
  if (hash.get('error')) return toast('لم يكتمل تسجيل الدخول بجوجل');
  token = hash.get('access_token');
  try {
    const u = await api(), m = u.user_metadata || {};
    $('pForm').email.value = u.email;
    m.guardian ? welcome(m.full_name) : askProfile(m.full_name);
  } catch (e) { toast('تعذر تسجيل الدخول، حاول مرة أخرى'); }
})();
