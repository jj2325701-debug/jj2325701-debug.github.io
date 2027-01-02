// المساعد الذكي
const SITE_KEY = '6LfHp1YuAAAAAIs9tlBv4hx38xtqzg_9F0xxYdDd';
const MODEL = 'gemini-3.8-flash';
const V = 'https://www.gstatic.com/firebasejs/12.15.0/';

if (SITE_KEY) {
  const mk = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const css = mk('style', { textContent: `
  #robot{position:fixed;bottom:12px;left:12px;z-index:60;width:76px;height:84px;padding:0;border:0;background:none;cursor:pointer;animation:rb-float 2.4s ease-in-out infinite}
  #robot svg{width:100%;height:100%;filter:drop-shadow(0 6px 10px #0006)}
  #robot .eye{animation:rb-blink 3.5s infinite;transform-box:fill-box;transform-origin:center}
  #robot .arm{animation:rb-wave 1.2s ease-in-out 4;transform-origin:78px 62px}
  #hello{position:fixed;bottom:100px;left:12px;z-index:60;max-width:240px;padding:12px 14px;border:2px solid #57309a;border-radius:18px 18px 18px 4px;background:#fff;color:#14111c;font:700 15px/1.7 Cairo,sans-serif;box-shadow:0 8px 24px #0004;cursor:pointer;animation:rb-pop .4s ease-out}
  #hello[hidden]{display:none}
  @keyframes rb-float{50%{transform:translateY(-9px)}}
  @keyframes rb-blink{92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
  @keyframes rb-wave{50%{transform:rotate(-35deg)}}
  @keyframes rb-pop{from{opacity:0;transform:scale(.6)}}
  @media(prefers-reduced-motion:reduce){#robot,#robot *,#hello{animation:none!important}}` });
  document.head.append(css);
  const open = mk('button', { type: 'button', id: 'robot', ariaLabel: 'اسأل المساعد' });
  open.innerHTML = `<svg viewBox="0 0 100 110">
    <path d="M50 18V8" stroke="#57309a" stroke-width="5"/><circle cx="50" cy="8" r="6" fill="#7ef0ff"/>
    <rect x="16" y="18" width="68" height="46" rx="18" fill="#57309a"/><rect x="25" y="27" width="50" height="28" rx="12" fill="#14111c"/>
    <circle class="eye" cx="39" cy="39" r="6" fill="#7ef0ff"/><circle class="eye" cx="61" cy="39" r="6" fill="#7ef0ff"/>
    <path d="M42 48q8 5 16 0" stroke="#7ef0ff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="28" y="68" width="44" height="34" rx="14" fill="#6d42b8"/><circle cx="50" cy="84" r="7" fill="#7ef0ff"/>
    <path d="M26 74L13 90" stroke="#57309a" stroke-width="9" stroke-linecap="round"/>
    <path class="arm" d="M75 74L90 52" stroke="#57309a" stroke-width="9" stroke-linecap="round"/></svg>`;
  const hello = mk('div', { id: 'hello', dir: 'rtl', hidden: true, textContent: 'لو في مشكلة بتواجهك، أنا أقدر أساعدك. محتاج حاجة؟ 👋' });
  document.body.append(hello);
  const greet = setTimeout(() => { hello.hidden = false; setTimeout(() => { hello.hidden = true; }, 9000); }, 1200);
  const panel = mk('div', { dir: 'rtl', hidden: true });
  panel.style.cssText = 'position:fixed;bottom:104px;left:12px;right:12px;max-width:380px;height:60vh;z-index:60;background:#fff;color:#14111c;border-radius:18px;box-shadow:0 10px 40px #0008;overflow:hidden;font:16px/1.7 Cairo,sans-serif';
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
  open.onclick = () => { clearTimeout(greet); hello.hidden = true; panel.hidden = !panel.hidden; };
  hello.onclick = () => open.onclick();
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
