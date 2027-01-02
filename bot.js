// المساعد الذكي
const SITE_KEY = '6LfHp1YuAAAAAIs9tlBv4hx38xtqzg_9F0xxYdDd';
const MODEL = 'gemini-3.8-flash';
const V = 'https://www.gstatic.com/firebasejs/12.15.0/';

if (SITE_KEY) {
  const mk = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const open = mk('button', { type: 'button', textContent: '💬 اسأل المساعد' });
  open.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:60;border:0;border-radius:99px;padding:14px 18px;background:#57309a;color:#fff;font:700 16px Cairo,sans-serif;box-shadow:0 6px 20px #0006';
  const panel = mk('div', { dir: 'rtl', hidden: true });
  panel.style.cssText = 'position:fixed;bottom:80px;left:12px;right:12px;max-width:380px;height:65vh;z-index:60;background:#fff;color:#14111c;border-radius:18px;box-shadow:0 10px 40px #0008;overflow:hidden;font:16px/1.7 Cairo,sans-serif';
  const box = mk('div'); box.style.cssText = 'display:flex;flex-direction:column;height:100%';
  const log = mk('div'); log.style.cssText = 'flex:1;overflow-y:auto;padding:12px';
  const form = mk('form'); form.style.cssText = 'display:flex;gap:6px;padding:8px;border-top:1px solid #ddd';
  const input = mk('input', { placeholder: 'اكتب سؤالك في العربي', maxLength: 500, required: true });
  input.style.cssText = 'flex:1;min-width:0;padding:10px;border-radius:99px;border:2px solid #57309a55;font:inherit';
  const send = mk('button', { textContent: 'إرسال' });
  send.style.cssText = 'border:0;border-radius:99px;padding:0 16px;background:#57309a;color:#fff;font:inherit';
  const say = (text, mine) => {
    const m = mk('p', { textContent: text });
    m.style.cssText = `white-space:pre-wrap;margin:6px 0;padding:8px 12px;border-radius:14px;background:${mine ? '#e9ddff' : '#f1f1f5'}`;
    log.append(m); log.scrollTop = log.scrollHeight;
    return m;
  };
  form.append(input, send); box.append(log, form); panel.append(box); document.body.append(panel, open);
  open.onclick = () => { panel.hidden = !panel.hidden; };
  say('أهلًا! أنا مساعد المنصة. اسألني في النحو والبلاغة. ممكن أغلط، فراجع مع المدرس. ومتكتبش بياناتك الشخصية.');

  let chat;
  async function start() {
    const [{ initializeApp }, check, ai] = await Promise.all(['app', 'app-check', 'ai'].map(n => import(V + 'firebase-' + n + '.js')));
    const app = initializeApp({ apiKey: 'AIzaSyC0oGhNmQnEYkd6GI7UdE6MHkVaM3OmLq4', authDomain: 'yassein-fccc7.firebaseapp.com', projectId: 'yassein-fccc7', appId: '1:502318045628:web:17a3bd118e2840a72eb3b9' }, 'bot');
    check.initializeAppCheck(app, { provider: new check.ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true });
    const model = ai.getGenerativeModel(ai.getAI(app, { backend: new ai.GoogleAIBackend() }), {
      model: MODEL,
      systemInstruction: 'أنت مساعد منصة MR Yassein Zaher للغة العربية لطلاب الثانوية. اشرح ببساطة وباختصار وبأمثلة. أجب فقط عن اللغة العربية والمذاكرة واستخدام المنصة، واعتذر بلطف عن غير ذلك. لا تعطِ إجابات امتحانات المنصة. إن لم تكن متأكدًا فقل ذلك.'
    });
    return model.startChat();
  }
  form.onsubmit = async e => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    say(q, true); input.value = ''; send.disabled = true;
    const m = say('بفكر...');
    try {
      chat = chat || await start();
      m.textContent = (await chat.sendMessage(q)).response.text();
    } catch (err) {
      console.error(err);
      m.textContent = 'معلش، حصلت مشكلة. جرّب تاني بعد شوية.';
    }
    send.disabled = false;
  };
}
