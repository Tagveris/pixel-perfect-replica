let REQ_LANG = 'en';
const CSS = ':root{--bg:#080b10;--surface:#0f141c;--surface2:#141b25;--line:#1e2733;--text:#e8eef6;--muted:#8b9bb0;--accent:#2ee6a8}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased}a{color:var(--accent);text-decoration:none}.wrap{max-width:1120px;margin:0 auto;padding:0 20px}.nav{position:sticky;top:0;z-index:50;background:rgba(8,11,16,.82);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}.nav .wrap{display:flex;align-items:center;gap:26px;height:66px}.brand{font-weight:800;letter-spacing:.14em;font-size:15px;color:#fff}.brand span{color:var(--accent)}.nav a.link{color:var(--muted);font-size:14px;font-weight:500}.nav a.link:hover{color:#fff}.sp{flex:1}.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 18px;border-radius:10px;border:1px solid transparent;font-weight:600;font-size:14px;cursor:pointer;transition:.15s;font-family:inherit}.btn-p{background:var(--accent);color:#04120c}.btn-p:hover{filter:brightness(1.08)}.btn-g{background:transparent;border-color:var(--line);color:var(--text)}.btn-g:hover{border-color:#33414f}.btn-s{padding:6px 11px;font-size:12px;border-radius:8px;background:transparent;border:1px solid var(--line);color:var(--text);cursor:pointer;font-family:inherit}.btn-s:hover{border-color:#33414f}.btn:disabled{opacity:.6;cursor:default}main{padding:48px 0 80px}.card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:28px}.auth{max-width:460px;margin:0 auto}h1{font-size:30px;line-height:1.2;margin:0 0 8px;letter-spacing:-.02em}h2{font-size:17px;margin:0 0 16px}p.sub{color:var(--muted);margin:0 0 24px;font-size:15px}label{display:block;font-size:13px;font-weight:600;color:var(--muted);margin:0 0 6px}input,select,textarea{width:100%;padding:11px 13px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font-size:14px;font-family:inherit;outline:none}input:focus,select:focus,textarea:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(46,230,168,.12)}.field{margin-bottom:16px}.row{display:grid;grid-template-columns:1fr 1fr;gap:14px}.msg{margin-top:16px;padding:12px 14px;border-radius:10px;font-size:14px;display:none}.msg.err{display:block;background:rgba(248,113,113,.1);border:1px solid rgba(248,113,113,.35);color:#fca5a5}.msg.ok{display:block;background:rgba(46,230,168,.1);border:1px solid rgba(46,230,168,.35);color:#6ee7b7}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px}.stat{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px}.stat .n{font-size:26px;font-weight:800;letter-spacing:-.02em}.stat .l{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}table{width:100%;border-collapse:collapse;font-size:14px}th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);padding:10px 12px;border-bottom:1px solid var(--line)}td{padding:12px;border-bottom:1px solid var(--line);vertical-align:top}tr:last-child td{border-bottom:none}.badge{display:inline-block;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em}.b-ok{background:rgba(46,230,168,.14);color:#6ee7b7}.b-warn{background:rgba(251,191,36,.14);color:#fcd34d}.b-bad{background:rgba(248,113,113,.14);color:#fca5a5}.b-mut{background:rgba(139,155,176,.14);color:#9fb0c4}.grid2{display:grid;grid-template-columns:1.35fr 1fr;gap:22px;align-items:start}.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px}.muted{color:var(--muted)}.qr{background:#fff;border-radius:8px;padding:6px;display:inline-block;line-height:0}.acts{display:flex;gap:6px;flex-wrap:wrap}.tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px}.tab{padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--muted);font-size:13px;font-weight:600;cursor:pointer;font-family:inherit}.tab.on{background:var(--accent);color:#04120c;border-color:var(--accent)}.hide{display:none}.dpp{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;margin-top:14px;font-size:14px}.dpp div span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}@media(max-width:820px){.stats{grid-template-columns:1fr 1fr}.grid2{grid-template-columns:1fr}.row{grid-template-columns:1fr}.dpp{grid-template-columns:1fr}.nav a.link{display:none}.nav .wrap{gap:12px}}';
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function langOf(request) {
  try { const q = new URL(request.url).searchParams.get('lang'); if (q === 'lt' || q === 'en') return q; } catch (e) {}
  const c = request.headers.get('cookie') || '';
  const m = c.match(/(?:^|;\s*)tgvai_lang=(lt|en)/);
  return m ? m[1] : 'en';
}

function pricingPage(lang) {
  const L = lang === 'lt';
  const plans = [
    
    {
      name: 'STARTER',
      price: L ? '19 €' : '€19',
      period: L ? '/ mėn. be PVM' : '/ month excl. VAT',
      desc: L ? 'Mažam gamintojui, norinčiam pradėti.' : 'For a small manufacturer getting started.',
      features: L ? ['Iki 5 produktų modelių', 'Iki 100 aktyvių vienetų žymų', 'QR kodų generavimas', 'Vieši produkto puslapiai ir DPP', 'Autentiškumo patikros rezultatai', 'Pagrindinė skenavimų istorija'] : ['Up to 5 product models', 'Up to 100 active unit tags', 'QR code generation', 'Public product pages and DPP', 'Authenticity verification results', 'Basic scan history'],
      cta: L ? 'Pasirinkti STARTER' : 'Choose STARTER',
      href: '/register?plan=starter',
      featured: false
    },
    {
      name: 'PRO',
      price: L ? '49 €' : '€49',
      period: L ? '/ mėn. be PVM' : '/ month excl. VAT',
      desc: L ? 'Augančiam gamintojui.' : 'For a growing manufacturer.',
      features: L ? ['Iki 25 produktų modelių', 'Iki 1 000 aktyvių vienetų žymų', 'DPP ir QR/NFC žymų valdymas', 'Prioritetinė pagalba', 'Išsamesnė skenavimų analizė', 'Gamintojo ir produkto valdymas'] : ['Up to 25 product models', 'Up to 1,000 active unit tags', 'DPP and QR/NFC tag management', 'Priority support', 'More detailed scan analytics', 'Manufacturer and product management'],
      cta: L ? 'Pasirinkti PRO' : 'Choose PRO',
      href: '/register?plan=business',
      featured: true
    },
    {
      name: 'BUSINESS',
      price: L ? '99 €' : '€99',
      period: L ? '/ mėn. be PVM' : '/ month excl. VAT',
      desc: L ? 'Didesnėms įmonėms.' : 'For larger companies.',
      features: L ? ['Iki 100 produktų modelių', 'Iki 5 000 aktyvių vienetų žymų', 'Keli darbuotojai', 'Didesni žymų kiekiai', 'Pagalba diegiant sistemą', 'Individualus pasiūlymas didesniems kiekiams'] : ['Up to 100 product models', 'Up to 5,000 active unit tags', 'Multiple team members', 'Higher tag volumes', 'Onboarding assistance', 'Custom quote for larger volumes'],
      cta: L ? 'Pasirinkti BUSINESS' : 'Choose BUSINESS',
      href: '/register?plan=pro',
      featured: false
    }
  ];
  let cards = '';
  for (const pl of plans) {
    let li = '';
    for (const f of pl.features) {
      li += '<li style="margin:0 0 9px;padding-left:22px;position:relative;font-size:14px"><span style="position:absolute;left:0;color:var(--accent);font-weight:700">✓</span>' + f + '</li>';
    }
    cards += '<div class="card" style="padding:26px;display:flex;flex-direction:column;' + (pl.featured ? 'border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)' : '') + '">' +
      (pl.featured ? '<span class="badge b-ok" style="align-self:flex-start;margin-bottom:12px">' + (L ? 'Rekomenduojama' : 'Recommended') + '</span>' : '') +
      '<div style="font-size:13px;letter-spacing:.1em;color:var(--muted);font-weight:700">' + pl.name + '</div>' +
      '<div style="display:flex;align-items:baseline;gap:8px;margin:12px 0 6px"><span style="font-size:36px;font-weight:800;line-height:1">' + pl.price + '</span><span style="color:var(--muted);font-size:13px">' + pl.period + '</span></div>' +
      '<p class="muted" style="margin:0 0 18px;font-size:14px">' + pl.desc + '</p>' +
      '<ul style="list-style:none;padding:0;margin:0 0 22px">' + li + '</ul>' +
      '<a class="btn ' + (pl.featured ? 'btn-p' : 'btn-g') + '" style="margin-top:auto;text-align:center" href="' + pl.href + '">' + pl.cta + '</a>' +
      '</div>';
  }
  const body = '<section class="wrap" style="padding:44px 0 64px">' +
    '<p class="muted" style="margin:0 0 8px;font-size:13px;letter-spacing:.1em;text-transform:uppercase">' + (L ? 'Kainodara' : 'Pricing') + '</p>' +
    '<h1 style="margin:0 0 12px;font-size:38px;line-height:1.15">' + (L ? 'Planas kiekvienam gamintojui' : 'A plan for every manufacturer') + '</h1>' +
    '<p class="muted" style="margin:0 0 34px;max-width:640px;font-size:16px">' + (L ? 'Pasirinkite planą pagal žymų kiekį. Visos kainos nurodytos be PVM.' : 'Choose a plan that fits your tag volume. All prices exclude VAT.') + '</p>' +
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;align-items:stretch">' + cards + '</div>' +
    '<p class="muted" style="margin:28px 0 0;font-size:13px">' + (L ? 'Reikia daugiau nei 5 000 žymų ar individualaus sprendimo? Susisiekite su mumis.' : 'Need more than 5,000 tags or a custom setup? Get in touch.') + '</p>' +
    '</section>';
  return page(L ? 'Kainos' : 'Pricing', body, { indexable: true, path: '/pricing', description: L ? 'TAGVERIS kainodara: STARTER, PRO ir BUSINESS planai gamintojams.' : 'TAGVERIS pricing: STARTER, PRO and BUSINESS plans for manufacturers.' });
}

function nav() {
  const L = REQ_LANG === 'lt';
  return '<header class="nav"><div class="wrap">' +
    '<a class="brand" href="/">TAG<span>VERIS</span></a>' +
    '<a class="link" href="/">' + (L ? 'Pagrindinis' : 'Home') + '</a>' +
    '<a class="link" href="/verify">' + (L ? 'Patikrinti produktą' : 'Verify product') + '</a>' +
    '<a class="link" href="/pricing">' + (L ? 'Kainos' : 'Pricing') + '</a>' +
    '<a class="link" href="/solutions">' + (L ? 'Sprendimai' : 'Solutions') + '</a>' +
    '<a class="link" href="/shop">' + (L ? 'Parduotuvė' : 'Shop') + '</a>' +
    '<a class="link" href="/dashboard">' + (L ? 'Valdymo skydelis' : 'Dashboard') + '</a>' +
    '<div class="sp"></div>' +
    '<a class="btn btn-g" href="/login">' + (L ? 'Prisijungti' : 'Sign in') + '</a>' +
    '<a class="btn btn-p" href="/register">' + (L ? 'Registruotis' : 'Sign up') + '</a>' +
    '</div></header>';
}
const ASSISTANT = '<style>' + "#tgvai{position:fixed;right:20px;bottom:20px;z-index:9999;font-family:Inter,-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,sans-serif}#tgvai *{box-sizing:border-box}#tgvai-btn{width:58px;height:58px;border-radius:50%;border:1px solid #1e2733;background:#2ee6a8;color:#04120c;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.45);transition:.18s}#tgvai-btn:hover{filter:brightness(1.08);transform:translateY(-2px)}#tgvai-btn svg{width:26px;height:26px}#tgvai-btn.on{background:#141b25;color:#2ee6a8}#tgvai-panel{position:absolute;right:0;bottom:72px;width:380px;max-width:calc(100vw - 32px);height:560px;max-height:calc(100vh - 120px);background:#0f141c;border:1px solid #1e2733;border-radius:16px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.55)}#tgvai-panel.hide{display:none}.tgvai-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #1e2733;background:#141b25}.tgvai-title{display:flex;align-items:center;gap:8px;font-weight:800;font-size:13px;letter-spacing:.12em;color:#fff}.tgvai-dot{width:8px;height:8px;border-radius:50%;background:#2ee6a8;box-shadow:0 0 0 3px rgba(46,230,168,.18)}.tgvai-actions{display:flex;gap:6px}.tgvai-mini{background:transparent;border:1px solid #1e2733;color:#8b9bb0;border-radius:8px;min-width:30px;height:28px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}.tgvai-mini:hover{color:#fff;border-color:#33414f}.tgvai-cta{background:#2ee6a8;color:#04120c;border:none;border-radius:8px;padding:0 10px;height:28px;display:inline-flex;align-items:center;font-size:12px;font-weight:800;text-decoration:none;font-family:inherit;white-space:nowrap}.tgvai-cta:hover{filter:brightness(1.08)}.tgvai-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}.tgvai-m{display:flex}.tgvai-m.user{justify-content:flex-end}.tgvai-b{max-width:85%;padding:10px 13px;border-radius:12px;font-size:14px;line-height:1.55;background:#141b25;border:1px solid #1e2733;color:#e8eef6;white-space:pre-wrap;word-break:break-word}.tgvai-m.user .tgvai-b{background:#2ee6a8;border-color:#2ee6a8;color:#04120c;font-weight:500}.tgvai-think .tgvai-b{color:#8b9bb0;font-style:italic}.tgvai-quick{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px}.tgvai-chip{background:transparent;border:1px solid #1e2733;color:#8b9bb0;border-radius:999px;padding:6px 11px;font-size:12px;cursor:pointer;font-family:inherit}.tgvai-chip:hover{color:#2ee6a8;border-color:#2ee6a8}.tgvai-form{display:flex;gap:8px;padding:12px 16px;border-top:1px solid #1e2733;background:#141b25}.tgvai-form input{flex:1;width:auto;padding:10px 12px;border-radius:10px;border:1px solid #1e2733;background:#0f141c;color:#e8eef6;font-size:14px;font-family:inherit;outline:none}.tgvai-form input:focus{border-color:#2ee6a8;box-shadow:0 0 0 3px rgba(46,230,168,.12)}.tgvai-send{width:40px;height:40px;flex:0 0 40px;border-radius:10px;border:none;background:#2ee6a8;color:#04120c;font-size:18px;font-weight:800;cursor:pointer}.tgvai-send:disabled{opacity:.5;cursor:default}.tgvai-foot{padding:0 16px 12px;font-size:11px;color:#6b7a8d;background:#141b25}@media(max-width:520px){#tgvai{right:12px;bottom:12px}#tgvai-panel{width:calc(100vw - 24px);height:calc(100vh - 100px);max-height:none;bottom:70px}}" + '</style>' + "<div id=\"tgvai\"><button id=\"tgvai-btn\" type=\"button\" aria-label=\"TAGVERIS asistentas\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z\"/></svg></button><div id=\"tgvai-panel\" class=\"hide\" role=\"dialog\" aria-label=\"TAGVERIS AI asistentas\"><div class=\"tgvai-head\"><div class=\"tgvai-title\"><span class=\"tgvai-dot\"></span>TAGVERIS AI</div><div class=\"tgvai-actions\"><a id=\"tgvai-cta\" class=\"tgvai-cta\" href=\"/register\">__TGVCTA__</a><button id=\"tgvai-lang\" class=\"tgvai-mini\" type=\"button\" aria-label=\"Kalba\">LT</button><button id=\"tgvai-close\" class=\"tgvai-mini\" type=\"button\" aria-label=\"Uždaryti\">&#215;</button></div></div><div id=\"tgvai-log\" class=\"tgvai-log\"></div><div id=\"tgvai-quick\" class=\"tgvai-quick\"></div><form id=\"tgvai-form\" class=\"tgvai-form\"><input id=\"tgvai-input\" type=\"text\" autocomplete=\"off\" maxlength=\"1000\" placeholder=\"Rašykite klausimą…\"><button type=\"submit\" id=\"tgvai-send\" class=\"tgvai-send\" aria-label=\"Siųsti\">&#8594;</button></form><div class=\"tgvai-foot\">TAGVERIS AI gali klysti. Dėl tikslios informacijos kreipkitės į mus.</div></div></div>" + '<script>' + "(function(){\nvar btn=document.getElementById(\"tgvai-btn\"),panel=document.getElementById(\"tgvai-panel\"),log=document.getElementById(\"tgvai-log\"),quick=document.getElementById(\"tgvai-quick\"),form=document.getElementById(\"tgvai-form\"),input=document.getElementById(\"tgvai-input\"),sendBtn=document.getElementById(\"tgvai-send\"),closeBtn=document.getElementById(\"tgvai-close\"),langBtn=document.getElementById(\"tgvai-lang\"),cta=document.getElementById(\"tgvai-cta\");\nif(!btn||!panel)return;\nvar lang=\"en\",msgs=[],busy=false,started=false;try{var cm=document.cookie.match(/(?:^|;\\s*)tgvai_lang=(lt|en)/);if(cm){lang=cm[1];}else{var sv=localStorage.getItem(\"tgvai_lang\");if(sv===\"lt\"||sv===\"en\")lang=sv;}}catch(e){}\nvar T={\nlt:{ph:\"Rašykite klausimą…\",greet:\"Sveiki! Aš esu TAGVERIS AI asistentas. Galiu paaiškinti, kaip veikia platforma, NFC ir QR identifikavimas, skaitmeninis produkto pasas (DPP), registracija gamintojams ir produkto autentiškumo patikra. Ko norėtumėte sužinoti?\",q:[\"Kas yra TAGVERIS?\",\"Kaip veikia NFC žyma?\",\"Kas yra DPP?\",\"Kaip užregistruoti gamintoją?\",\"Kaip patikrinti produkto autentiškumą?\"],err:\"Nepavyko susisiekti su asistentu. Pabandykite dar kartą.\",think:\"Rašo…\"},\nen:{ph:\"Type your question…\",greet:\"Hello! I am the TAGVERIS AI assistant. I can explain how the platform works, NFC and QR identification, the Digital Product Passport (DPP), manufacturer registration and product authenticity checks. What would you like to know?\",q:[\"What is TAGVERIS?\",\"How does an NFC tag work?\",\"What is a DPP?\",\"How do I register as a manufacturer?\",\"How do I verify a product?\"],err:\"Could not reach the assistant. Please try again.\",think:\"Typing…\"}\n};\nfunction t(){return T[lang];}\nfunction bubble(role,text){var d=document.createElement(\"div\");d.className=\"tgvai-m \"+role;var b=document.createElement(\"div\");b.className=\"tgvai-b\";b.textContent=text;d.appendChild(b);log.appendChild(d);log.scrollTop=log.scrollHeight;return d;}\nfunction renderQuick(){quick.innerHTML=\"\";t().q.forEach(function(q){var b=document.createElement(\"button\");b.type=\"button\";b.className=\"tgvai-chip\";b.textContent=q;b.onclick=function(){sendMsg(q);};quick.appendChild(b);});}\nfunction reset(){msgs=[];log.innerHTML=\"\";renderQuick();bubble(\"bot\",t().greet);input.placeholder=t().ph;langBtn.textContent=lang===\"lt\"?\"EN\":\"LT\";if(cta)cta.textContent=lang===\"lt\"?\"Registruotis\":\"Sign up\";started=true;}\nfunction open(){panel.classList.remove(\"hide\");btn.classList.add(\"on\");if(!started)reset();setTimeout(function(){input.focus();},120);}\nfunction close(){panel.classList.add(\"hide\");btn.classList.remove(\"on\");}\nfunction sendMsg(text){text=(text||\"\").trim();if(!text||busy)return;busy=true;sendBtn.disabled=true;bubble(\"user\",text);msgs.push({role:\"user\",content:text});input.value=\"\";var think=bubble(\"bot\",t().think);think.classList.add(\"tgvai-think\");fetch(\"/api/chat\",{method:\"POST\",headers:{\"content-type\":\"application/json\"},body:JSON.stringify({messages:msgs.slice(-12),lang:lang})}).then(function(r){return r.json();}).then(function(d){if(think.parentNode)think.parentNode.removeChild(think);if(d&&d.ok&&d.reply){msgs.push({role:\"assistant\",content:d.reply});bubble(\"bot\",d.reply);}else{bubble(\"bot\",t().err);}}).catch(function(){if(think.parentNode)think.parentNode.removeChild(think);bubble(\"bot\",t().err);}).then(function(){busy=false;sendBtn.disabled=false;input.focus();});}\nbtn.onclick=function(){if(panel.classList.contains(\"hide\"))open();else close();};\ncloseBtn.onclick=close;\nlangBtn.onclick=function(){lang=lang===\"lt\"?\"en\":\"lt\";try{localStorage.setItem(\"tgvai_lang\",lang);}catch(e){}try{document.cookie=\"tgvai_lang=\"+lang+\";path=/;max-age=31536000;samesite=lax\";}catch(e){}reset();};\nform.onsubmit=function(e){e.preventDefault();sendMsg(input.value);};\ntry{var _l=(typeof lang!==\"undefined\"&&lang===\"en\")?\"en\":\"lt\";var _i=document.getElementById(\"tgvai-input\");if(_i){_i.placeholder=(_l===\"en\"?\"Ask a question...\":\"Rašykite klausimą…\");}var _s=document.getElementById(\"tgvai-send\");if(_s){_s.setAttribute(\"aria-label\",_l===\"en\"?\"Send\":\"Siųsti\");}var _b=document.getElementById(\"tgvai-btn\");if(_b){_b.setAttribute(\"aria-label\",_l===\"en\"?\"TAGVERIS assistant\":\"TAGVERIS asistentas\");}var _f=document.querySelector(\".tgvai-foot\");if(_f){_f.textContent=(_l===\"en\"?\"TAGVERIS AI can make mistakes. For exact information, contact us.\":\"TAGVERIS AI gali klysti. Dėl tikslios informacijos kreipkitės į mus.\");}}catch(e){}renderQuick();\n})();" + '</scr' + 'ipt>';

const LEGAL_NOTICE = '<div style="border:1px solid #1e2733;background:#0f141c;color:#8b9bb0;padding:14px 16px;border-radius:10px;margin:0 0 28px;font-size:14px;line-height:1.6"><strong>Service provider: TAGVERIS.</strong> TAGVERIS is not a registered legal entity; the service is provided under the TAGVERIS brand. For all data protection matters, contact: <a href="mailto:support@tagveris.com" style="color:#2ee6a8">support@tagveris.com</a>. General enquiries: <a href="mailto:info@tagveris.com" style="color:#2ee6a8">info@tagveris.com</a>. Sales: <a href="mailto:sales@tagveris.com" style="color:#2ee6a8">sales@tagveris.com</a>.</div>';
const PRIVACY_HTML = "<h2>1. Data controller</h2><p>The data controller for this website is TAGVERIS. Contact email: <strong>info@tagveris.com</strong>.</p><h2>2. What data we process</h2><ul><li><strong>Account:</strong> email address, password hash (the password itself is never stored), account status, last login time.</li><li><strong>Manufacturer:</strong> company name, contact email, country, website.</li><li><strong>Products:</strong> name, SKU, category, batch, composition, country of origin and Digital Product Passport (DPP) information.</li><li><strong>Technical data:</strong> IP address, used only for abuse prevention (rate limiting).</li><li><strong>AI assistant:</strong> the questions you enter are sent for processing. Conversation text is not stored in the database.</li></ul><h2>3. Purposes and legal basis</h2><ul><li>Operation of the account and product passport: performance of a contract.</li><li>Protection against abuse and error correction: legitimate interest.</li><li>Use of the AI assistant: your action in using the service.</li></ul><h2>4. Retention</h2><p>We keep account and company data for as long as the account is active. Upon a request to delete the account, we remove the data.</p><h2>5. Recipients</h2><p>The website is hosted on Cloudflare, Inc. infrastructure. Cloudflare processes on our behalf: website hosting, the database (D1), AI model requests (Workers AI) and email delivery. Data is not shared with third parties for marketing purposes.</p><h2>6. Your rights</h2><p>You have the right to access your data, rectify it, erase it, restrict processing, object to processing and receive your data in a portable format. Contact: info@tagveris.com.</p><h2>7. Cookies and browser storage</h2><p>We use one essential cookie <code>tgv_session</code>, required to maintain your login. Your language preference is stored in browser storage (localStorage, key <code>tgvai_lang</code>). We do not use marketing or tracking cookies. The site uses Cloudflare Web Analytics, which does not use cookies.</p><h2>8. Contact</h2><p>For privacy questions, write to: info@tagveris.com.</p>";
const TERMS_HTML = "<h2>1. Service description</h2><p>TAGVERIS is a product authenticity and Digital Product Passport (DPP) platform. Manufacturers register products and generate QR codes and NFC tags, while consumers verify product authenticity.</p><h2>2. Account</h2><p>By registering you agree to provide accurate information and to keep your login credentials secure. You are responsible for actions taken with your account.</p><h2>3. Manufacturer obligations</h2><p>The manufacturer is responsible for the accuracy of the product information provided, for linking QR and NFC tags to genuine products, and for compliance with applicable law.</p><h2>4. Content</h2><p>Creating misleading or unlawful product records is prohibited. If the rules are breached, the account may be suspended.</p><h2>5. AI assistant</h2><p>The site includes an artificial intelligence assistant. Its answers are informational and may be wrong. For any legal or commercial basis, rely only on information agreed directly with us.</p><h2>6. Liability</h2><p>The service is provided as is. This provision does not limit consumer rights that cannot be limited under applicable law.</p><h2>7. Changes</h2><p>We may update these terms. We will announce material changes on the website.</p><h2>8. Governing law</h2><p>These terms are governed by the law of the Republic of Lithuania.</p><h2>9. Contact</h2><p>For questions, write to: info@tagveris.com.</p>";
const LANG_SW = '<style>#tgvlang{position:fixed;left:12px;bottom:64px;z-index:2147483000;display:flex;gap:2px;background:#0b1118;border:1px solid #1e2733;border-radius:999px;padding:3px;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}#tgvlang button{background:transparent;border:0;color:#8b9bb0;font:700 12px/1 inherit;padding:6px 10px;border-radius:999px;cursor:pointer}#tgvlang button.on{background:#22d3a6;color:#04120c}</style><div id="tgvlang"><button type="button" data-l="lt">LT</button><button type="button" data-l="en">EN</button></div><script>(function(){var m=document.cookie.match(/(?:^|;\\s*)tgvai_lang=(lt|en)/);var cur=m?m[1]:"en";var w=document.getElementById("tgvlang");if(!w)return;var bs=w.getElementsByTagName("button");for(var i=0;i<bs.length;i++){if(bs[i].getAttribute("data-l")===cur)bs[i].className="on";bs[i].onclick=function(){document.cookie="tgvai_lang="+this.getAttribute("data-l")+";path=/;max-age=31536000;samesite=lax";location.reload();};}})();</script>';
const PRICING_FIX = "<script>(function(){var P=[{\"n\":\"STARTER\",\"p\":\"€19\",\"per\":\"/ month excl. VAT\",\"d\":\"For a small manufacturer getting started.\",\"f\":[\"Up to 5 product models\",\"Up to 100 active unit tags\",\"QR code generation\",\"Public product pages and DPP\",\"Authenticity verification results\",\"Basic scan history\"],\"c\":\"Choose STARTER\",\"hot\":false},{\"n\":\"PRO\",\"p\":\"€49\",\"per\":\"/ month excl. VAT\",\"d\":\"For a growing manufacturer.\",\"f\":[\"Up to 25 product models\",\"Up to 1,000 active unit tags\",\"DPP and QR/NFC tag management\",\"Priority support\",\"More detailed scan analytics\",\"Manufacturer and product management\"],\"c\":\"Choose PRO\",\"hot\":true},{\"n\":\"BUSINESS\",\"p\":\"€99\",\"per\":\"/ month excl. VAT\",\"d\":\"For larger companies.\",\"f\":[\"Up to 100 product models\",\"Up to 5,000 active unit tags\",\"Multiple team members\",\"Higher tag volumes\",\"Onboarding assistance\",\"Custom quote for larger volumes\"],\"c\":\"Choose BUSINESS\",\"hot\":false}];var done=0;function build(){var g=document.querySelector('#pricing .grid');if(!g)return false;if(g.getAttribute('data-tgv')==='1')return true;var h='';for(var i=0;i<P.length;i++){var p=P[i];var li='';for(var j=0;j<p.f.length;j++){li+='<li style=\"display:flex;gap:8px;margin:0 0 9px\"><span style=\"color:#14b8a6;font-weight:700\">\\u2713</span><span>'+p.f[j]+'</span></li>';}h+='<div class=\"relative flex flex-col rounded-3xl border p-8 '+(p.hot?'bg-hero text-navy-foreground shadow-elevated':'bg-card shadow-soft')+'\">'+(p.hot?'<span class=\"absolute right-6 top-6 rounded-full bg-teal-500 px-3 py-1 text-xs font-semibold text-white\">Most popular</span>':'')+'<h3 class=\"text-xl font-semibold\">'+p.n+'</h3><p class=\"mt-2 text-sm '+(p.hot?'text-navy-muted':'text-muted-foreground')+'\">'+p.d+'</p><div class=\"mt-6 flex items-baseline gap-2\"><span class=\"text-4xl font-bold\">'+p.p+'</span><span class=\"text-sm opacity-70\">'+p.per+'</span></div><ul class=\"mt-6 text-sm\" style=\"list-style:none;padding:0\">'+li+'</ul><a href=\"/register\" class=\"mt-8 inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold '+(p.hot?'bg-white text-navy':'bg-navy text-white')+'\" style=\"margin-top:auto\">'+p.c+'</a></div>';}g.innerHTML=h;g.setAttribute('data-tgv','1');var ps=document.querySelectorAll('#pricing p');for(var k=0;k<ps.length;k++){if(ps[k].textContent.indexOf('Indicative pricing')>-1){ps[k].textContent='Prices exclude VAT. Tags are ordered separately.';}}return true;}function tick(){if(build())return;if(++done<40)setTimeout(tick,250);}if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',tick);}else{tick();}try{var n=0;new MutationObserver(function(){if(n++>200)return;build();}).observe(document.body,{childList:true,subtree:true});}catch(e){}})();</script>";
const CTA_FIX = '<script>(function(){var m=document.cookie.match(/(?:^|;\\s*)tgvai_lang=(lt|en)/);var l=m?m[1]:"en";function f(){var c=document.getElementById("tgvai-cta");if(c)c.textContent=l==="lt"?"Registruotis":"Sign up";var b=document.getElementById("tgvai-lang");if(b)b.textContent=l==="lt"?"EN":"LT";}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",f);}else{f();}setTimeout(f,700);})();</script>';
const PREVIEW_FIX = "<script>(function(){function f(){var n=document.querySelectorAll(\"p,div,span,li\");for(var i=0;i<n.length;i++){var t=n[i].textContent||\"\";if(t.indexOf(\"design preview\")>-1&&t.length<400){n[i].innerHTML=\"This page is a marketing preview only. To create a real account, use the <a href=\\\"/register\\\" style=\\\"text-decoration:underline;font-weight:600\\\">registration form</a>.\";return;}}}if(document.readyState===\"loading\"){document.addEventListener(\"DOMContentLoaded\",f);}else{f();}setTimeout(f,600);setTimeout(f,1800);try{new MutationObserver(f).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}})();</script>";
const VERIFY_FIX = "<script>(function(){function c(){var p=location.pathname.replace(/\\/+$/,\"\")||\"/\";if(p!==\"/verify\")return;var t=document.body?document.body.textContent:\"\";if(t.indexOf(\"verification database is not connected\")>-1){location.replace(\"/verify\");}}if(document.readyState!==\"loading\"){setTimeout(c,400);}else{document.addEventListener(\"DOMContentLoaded\",function(){setTimeout(c,400);});}try{new MutationObserver(c).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}})();</script>";
const FAKE_FIX = "<script>(function(){var B=[\"Halden & Co\",\"TGV-7F3K-29QX\",\"TGV-4B8M-61ZD\"];function k(){var n=document.querySelectorAll(\"h1,h2,h3,h4,p,span,div,li,article\");for(var i=0;i<n.length;i++){var e=n[i];var t=e.textContent||\"\";if(t.length>1200)continue;for(var j=0;j<B.length;j++){if(t.indexOf(B[j])>-1){var c=e.closest(\"article,li\")||e.closest(\"[class*=card]\");if(c&&c.parentNode&&(c.textContent||\"\").length<1200){c.parentNode.removeChild(c);}else{e.style.display=\"none\";}break;}}}}if(document.readyState===\"loading\"){document.addEventListener(\"DOMContentLoaded\",k);}else{k();}setTimeout(k,600);setTimeout(k,1600);try{new MutationObserver(k).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}})();</script>";
const DEMO_BTN = '<style>#tgvdemo{position:fixed;left:20px;bottom:20px;z-index:9998;display:inline-flex;align-items:center;gap:8px;background:#2ee6a8;color:#04120c;font-weight:800;font-size:14px;padding:12px 18px;border-radius:999px;text-decoration:none;box-shadow:0 10px 30px rgba(0,0,0,.45);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;transition:.18s}#tgvdemo:hover{filter:brightness(1.08);transform:translateY(-2px)}@media(max-width:520px){#tgvdemo{left:12px;bottom:12px;font-size:13px;padding:10px 14px}}</style><a id=\"tgvdemo\" href=\"https://demo.tagveris.com/register\">&#9654; ' + (REQ_LANG === 'lt' ? 'Išbandyti DEMO' : 'Try the demo') + '</a>';
function footerHtml() {
  const L = REQ_LANG === 'lt';
  return '<footer style="border-top:1px solid #1e2733;margin-top:48px;padding:24px 0;font-size:13px;color:#8b9bb0">' +
    '<div class="wrap" style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">' +
    '<span style="font-weight:700;color:#e8eef6">TAGVERIS</span>' +
    '<a href="' + (L ? '/privatumas' : '/privacy') + '" style="color:#8b9bb0;text-decoration:none">' + (L ? 'Privatumo politika' : 'Privacy policy') + '</a>' +
    '<a href="' + (L ? '/taisykles' : '/terms') + '" style="color:#8b9bb0;text-decoration:none">' + (L ? 'Naudojimo taisyklės' : 'Terms of use') + '</a>' +
    '<a href="/verify" style="color:#8b9bb0;text-decoration:none">' + (L ? 'Patikrinti produktą' : 'Verify product') + '</a>' +
    '<a href="/contact" style="color:#8b9bb0;text-decoration:none">' + (L ? 'Kontaktai' : 'Contact') + '</a>' +
    '<a href="mailto:sales@tagveris.com" style="color:#8b9bb0;text-decoration:none">sales@tagveris.com</a>' +
    '<a href="mailto:info@tagveris.com" style="color:#8b9bb0;text-decoration:none">info@tagveris.com</a>' +
    '<a href="mailto:support@tagveris.com" style="color:#8b9bb0;text-decoration:none">support@tagveris.com</a>' +
    '<span style="margin-left:auto">© 2026 TAGVERIS</span>' +
    '</div></footer>';
}
const CONTACT_EMAILS = { sales: 'sales@tagveris.com', info: 'info@tagveris.com', support: 'support@tagveris.com' };
const CONTACT_BLOCK = '<section id="tgv-contact" style="border-top:1px solid #1e2733;padding:28px 0 32px;font-size:13px;color:#8b9bb0">' +
  '<div class="wrap" style="display:flex;gap:28px;flex-wrap:wrap;align-items:flex-start">' +
  '<div style="min-width:160px"><div style="font-weight:800;color:#e8eef6;letter-spacing:.08em;margin-bottom:6px">TAGVERIS</div><div data-lt="Kontaktai" data-en="Contact">Kontaktai</div></div>' +
  '<div style="display:flex;gap:28px;flex-wrap:wrap">' +
  '<a href="mailto:sales@tagveris.com" style="color:#8b9bb0;text-decoration:none;display:block;min-width:190px"><strong style="display:block;color:#e8eef6;margin-bottom:2px" data-lt="Pardavimai" data-en="Sales enquiries">Pardavimai</strong><span data-lt="Pasiūlymai, kainos, partnerystė" data-en="Quotes, pricing, partnership">Pasiūlymai, kainos, partnerystė</span><br><span style="color:#2ee6a8">sales@tagveris.com</span></a>' +
  '<a href="mailto:info@tagveris.com" style="color:#8b9bb0;text-decoration:none;display:block;min-width:190px"><strong style="display:block;color:#e8eef6;margin-bottom:2px" data-lt="Informacija" data-en="General enquiries">Informacija</strong><span data-lt="Bendros užklausos ir informacija" data-en="Information and general questions">Bendros užklausos ir informacija</span><br><span style="color:#2ee6a8">info@tagveris.com</span></a>' +
  '<a href="mailto:support@tagveris.com" style="color:#8b9bb0;text-decoration:none;display:block;min-width:190px"><strong style="display:block;color:#e8eef6;margin-bottom:2px" data-lt="Pagalba" data-en="Technical support">Pagalba</strong><span data-lt="Techninė pagalba ir paskyros klausimai" data-en="Technical help and account issues">Techninė pagalba ir paskyros klausimai</span><br><span style="color:#2ee6a8">support@tagveris.com</span></a>' +
  '</div></div></section>';
const CONTACT_I18N = '<script>(function(){function L(){try{var v=localStorage.getItem("tgvai_lang");if(v==="en"||v==="lt")return v;}catch(e){}var h=(document.documentElement.getAttribute("lang")||"").toLowerCase();return h.indexOf("en")===0?"en":"lt";}function apply(){var l=L();var els=document.querySelectorAll("#tgv-contact [data-lt][data-en]");for(var i=0;i<els.length;i++){var e=els[i];var v=e.getAttribute("data-"+l);if(v&&e.textContent!==v)e.textContent=v;}}apply();document.addEventListener("click",function(){setTimeout(apply,60);setTimeout(apply,400);},true);setTimeout(apply,600);setTimeout(apply,1800);})();<\/script>';
function validEmail(e) {
  const at = e.indexOf('@');
  const dot = e.lastIndexOf('.');
  return at > 0 && dot > at + 1 && dot < e.length - 1 && e.indexOf(' ') === -1;
}
function contactPage(state) {
  const L = REQ_LANG === 'lt';
  const box = 'padding:12px 14px;border-radius:10px;margin:0 0 18px';
  const msg = state === 'ok' ? '<div style="background:#0d2a1e;border:1px solid #1f6b4a;color:#7ff0c0;' + box + '">' + (L ? 'Užklausa gauta. Susisieksime artimiausiu metu.' : 'Enquiry received. We will get back to you shortly.') + '</div>'
    : state === 'err' ? '<div style="background:#2a1010;border:1px solid #6b1f1f;color:#f08a8a;' + box + '">' + (L ? 'Nepavyko išsiųsti. Patikrinkite laukus ir bandykite dar kartą.' : 'Could not send. Please check the fields and try again.') + '</div>' : '';
  const inp = 'width:100%;background:#0f141c;border:1px solid #1e2733;border-radius:8px;padding:10px 12px;color:#e8eef6;font:inherit';
  const card = 'color:#8b9bb0;text-decoration:none;display:block;min-width:200px';
  const lbl = 'display:block;color:#e8eef6';
  return page(L ? 'Kontaktai' : 'Contact', '<section class="wrap" style="max-width:760px;padding:44px 0">' +
    '<h1 style="font-size:30px;margin:0 0 8px">' + (L ? 'Susisiekite' : 'Contact us') + '</h1>' +
    '<p style="color:#8b9bb0;margin:0 0 26px">' + (L ? 'Pasirinkite temą — užklausa bus nukreipta tinkamam adresui.' : 'Choose a topic — your enquiry will be routed to the right address.') + '</p>' +
    '<div style="display:flex;gap:28px;flex-wrap:wrap;margin:0 0 32px">' +
    '<a href="mailto:sales@tagveris.com" style="' + card + '"><strong style="' + lbl + '">' + (L ? 'Pardavimai' : 'Sales enquiries') + '</strong>' + (L ? 'Pasiūlymai, kainos, partnerystė' : 'Quotes, pricing, partnership') + '<br><span style="color:#2ee6a8">sales@tagveris.com</span></a>' +
    '<a href="mailto:info@tagveris.com" style="' + card + '"><strong style="' + lbl + '">' + (L ? 'Informacija' : 'General enquiries') + '</strong>' + (L ? 'Bendros užklausos' : 'Information and general questions') + '<br><span style="color:#2ee6a8">info@tagveris.com</span></a>' +
    '<a href="mailto:support@tagveris.com" style="' + card + '"><strong style="' + lbl + '">' + (L ? 'Pagalba' : 'Technical support') + '</strong>' + (L ? 'Techninė pagalba, paskyros klausimai' : 'Technical help and account issues') + '<br><span style="color:#2ee6a8">support@tagveris.com</span></a>' +
    '</div>' + msg +
    '<form method="POST" action="/contact" style="display:grid;gap:14px">' +
    '<label style="display:grid;gap:6px"><span>' + (L ? 'Tema' : 'Topic') + '</span><select name="topic" style="' + inp + '"><option value="sales">' + (L ? 'Pardavimai — pasiūlymai, kainos' : 'Sales — quotes, pricing') + '</option><option value="info" selected>' + (L ? 'Informacija — bendros užklausos' : 'General — information and enquiries') + '</option><option value="support">' + (L ? 'Pagalba — techninė pagalba' : 'Support — technical help') + '</option></select></label>' +
    '<label style="display:grid;gap:6px"><span>' + (L ? 'Vardas *' : 'Name *') + '</span><input name="name" required maxlength="120" style="' + inp + '"></label>' +
    '<label style="display:grid;gap:6px"><span>' + (L ? 'El. paštas *' : 'Email *') + '</span><input type="email" name="email" required style="' + inp + '"></label>' +
    '<label style="display:grid;gap:6px"><span>' + (L ? 'Telefonas' : 'Phone') + '</span><input name="phone" maxlength="40" style="' + inp + '"></label>' +
    '<label style="display:grid;gap:6px"><span>' + (L ? 'Įmonė' : 'Company') + '</span><input name="company" maxlength="200" style="' + inp + '"></label>' +
    '<label style="display:grid;gap:6px"><span>' + (L ? 'Žinutė *' : 'Message *') + '</span><textarea name="message" rows="6" required minlength="10" maxlength="4000" style="' + inp + '"></textarea></label>' +
    '<input type="text" name="website_url" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
    '<button type="submit" class="btn btn-p" style="justify-self:start">' + (L ? 'Siųsti užklausą' : 'Send enquiry') + '</button>' +
    '</form></section>', { indexable: true, path: '/contact', description: L ? 'TAGVERIS kontaktai: pardavimai, informacija ir techninė pagalba.' : 'TAGVERIS contacts: sales, general enquiries and technical support.' });
}
async function contactSubmit(request, env) {
  let form;
  try { form = await request.formData(); } catch (e) { return html(contactPage('err')); }
  const v = function (k) { return String(form.get(k) || '').trim(); };
  if (v('website_url')) return html(contactPage('ok'));
  const topic = ['sales', 'info', 'support'].indexOf(v('topic')) > -1 ? v('topic') : 'info';
  const nm = v('name').slice(0, 120);
  const em = v('email').toLowerCase().slice(0, 200);
  const msg = v('message').slice(0, 4000);
  if (!nm || !validEmail(em) || msg.length < 10) return html(contactPage('err'));
  try {
    if (env.DB) {
      await env.DB.prepare('INSERT INTO leads (id, name, email, phone, company, message, source) VALUES (?,?,?,?,?,?,?)')
        .bind(crypto.randomUUID(), nm, em, v('phone').slice(0, 40) || null, v('company').slice(0, 200) || null, msg, 'contact_' + topic).run();
    }
  } catch (e) { return html(contactPage('err')); }
  try {
    if (env.API) {
      await env.API.fetch(new Request('https://internal/api/contact-notify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: nm, email: em, phone: v('phone'), company: v('company'), message: msg })
      }));
    }
  } catch (e) {}
  return html(contactPage('ok'));
}
const DEMO_MARK = '<script>(function(){function fix(){var w=["Halden","Weekender"];document.querySelectorAll("p,span,div,h1,h2,h3,h4,li,td").forEach(function(e){if(e.children.length!==0)return;var x=(e.textContent||"").trim();if(!x||x.indexOf("DEMO")===0)return;for(var i=0;i<w.length;i++){if(x.indexOf(w[i])>-1){e.textContent="DEMO — "+x;break;}}});document.querySelectorAll("p,span,div,h1,h2,h3,h4,li").forEach(function(e){if(e.children.length!==0)return;var x=(e.textContent||"");if(x.indexOf("registration opens with our launch")>-1){e.textContent="Manufacturer registration is open — create your account now.";}});document.querySelectorAll("button,a").forEach(function(b){var t=(b.textContent||"").trim();if(t.indexOf("Add to cart")>-1){var a=document.createElement("a");a.href="mailto:sales@tagveris.com?subject="+encodeURIComponent("TAGVERIS order enquiry");a.textContent="Request a quote";a.className=b.className||"";a.style.display="inline-flex";a.style.alignItems="center";a.style.justifyContent="center";a.style.padding="0.5rem 1rem";a.style.textDecoration="none";b.parentNode.replaceChild(a,b);}});var p=location.pathname;if(p.indexOf(\"manufacturers\")===0){var sec=document.getElementById(\"pricing\");if(sec&&!sec.getAttribute(\"data-fixed\")){sec.setAttribute(\"data-fixed\",\"1\");var rep=[[\"Business\",\"Pro\"],[\"Enterprise\",\"Business\"],[\"€0\",\"€19\"],[\"Custom\",\"€99\"],[\"Start free\",\"Choose Starter\"],[\"Up to 50 registered products\",\"Up to 5 product models\"],[\"Up to 5,000 registered products\",\"Up to 25 product models\"],[\"Unlimited products\",\"Up to 100 product models\"],[\"/ month\",\"/ month excl. VAT\"]];var w=document.createTreeWalker(sec,NodeFilter.SHOW_TEXT,null,false),n;while(n=w.nextNode()){var t=n.nodeValue;for(var i=0;i<rep.length;i++){if(t.indexOf(rep[i][0])>-1){t=t.split(rep[i][0]).join(rep[i][1]);}}if(t!==n.nodeValue){n.nodeValue=t;}}}}if((p.indexOf("/shop")===0||p.indexOf("/manufacturers")===0)&&!document.getElementById("tgv-price-note")){var n=document.createElement("div");n.id="tgv-price-note";n.style.cssText="margin:16px 0;padding:12px 14px;border:1px solid #1e2733;border-radius:10px;font-size:13px;color:#8b9bb0";n.innerHTML=\'Prices exclude VAT. Tags are ordered separately. Full plans are on the <a href="/pricing" style="color:#2ee6a8">pricing page</a>. Orders are confirmed by email to sales@tagveris.com.\';var m=document.querySelector("main")||document.body;m.insertBefore(n,m.firstChild);}}if(document.readyState!=="loading"){fix();}else{document.addEventListener("DOMContentLoaded",fix);}setTimeout(fix,1200);})();</script>';
function legalPage(kind) {
  const isTerms = kind === 'terms';
  const title = isTerms ? 'Naudojimo taisyklės' : 'Privatumo politika';
  return page(title, '<section class="wrap" style="max-width:820px;padding:48px 0;line-height:1.75">' +
    '<h1 style="font-size:32px;margin:0 0 8px">' + title + '</h1>' +
    '<p style="color:#8b9bb0;font-size:13px;margin:0 0 24px">Atnaujinta: 2026-12-07</p>' +
    LEGAL_NOTICE +
    (isTerms ? TERMS_HTML : PRIVACY_HTML) + '</section>', { indexable: true, path: isTerms ? '/taisykles' : '/privatumas', description: isTerms ? 'TAGVERIS naudojimo taisyklės.' : 'TAGVERIS privatumo politika ir duomenų tvarkymas.' });
}
function notFoundPage() {
  return page('Puslapis nerastas', '<section class="wrap" style="max-width:640px;padding:80px 0;text-align:center">' +
    '<div style="font-size:64px;font-weight:800;color:#2ee6a8;line-height:1">404</div>' +
    '<h1 style="font-size:26px;margin:12px 0 8px">Puslapis nerastas</h1>' +
    '<p style="color:#8b9bb0;margin:0 0 24px">Šis adresas neegzistuoja arba buvo perkeltas.</p>' +
    '<a class="btn btn-p" href="/">Grįžti į pradžią</a></section>');
}
function page(title, body, opts) {
  const o = opts || {};
  const robots = o.indexable ? 'index,follow' : 'noindex,nofollow';
  const desc = o.description ? '<meta name="description" content="' + esc(o.description) + '">' : '';
  const og = o.indexable ? '<meta property="og:title" content="' + esc(title) + ' · TAGVERIS"><meta property="og:type" content="website"><meta property="og:url" content="https://tagveris.com' + (o.path || '/') + '">' + (o.description ? '<meta property="og:description" content="' + esc(o.description) + '">' : '') : '';
  return '<!doctype html><html lang="' + REQ_LANG + '"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + esc(title) + ' · TAGVERIS</title>' +
    '<meta name="robots" content="' + robots + '">' + desc + og +
    '<style>' + CSS + '</style></head><body>' +
    nav() + '<main>' + body + '</main>' + footerHtml() + ASSISTANT + '</body></html>';
}
const I18N_HEAD = "<style>html.i18n-pending body{visibility:hidden}.langsw{display:inline-flex;gap:2px;border:1px solid var(--line);border-radius:8px;overflow:hidden;margin-left:4px}.langsw button{background:transparent;border:0;border-right:1px solid var(--line);color:var(--muted);font:600 12px/1 inherit;padding:7px 10px;min-width:36px;text-align:center;cursor:pointer}.langsw button:last-child{border-right:0}.langsw button.on{background:var(--accent);color:#04120c}</style><script>(function(){var MAP={\"Pardavimai\":\"Sales enquiries\",\"Pasiūlymai, kainos, partnerystė\":\"Quotes, pricing, partnership\",\"Informacija\":\"General enquiries\",\"Bendros užklausos ir informacija\":\"Information and general questions\",\"Pagalba\":\"Technical support\",\"Techninė pagalba ir paskyros klausimai\":\"Technical help and account issues\",\"Kontaktai\":\"Contact\",\"Patikrinti produktą\":\"Verify product\",\"Privatumo politika\":\"Privacy policy\",\"Naudojimo taisyklės\":\"Terms of use\",\"Pagrindinis\":\"Home\",\"Patikrinti produktą\":\"Verify product\",\"Valdymo skydelis\":\"Dashboard\",\"Prisijungti\":\"Sign in\",\"Prisijunkite\":\"Sign in\",\"Registruotis\":\"Sign up\",\"Registruokitės\":\"Sign up\",\"Atsijungti\":\"Sign out\",\"Prisijungimas\":\"Sign in\",\"Kainos\":\"Pricing\",\"Registracija\":\"Registration\",\"Administratorius\":\"Admin\",\"Prisijunkite prie savo gamintojo paskyros.\":\"Sign in to your manufacturer account.\",\"El. paštas\":\"Email\",\"El. paštas *\":\"Email *\",\"Slaptažodis\":\"Password\",\"Slaptažodis * (bent 8 simboliai)\":\"Password * (at least 8 characters)\",\"Jungiamasi...\":\"Signing in...\",\"Neturite paskyros?\":\"Don't have an account?\",\"Pamiršote slaptažodį?\":\"Forgot your password?\",\"Gamintojo registracija\":\"Manufacturer registration\",\"Sukurkite paskyrą ir pradėkite žymėti savo produktus.\":\"Create an account and start tagging your products.\",\"Įmonės pavadinimas *\":\"Company name *\",\"Kontaktinis vardas\":\"Contact first name\",\"Kontaktinė pavardė\":\"Contact last name\",\"Šalis\":\"Country\",\"PVM kodas\":\"VAT number\",\"Svetainė\":\"Website\",\"Metinė apimtis (vnt.)\":\"Annual volume (units)\",\"Sukurti paskyrą\":\"Create account\",\"Kuriama...\":\"Creating...\",\"Jau turite paskyrą?\":\"Already have an account?\",\"Produktai\":\"Products\",\"Aktyvūs\":\"Active\",\"Žymos\":\"Tags\",\"Patikrinimai\":\"Verifications\",\"Naujas produktas\":\"New product\",\"Pavadinimas *\":\"Name *\",\"Pavadinimas\":\"Name\",\"Kategorija\":\"Category\",\"Partijos numeris\":\"Batch number\",\"Aprašymas\":\"Description\",\"Pridėti produktą\":\"Add product\",\"Redaguoti produktą\":\"Edit product\",\"Pagaminimo data\":\"Manufactured on\",\"Išsaugoti\":\"Save\",\"Atšaukti\":\"Cancel\",\"DPP — produkto paso duomenys\":\"DPP — product passport data\",\"Šie duomenys rodomi viešame patikros puslapyje. Įrašykite tik tikrus duomenis.\":\"This data is shown on the public verification page. Enter only accurate data.\",\"Sudėtis / medžiagos\":\"Composition / materials\",\"Kilmės šalis\":\"Country of origin\",\"Tiekėjas\":\"Supplier\",\"Priežiūra\":\"Care\",\"Papildoma informacija\":\"Additional information\",\"Išsaugoti DPP\":\"Save DPP\",\"Uždaryti\":\"Close\",\"QR / NFC žymos\":\"QR / NFC tags\",\"Kiekviena žyma turi QR kodą. Nuskenavus jį atsidaro viešas patikros puslapis.\":\"Every tag has a QR code. Scanning it opens the public verification page.\",\"Produktas\":\"Product\",\"Tipas\":\"Type\",\"Sukurti žymą\":\"Create tag\",\"Dar nėra produktų. Pridėkite pirmą produktą dešinėje.\":\"No products yet. Add your first product on the right.\",\"Žymų dar nėra. Sukurkite pirmą žymą žemiau.\":\"No tags yet. Create your first tag below.\",\"Kodas\":\"Code\",\"Būsena\":\"Status\",\"Veiksmai\":\"Actions\",\"Redaguoti\":\"Edit\",\"Aktyvuoti\":\"Activate\",\"Archyvuoti\":\"Archive\",\"QR kodas\":\"QR code\",\"Žyma\":\"Tag\",\"Skenavimai\":\"Scans\",\"Atsisiųsti PNG\":\"Download PNG\",\"Kopijuoti nuorodą\":\"Copy link\",\"Nukopijuota\":\"Copied\",\"Nėra produktų\":\"No products\",\"Atšaukti šią žymą? Nuskenavus ją bus rodoma kaip atšaukta.\":\"Revoke this tag? Scanning it will show it as revoked.\",\"Nepavyko atšaukti žymos.\":\"Could not revoke the tag.\",\"Nepavyko įkelti DPP.\":\"Could not load DPP.\",\"Nepavyko įkelti produkto.\":\"Could not load the product.\",\"Nepavyko įkelti produktų.\":\"Could not load products.\",\"Nepavyko įkelti žymų.\":\"Could not load tags.\",\"Nepavyko įkelti duomenų.\":\"Could not load data.\",\"Nepavyko pakeisti būsenos.\":\"Could not change status.\",\"Išsaugota.\":\"Saved.\",\"DPP išsaugotas.\":\"DPP saved.\",\"Saugoma...\":\"Saving...\",\"Demonstracinis produktas.\":\"Demo product.\",\"Produkto patikra\":\"Product verification\",\"Įveskite produkto kodą arba nuskenuokite QR / NFC žymą.\":\"Enter the product code or scan a QR / NFC tag.\",\"Produkto kodas\":\"Product code\",\"Patikrinti\":\"Verify\",\"Tikrinama...\":\"Checking...\",\"Produktas autentiškas\":\"Product is authentic\",\"Produktas atšauktas\":\"Product revoked\",\"Įtartinas produktas\":\"Suspicious product\",\"Produktas nerastas\":\"Product not found\",\"Sudėtis\":\"Composition\",\"Papildoma\":\"Additional\",\"Su šiuo kodu produkto rasti nepavyko. Patikrinkite kodą arba susisiekite su pardavėju.\":\"No product was found with this code. Check the code or contact the seller.\",\"Tinklo klaida.\":\"Network error.\",\"Tinklo klaida. Bandykite dar kartą.\":\"Network error. Please try again.\",\"Administratoriaus skydelis\":\"Admin dashboard\",\"Administratoriaus prisijungimas\":\"Admin sign in\",\"Gamintojai\":\"Manufacturers\",\"Laukia patvirtinimo\":\"Awaiting approval\",\"Klientai\":\"Customers\",\"Leadai\":\"Leads\",\"Užsakymai\":\"Orders\",\"Įmonė\":\"Company\",\"Kontaktas\":\"Contact\",\"Vardas\":\"Name\",\"Telefonas\":\"Phone\",\"Žinutė\":\"Message\",\"Šaltinis\":\"Source\",\"Data\":\"Date\",\"Kiekis\":\"Quantity\",\"Rezultatas\":\"Result\",\"Patvirtinti\":\"Approve\",\"Sustabdyti\":\"Suspend\",\"Nėra gamintojų.\":\"No manufacturers.\",\"Leadų nėra.\":\"No leads.\",\"Užsakymų nėra.\":\"No orders.\",\"Patikrinimų nėra.\":\"No verifications.\",\"Reikia administratoriaus prisijungimo.\":\"Admin sign-in required.\",\"Slaptažodžio atkūrimas\":\"Password recovery\",\"Įveskite savo el. paštą. Jei paskyra egzistuoja, atsiųsime atkūrimo nuorodą.\":\"Enter your email. If the account exists, we'll send a recovery link.\",\"Siųsti atkūrimo nuorodą\":\"Send recovery link\",\"Siunčiama...\":\"Sending...\",\"Grįžti į prisijungimą\":\"Back to sign in\",\"Grįžti į pradžią\":\"Back to home\",\"Naujas slaptažodis\":\"New password\",\"Pakartokite slaptažodį\":\"Repeat password\",\"Išsaugoti naują slaptažodį\":\"Save new password\",\"Nustatykite naują savo paskyros slaptažodį.\":\"Set a new password for your account.\",\"Slaptažodžiai nesutampa.\":\"Passwords do not match.\",\"Slaptažodis pakeistas. Nukreipiame į prisijungimą...\":\"Password changed. Redirecting to sign in...\",\"Nuoroda negalioja.\":\"This link is invalid.\",\"Puslapis nerastas\":\"Page not found\",\"Šis adresas neegzistuoja arba buvo perkeltas.\":\"This address does not exist or has been moved.\",\"Privatumo politika\":\"Privacy policy\",\"Naudojimo taisyklės\":\"Terms of use\",\"DI asistentas:\":\"AI assistant:\",\"TAGVERIS AI gali klysti. Dėl tikslios informacijos kreipkitės į mus.\":\"TAGVERIS AI can make mistakes. For accurate information, contact us.\",\"Neteisingas el. pašto adresas.\":\"Invalid email address.\",\"Slaptažodis turi būti bent 8 simbolių.\":\"Password must be at least 8 characters.\",\"Įmonės pavadinimas yra privalomas.\":\"Company name is required.\",\"Per daug bandymų. Bandykite vėliau.\":\"Too many attempts. Try again later.\",\"Vartotojas su šiuo el. paštu jau egzistuoja.\":\"A user with this email already exists.\",\"Įveskite el. paštą ir slaptažodį.\":\"Enter your email and password.\",\"Neteisingas el. paštas arba slaptažodis.\":\"Incorrect email or password.\",\"Paskyra užblokuota.\":\"Account is blocked.\",\"Paskyra laikinai užrakinta. Bandykite vėliau.\":\"Account temporarily locked. Try again later.\",\"Neteisingi administratoriaus duomenys.\":\"Incorrect admin credentials.\",\"Reikia prisijungti.\":\"Sign-in required.\",\"Produktas nerastas.\":\"Product not found.\",\"Neteisinga produkto būsena.\":\"Invalid product status.\",\"Nėra ką atnaujinti.\":\"Nothing to update.\",\"Metodas nepalaikomas.\":\"Method not supported.\",\"Paskyra neturi gamintojo profilio.\":\"This account has no manufacturer profile.\",\"Produkto pavadinimas yra privalomas.\":\"Product name is required.\",\"Toks produkto kodas jau egzistuoja.\":\"That product code already exists.\",\"Nurodykite produktą.\":\"Select a product.\",\"Žymos tipas turi būti qr arba nfc.\":\"Tag type must be qr or nfc.\",\"Tokia žyma jau užregistruota.\":\"That tag is already registered.\",\"Žyma nerasta.\":\"Tag not found.\",\"Nurodykite produkto kodą.\":\"Enter a product code.\",\"Per daug patikrinimų. Bandykite po minutės.\":\"Too many verifications. Try again in a minute.\",\"Reikia administratoriaus teisių.\":\"Admin rights required.\",\"Neteisinga būsena.\":\"Invalid status.\",\"Nežinoma administratoriaus sekcija.\":\"Unknown admin section.\",\"Serverio klaida.\":\"Server error.\",\"Paskyra laukia patvirtinimo.\":\"Account is awaiting approval.\",\"▶ Išbandyti DEMO\":\"▶ Try DEMO\",\"Išbandyti DEMO\":\"Try DEMO\",\"Pagaminta\":\"Manufactured\",\"Partija\":\"Batch\",\"Jei toks el. paštas registruotas, išsiuntėme atkūrimo nuorodą.\":\"If that email is registered, we've sent a recovery link.\",\"Nepavyko išsaugoti DPP.\":\"Could not save DPP.\",\"Nepavyko išsaugoti.\":\"Could not save.\",\"Nepavyko pakeisti slaptažodžio.\":\"Could not change password.\",\"Nuoroda jau panaudota.\":\"This link has already been used.\",\"Nuoroda nebegalioja. Prašykite naujos.\":\"This link is no longer valid. Request a new one.\",\"Prisijungti nepavyko.\":\"Sign-in failed.\",\"Registracija nepavyko.\":\"Registration failed.\",\"Trūksta:\":\"Missing:\",\"Nepatvirtinta žyma\":\"Not verified by tag\"};var PRE=[[\"Produktas pridėtas:\",\"Product added:\"],[\"Žyma sukurta:\",\"Tag created:\"],[\"Redaguoti:\",\"Edit:\"],[\"Gamintojas:\",\"Manufacturer:\"],[\"Kategorija:\",\"Category:\"],[\"Partija:\",\"Batch:\"],[\"Pagaminta:\",\"Manufactured:\"],[\"Paskyra:\",\"Account:\"],[\"Produktai:\",\"Products:\"],[\"Techniniai duomenys:\",\"Technical details:\"],[\"Atnaujinta:\",\"Updated:\"],[\"DPP —\",\"DPP —\"]];\nvar lang=(function(){var m=document.cookie.match(/(?:^|;\\s*)tgvai_lang=(lt|en)/);if(m)return m[1];var q=location.search.match(/[?&]lang=(lt|en)/);if(q){document.cookie='tgvai_lang='+q[1]+';path=/;max-age=31536000;samesite=lax';return q[1];}return 'en';})();\nif(lang==='en'){document.documentElement.className+=' i18n-pending';}\nfunction tr(s){if(s==null)return null;var t=String(s).trim();if(!t)return null;var ix=t.indexOf(' · TAGVERIS');if(ix>0){var hd=t.slice(0,ix);if(Object.prototype.hasOwnProperty.call(MAP,hd))return String(s).replace(t,MAP[hd]+' · TAGVERIS');}if(Object.prototype.hasOwnProperty.call(MAP,t))return String(s).replace(t,MAP[t]);for(var i=0;i<PRE.length;i++){var p=PRE[i][0];if(t.indexOf(p)===0)return String(s).replace(p,PRE[i][1]);}return null;}\nfunction walk(n){if(!n)return;if(n.nodeType===3){var r=tr(n.nodeValue);if(r!==null)n.nodeValue=r;return;}if(n.nodeType!==1)return;var tg=n.tagName;if(tg==='SCRIPT'||tg==='STYLE'||tg==='NOSCRIPT')return;\nif(tg==='BUTTON'){var tx=n.textContent.trim();if(tx==='Atšaukti'&&(n.getAttribute('data-act')==='revoked'||n.hasAttribute('data-tag'))){n.textContent='Revoke';return;}}\nif(tg==='A'){var h=n.getAttribute('href');if(h==='/privatumas')n.setAttribute('href','/privacy');else if(h==='/taisykles')n.setAttribute('href','/terms');}\nvar at=['placeholder','title','aria-label','alt'];for(var a=0;a<at.length;a++){if(n.hasAttribute(at[a])){var v=n.getAttribute(at[a]);var r2=tr(v);if(r2!==null)n.setAttribute(at[a],r2);}}\nvar ch=n.childNodes;for(var i=0;i<ch.length;i++)walk(ch[i]);}\nfunction setLang(l){document.cookie='tgvai_lang='+l+';path=/;max-age=31536000;samesite=lax';var p=location.pathname.replace(/\\/+$/,'');var m={'/privatumas':{'en':'/privacy','lt':'/privatumas'},'/privacy':{'lt':'/privatumas','en':'/privacy'},'/taisykles':{'en':'/terms','lt':'/taisykles'},'/terms':{'lt':'/taisykles','en':'/terms'}};if(m[p]&&m[p][l]&&m[p][l]!==p){location.href=m[p][l];return;}location.reload();}\nfunction mount(){}function run(){document.documentElement.lang=lang;mount();if(lang==='en'){walk(document.body);var rt=tr(document.title);if(rt!==null)document.title=rt;var _a=window.alert,_c=window.confirm;window.alert=function(m){var r=tr(String(m));return _a.call(window,r===null?m:r);};window.confirm=function(m){var r=tr(String(m));return _c.call(window,r===null?m:r);};try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j]);}else if(m.type==='characterData'){var r=tr(m.target.nodeValue);if(r!==null)m.target.nodeValue=r;}}}).observe(document.body,{childList:true,subtree:true,characterData:true});}catch(e){}}document.documentElement.className=document.documentElement.className.replace(/\\s*i18n-pending/g,'');}\nif(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',run);}else{run();}\nfunction escH(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;');}window.__tgvRisk=function(d){if(!d||!d.risk||d.risk==='none')return '';var si=d.scan_info||{};var lt=lang==='lt';if(d.risk==='high'){return '<div class=\"msg err\" style=\"display:block;margin-bottom:14px\"><strong>'+(lt?'Galima kopija':'Possible copy detected')+'.</strong> '+(lt?'Šis kodas per paskutines 24 val. buvo nuskenuotas iš '+(si.countries_24h||0)+' skirtingų šalių. Tikra žyma paprastai nuskenuojama vieną ar kelis kartus. Jei produktą pirkote uždarą, laikykite jį galima kopija ir susisiekite su pardavėju.':'This code was scanned from '+(si.countries_24h||0)+' different countries in the last 24 hours. A genuine tag is normally scanned once or a few times. If you bought this product sealed, treat it as a possible copy and contact the seller.')+'</div>';}return '<div class=\"msg\" style=\"display:block;margin-bottom:14px;background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.35);color:#fcd34d\">'+(lt?'Šis kodas jau buvo nuskenuotas '+(si.scans||0)+' kartų. Tai gali būti normalu grąžintam ar demonstraciniam produktui, bet patikrinkite pakuotę.':'This code has been scanned '+(si.scans||0)+' times before. That can be normal for a returned or demo product, but check the packaging.')+'</div>';};window.__tgvTrust=function(d){if(!d||!d.product)return '';var lt=lang==='lt';if(d.demo||window.__TGV_DEMO){return '<p class=\"muted\" style=\"margin:8px 0 0\">'+(lt?'DEMO gamintojas — demonstracinis įrašas, ne tikras sertifikavimas':'DEMO manufacturer — demonstration record, not a real certification')+'</p>';}if(d.manufacturer_verified){return '<p class=\"muted\" style=\"margin:8px 0 0\">'+(lt?'Gamintoją patvirtino TAGVERIS':'Manufacturer verified by TAGVERIS')+(d.manufacturer_approved_at?' '+escH(String(d.manufacturer_approved_at).slice(0,10)):'')+'</p>';}return '<p class=\"muted\" style=\"margin:8px 0 0\">'+(lt?'Gamintojas dar nepatvirtintas TAGVERIS':'Manufacturer not yet verified by TAGVERIS')+'</p>';};window.__tgvScans=function(d){var si=d&&d.scan_info;if(!si)return '';var lt=lang==='lt';return '<p class=\"muted\" style=\"margin:8px 0 0;font-size:13px\">'+(lt?'Užfiksuota patikrinimų: ':'Scans recorded: ')+si.scans+(lt?' · šalys: ':' · countries: ')+si.countries+(si.first_scan?(lt?' · pirmas: ':' · first scan: ')+escH(String(si.first_scan).slice(0,10)):'')+'</p>';};window.__tgvDppForm=function(c){var card=document.getElementById('dppcard');if(!card)return;var box=document.getElementById('dppcomp');if(!box){box=document.createElement('div');box.id='dppcomp';var h2=card.querySelector('h2');if(h2&&h2.nextSibling){card.insertBefore(box,h2.nextSibling);}else{card.insertBefore(box,card.firstChild);}}if(!c){box.innerHTML='';return;}var lt=lang==='lt';var pct=c.percent||0;var col=c.complete?'var(--accent)':(pct>=50?'#fcd34d':'#fca5a5');box.innerHTML='<div style=\"margin:0 0 14px\"><div style=\"display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:6px\"><span>'+(lt?'DPP užpildymas':'DPP completeness')+'</span><span>'+pct+'%</span></div><div style=\"height:6px;background:var(--surface2);border-radius:999px;overflow:hidden\"><div style=\"height:100%;width:'+pct+'%;background:'+col+'\"></div></div>'+(c.complete?'':'<div style=\"font-size:12px;color:#fca5a5;margin-top:6px\">'+(lt?'Trūksta: ':'Missing: ')+escH((c.missing||[]).join(', '))+'</div>')+'</div>';};window.__tgvCodeType=function(d){if(!d||d.code_type!=='product')return '';var lt=lang==='lt';var si=d.product_scan_info||{};return '<div class=\"msg\" style=\"display:block;margin-bottom:14px;background:rgba(148,163,184,.12);border:1px solid rgba(148,163,184,.35);color:#cbd5e1\">'+(lt?'Tai <strong>produkto lygio kodas</strong>, o ne vieneto kodas. Jis patvirtina, kad produktas registruotas TAGVERIS sistemoje, bet identiškos šio kodo kopijos egzistuoja — jis negali įrodyti, kad šis konkretus vienetas yra tikras. Vieneto lygio apsaugai reikia QR/NFC žymos.':'This is a <strong>product-level code</strong>, not a unit code. It confirms the product is registered with TAGVERIS, but identical copies of this code exist — it cannot prove that this individual item is genuine. Unit-level protection requires a QR/NFC tag.')+(si.scans?' '+(lt?'Užfiksuota patikrinimų: ':'Scans recorded: ')+si.scans+(lt?' · šalys: ':' · countries: ')+si.countries:'')+'</div>';};try{var _cm=document.cookie.match(/(?:^|;\\s*)tgvai_lang=(lt|en)/);if(_cm){localStorage.setItem('tgvai_lang',_cm[1]);}}catch(e){}\ndocument.addEventListener('click',function(e){var t=e.target;if(t&&t.id==='tgvai-lang'){setTimeout(function(){try{var v=localStorage.getItem('tgvai_lang');if(v==='lt'||v==='en'){document.cookie='tgvai_lang='+v+';path=/;max-age=31536000;samesite=lax';}}catch(err){}},0);}},true);\nsetTimeout(function(){document.documentElement.className=document.documentElement.className.replace(/\\s*i18n-pending/g,'');},2500);\n})();</script>";
function injectI18n(b) {
  if (b.indexOf('</head>') > -1) return b.replace('</head>', function () { return I18N_HEAD + '</head>'; });
  return I18N_HEAD + b;
}
let BASE_URL = "https://tagveris.com";
let IS_DEMO = false;
let CURRENT_LANG = "en";
function injectDemoBanner(b) {
  const banner = "<div style=\"position:sticky;top:0;z-index:2147483000;background:#fbbf24;color:#1a1206;font:600 13px/1.45 Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;padding:10px 16px;text-align:center\">__TGVDEMOTEXT__ <a href=\"https://tagveris.com\" style=\"color:#1a1206;text-decoration:underline\">tagveris.com</a></div>";
  if (b.indexOf('<body') > -1) return b.replace(/<body([^>]*)>/, function (m) { return m + banner; });
  return banner + b;
}

const COOKIE_BANNER = '<script>(function(){try{if(localStorage.getItem("tgv_cookie_ok")==="1")return;}catch(e){}' +
  'var L=(document.documentElement.lang||"en").indexOf("lt")===0;' +
  'var d=document.createElement("div");d.id="tgv-cookie";' +
  'd.style.cssText="position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;background:#0f141c;border:1px solid #1e2733;border-radius:12px;padding:14px 16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:13px;color:#8b9bb0;max-width:720px;margin:0 auto";' +
  'd.innerHTML="<span style=\"flex:1;min-width:220px\">"+(L?"Naudojame būtinuosius slapukus, kad svetainė veiktų. Daugiau – <a href=\"/privatumas\" style=\"color:#2ee6a8\">privatumo politikoje</a>.":"We use essential cookies to make the site work. More in our <a href=\"/privacy\" style=\"color:#2ee6a8\">privacy policy</a>.")+"</span><button id=\"tgv-cookie-ok\" style=\"background:#2ee6a8;color:#04120c;border:0;border-radius:8px;padding:9px 16px;font-weight:700;cursor:pointer\">"+(L?"Supratau":"Got it")+"</button>";' +
  'document.body.appendChild(d);document.getElementById("tgv-cookie-ok").onclick=function(){try{localStorage.setItem("tgv_cookie_ok","1");}catch(e){}d.remove();};})();<\/script>';
function html(b) {
  b = injectI18n(b);
  b = b.split('__TGVBASE__').join(BASE_URL);
  b = b.split('__TGVCTA__').join(CURRENT_LANG === 'lt' ? 'Registruotis' : 'Sign up');
  if (IS_DEMO) {
    b = injectDemoBanner(b);
    b = b.split('__TGVDEMOTEXT__').join(CURRENT_LANG === 'lt' ? 'DEMO — demonstraciniai duomenys, ne tikras produkto sertifikavimas.' : 'DEMO — demonstration data only, not a real product certification.');
    b = b.replace(/<body([^>]*)>/, function (m) { return m + '<script>window.__TGV_DEMO=true;</script>'; });
  }
  if (b.indexOf('</body>') > -1) b = b.replace('</body>', COOKIE_BANNER + '</body>');
  return new Response(b, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store, no-cache, must-revalidate', 'cdn-cache-control': 'no-store', 'pragma': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'SAMEORIGIN', 'permissions-policy': 'geolocation=(), microphone=(), camera=()' } });
}
const HELP = 'var m=document.getElementById("m"),b=document.getElementById("b");' +
  'function show(t,c){m.className="msg "+c;m.textContent=t;}';
function loginPage() {
  const L = REQ_LANG === 'lt';
  return page(L ? 'Prisijungimas' : 'Sign in', '<div class="wrap"><div class="auth"><div class="card">' +
    '<h1>' + (L ? 'Prisijungimas' : 'Sign in') + '</h1><p class="sub">' + (L ? 'Prisijunkite prie savo gamintojo paskyros.' : 'Sign in to your manufacturer account.') + '</p>' +
    '<form id="f">' +
    '<div class="field"><label>' + (L ? 'El. paštas' : 'Email') + '</label><input type="email" name="email" required autocomplete="email"></div>' +
    '<div class="field"><label>' + (L ? 'Slaptažodis' : 'Password') + '</label><input type="password" name="password" required autocomplete="current-password"></div>' +
    '<button class="btn btn-p" style="width:100%" type="submit" id="b">' + (L ? 'Prisijungti' : 'Sign in') + '</button>' +
    '</form><div class="msg" id="m"></div>' +
    '<p class="muted" style="margin-top:10px;font-size:14px"><a href="/forgot-password">' + (L ? 'Pamiršote slaptažodį?' : 'Forgot your password?') + '</a></p>' +
    '<p class="muted" style="margin-top:18px;font-size:14px">' + (L ? 'Neturite paskyros?' : 'No account yet?') + ' <a href="/register">' + (L ? 'Registruokitės' : 'Sign up') + '</a></p>' +
    '</div></div></div><script>' + HELP +
    'var L=' + (L ? 'true' : 'false') + ';' +
    'var f=document.getElementById("f");' +
    'f.addEventListener("submit",async function(e){e.preventDefault();m.className="msg";b.disabled=true;b.textContent=L?"Jungiamasi...":"Signing in...";' +
    'try{var r=await fetch("/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},credentials:"include",body:JSON.stringify({email:f.email.value,password:f.password.value})});' +
    'var d=await r.json();if(r.ok&&d.ok){location.href=(d.user&&d.user.role==="admin")?"/admin":"/dashboard";return;}show(d.message||d.error||(L?"Prisijungti nepavyko.":"Sign in failed."),"err");}' +
    'catch(err){show(L?"Tinklo klaida. Bandykite dar kartą.":"Network error. Please try again.","err");}b.disabled=false;b.textContent=L?"Prisijungti":"Sign in";});' +
    '</script>');
}
function registerPage() {
  const L = REQ_LANG === 'lt';
  return page(L ? 'Registracija' : 'Registration', '<div class="wrap"><div class="auth" style="max-width:620px"><div class="card">' +
    '<h1>' + (L ? 'Gamintojo registracija' : 'Manufacturer registration') + '</h1><p class="sub">' + (L ? 'Sukurkite paskyrą ir pradėkite žymėti savo produktus.' : 'Create an account and start tagging your products.') + '</p>' +
    '<div style="border:1px solid #1e2733;background:#0f141c;padding:12px 14px;border-radius:10px;margin:0 0 18px;font-size:13px;color:#8b9bb0">' + (L ? 'Paskyra dar nereiškia patvirtinto gamintojo statuso — ją patvirtina administratorius. PVM kodas ir įmonės kodas neprivalomi, galite juos įrašyti vėliau.' : 'An account does not mean approved manufacturer status — an administrator approves it. VAT and company code are optional and can be added later.') + '</div>' +
    '<form id="f">' +
    '<div class="field"><label>' + (L ? 'Įmonės pavadinimas *' : 'Company name *') + '</label><input name="company_name" required></div>' +
    '<div class="row"><div class="field"><label>' + (L ? 'Kontaktinis vardas' : 'Contact first name') + '</label><input name="contact_first_name"></div>' +
    '<div class="field"><label>' + (L ? 'Kontaktinė pavardė' : 'Contact last name') + '</label><input name="contact_last_name"></div></div>' +
    '<div class="field"><label>' + (L ? 'El. paštas *' : 'Email *') + '</label><input type="email" name="email" required autocomplete="email"></div>' +
    '<div class="field"><label>' + (L ? 'Slaptažodis * (bent 8 simboliai)' : 'Password * (at least 8 characters)') + '</label><input type="password" name="password" required minlength="8" autocomplete="new-password"></div>' +
    '<div class="row"><div class="field"><label>' + (L ? 'Šalis' : 'Country') + '</label><input name="country"></div>' +
    '<div class="field"><label>' + (L ? 'PVM kodas' : 'VAT number') + '</label><input name="vat_number"></div><div class="field"><label>' + (L ? 'Įmonės kodas' : 'Company code') + '</label><input name="company_code"></div></div>' +
    '<div class="row"><div class="field"><label>' + (L ? 'Svetainė' : 'Website') + '</label><input name="website" placeholder="https://"></div>' +
    '<div class="field"><label>' + (L ? 'Metinė apimtis (vnt.)' : 'Annual volume (units)') + '</label><input name="estimated_annual_volume" type="number" min="0"></div></div>' +
    '<button class="btn btn-p" style="width:100%" type="submit" id="b">' + (L ? 'Sukurti paskyrą' : 'Create account') + '</button>' +
    '</form><div class="msg" id="m"></div>' +
    '<p class="muted" style="margin-top:18px;font-size:14px">' + (L ? 'Jau turite paskyrą?' : 'Already have an account?') + ' <a href="/login">' + (L ? 'Prisijunkite' : 'Sign in') + '</a></p>' +
    '</div></div></div><script>' + HELP +
    'var L=' + (L ? 'true' : 'false') + ';' +
    'var f=document.getElementById("f");' +
    'f.addEventListener("submit",async function(e){e.preventDefault();m.className="msg";b.disabled=true;b.textContent=L?"Kuriama...":"Creating...";' +
    'var p={};["company_name","contact_first_name","contact_last_name","email","password","country","vat_number","company_code","website","estimated_annual_volume"].forEach(function(k){p[k]=f[k].value;});' +
    'try{var r=await fetch("/api/auth/register",{method:"POST",headers:{"content-type":"application/json"},credentials:"include",body:JSON.stringify(p)});' +
    'var d=await r.json();if(r.ok&&d.ok){location.href="/dashboard";return;}show(d.message||d.error||(L?"Registracija nepavyko.":"Registration failed."),"err");}' +
    'catch(err){show(L?"Tinklo klaida. Bandykite dar kartą.":"Network error. Please try again.","err");}b.disabled=false;b.textContent=L?"Sukurti paskyrą":"Create account";});' +
    '</script>');
}
const QR_EXP = new Array(512), QR_LOG = new Array(256);
(function () { let x = 1; for (let i = 0; i < 255; i++) { QR_EXP[i] = x; QR_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; } for (let i = 255; i < 512; i++) QR_EXP[i] = QR_EXP[i - 255]; })();
function qrMul(a, b) { return (a === 0 || b === 0) ? 0 : QR_EXP[QR_LOG[a] + QR_LOG[b]]; }
function qrGen(n) { let g = [1]; for (let i = 0; i < n; i++) { const ng = new Array(g.length + 1).fill(0); for (let j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= qrMul(g[j], QR_EXP[i]); } g = ng; } return g; }
function qrRs(data, ecLen) { const gen = qrGen(ecLen); const res = new Array(ecLen).fill(0); for (const d of data) { const f = d ^ res[0]; res.shift(); res.push(0); for (let i = 0; i < ecLen; i++) res[i] ^= qrMul(gen[i + 1], f); } return res; }
const QR_V = { 1: [26,10,1], 2: [44,16,1], 3: [70,26,1], 4: [100,18,2], 5: [134,24,2], 6: [172,16,4], 7: [196,18,4], 8: [242,22,4], 9: [292,22,5], 10: [346,26,5] };
const QR_A = { 1: [], 2: [6,18], 3: [6,22], 4: [6,26], 5: [6,30], 6: [6,34], 7: [6,22,38], 8: [6,24,42], 9: [6,26,46], 10: [6,28,50] };
function qrEncode(text) {
  const bytes = [];
  for (const ch of unescape(encodeURIComponent(text))) bytes.push(ch.charCodeAt(0));
  let ver = 0;
  for (let v = 1; v <= 10; v++) { const t = QR_V[v]; const cap = t[0] - t[1] * t[2]; const lb = v < 10 ? 8 : 16; if (4 + lb + bytes.length * 8 <= cap * 8) { ver = v; break; } }
  if (!ver) return null;
  const t = QR_V[ver]; const total = t[0], ecPer = t[1], blocks = t[2];
  const dataCap = total - ecPer * blocks;
  const bits = []; const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  push(4, 4); push(bytes.length, ver < 10 ? 8 : 16);
  for (const b of bytes) push(b, 8);
  const cap = dataCap * 8;
  for (let i = 0; i < 4 && bits.length < cap; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const dcw = [];
  for (let i = 0; i < bits.length; i += 8) { let v2 = 0; for (let j = 0; j < 8; j++) v2 = (v2 << 1) | bits[i + j]; dcw.push(v2); }
  const pad = [0xEC, 0x11]; let pi = 0;
  while (dcw.length < dataCap) dcw.push(pad[pi++ % 2]);
  const perBlock = Math.floor(dataCap / blocks);
  const bl = []; for (let b = 0; b < blocks; b++) bl.push(dcw.slice(b * perBlock, (b + 1) * perBlock));
  const ecb = bl.map((d) => qrRs(d, ecPer));
  const inter = [];
  for (let i = 0; i < perBlock; i++) for (const b of bl) inter.push(b[i]);
  for (let i = 0; i < ecPer; i++) for (const b of ecb) inter.push(b[i]);
  const size = 17 + ver * 4;
  const m = Array.from({ length: size }, () => new Array(size).fill(null));
  const setF = (r, c, val) => { if (r >= 0 && r < size && c >= 0 && c < size) m[r][c] = val; };
  const finder = (r, c) => { for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue; if (dr < 0 || dr > 6 || dc < 0 || dc > 6) { setF(rr, cc, 0); continue; } const edge = dr === 0 || dr === 6 || dc === 0 || dc === 6; const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4; setF(rr, cc, edge || core ? 1 : 0); } };
  finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
  for (let i = 8; i < size - 8; i++) { setF(6, i, i % 2 === 0 ? 1 : 0); setF(i, 6, i % 2 === 0 ? 1 : 0); }
  const al = QR_A[ver];
  for (const ar of al) for (const ac of al) { if ((ar < 9 && ac < 9) || (ar < 9 && ac > size - 10) || (ar > size - 10 && ac < 9)) continue; for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const edge = Math.abs(dr) === 2 || Math.abs(dc) === 2; setF(ar + dr, ac + dc, edge || (dr === 0 && dc === 0) ? 1 : 0); } }
  setF(size - 8, 8, 1);
  for (let i = 0; i < 9; i++) { if (m[8][i] === null) setF(8, i, 0); if (m[i][8] === null) setF(i, 8, 0); }
  for (let i = 0; i < 8; i++) { setF(8, size - 1 - i, 0); setF(size - 1 - i, 8, 0); }
  let bi = 0; const tb = inter.length * 8;
  const gb = (i) => (i < tb ? (inter[i >> 3] >> (7 - (i & 7))) & 1 : 0);
  let up = true;
  for (let col = size - 1; col > 0; col -= 2) { if (col === 6) col--; for (let k = 0; k < size; k++) { const row = up ? size - 1 - k : k; for (let c2 = 0; c2 < 2; c2++) { const cc = col - c2; if (m[row][cc] === null) m[row][cc] = gb(bi++); } } up = !up; }
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (m[r][c] === null) m[r][c] = 0;
  const isFunc = (r, c) => { if (r < 9 && c < 9) return true; if (r < 9 && c >= size - 8) return true; if (r >= size - 8 && c < 9) return true; if (r === 6 || c === 6) return true; for (const ar of al) for (const ac of al) { if (Math.abs(r - ar) <= 2 && Math.abs(c - ac) <= 2) { if ((ar < 9 && ac < 9) || (ar < 9 && ac > size - 10) || (ar > size - 10 && ac < 9)) continue; return true; } } return false; };
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) { if (isFunc(r, c)) continue; if ((r + c) % 2 === 0) m[r][c] ^= 1; }
  const fmt = [1,0,1,0,1,0,0,0,0,0,1,0,0,1,0];
  const p1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
  for (let i = 0; i < 15; i++) { m[p1[i][0]][p1[i][1]] = fmt[i]; }
  const p2 = [[size-1,8],[size-2,8],[size-3,8],[size-4,8],[size-5,8],[size-6,8],[size-7,8],[8,size-8],[8,size-7],[8,size-6],[8,size-5],[8,size-4],[8,size-3],[8,size-2],[8,size-1]];
  for (let i = 0; i < 15; i++) { m[p2[i][0]][p2[i][1]] = fmt[i]; }
  return { size: size, matrix: m };
}
function qrSvg(text, px) {
  const r = qrEncode(text);
  if (!r) return "";
  const n = r.size, cell = Math.max(1, Math.floor(px / (n + 8))), dim = (n + 8) * cell;
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (r.matrix[y][x]) d += "M" + ((x + 4) * cell) + " " + ((y + 4) * cell) + "h" + cell + "v" + cell + "h-" + cell + "z"; }
  return "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"" + dim + "\" height=\"" + dim + "\" viewBox=\"0 0 " + dim + " " + dim + "\" shape-rendering=\"crispEdges\"><rect width=\"100%\" height=\"100%\" fill=\"#fff\"/><path d=\"" + d + "\" fill=\"#000\"/></svg>";
}

async function dashboardPage(request, env) {
  const cookie = request.headers.get("cookie") || "";
  const call = async (path, method, body) => {
    try {
      const res = await env.API.fetch(new Request("https://internal" + path, {
        method: method || "GET",
        headers: { cookie: cookie, "content-type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      }));
      return await res.json();
    } catch (e) { return null; }
  };
  const sess = await call("/api/auth/session");
  if (!sess || !sess.authenticated) return Response.redirect(BASE_URL + "/login", 302);
  const pr = (await call("/api/products")) || {};
  const tg = (await call("/api/tags")) || {};
  const st = (await call("/api/stats")) || {};
  const verifications = st.stats ? st.stats.verifications : 0;
  const products = pr.products || [];
  const tags = tg.tags || [];
  const active = products.filter(function (p) { return p.status === "active"; }).length;
  const who = ((sess.manufacturer && sess.manufacturer.company_name) ? sess.manufacturer.company_name + " · " : "") + (sess.user ? sess.user.email : "");
  const pending = sess.manufacturer && sess.manufacturer.status === "pending";
  const sb = function (s) {
    const m = { active: "b-ok", draft: "b-mut", archived: "b-warn", revoked: "b-bad", pending: "b-warn" };
    return "<span class=\"badge " + (m[s] || "b-mut") + "\">" + esc(s) + "</span>";
  };

  let rows = "";
  for (const p of products) {
    rows += "<tr><td>" + esc(p.name) + "</td><td class=\"mono\">" + esc(p.public_code) + "</td><td>" + sb(p.status) + "</td><td>" +
      (p.status === "active"
        ? "<button class=\"btn-s\" data-act=\"archive\" data-id=\"" + esc(p.id) + "\">Archive</button>"
        : "<button class=\"btn-s\" data-act=\"activate\" data-id=\"" + esc(p.id) + "\">Activate</button>") +
      " <a class=\"btn-s\" href=\"/dashboard?dpp=" + encodeURIComponent(p.id) + "\">DPP</a></td></tr>";
  }
  if (!rows) rows = "<tr><td colspan=\"4\" class=\"muted\">No products yet.</td></tr>";

  let trows = "";
  for (const t of tags) {
    const tagUrl = BASE_URL + "/p/" + encodeURIComponent(t.tag_uid);
    trows += "<tr><td class=\"mono\">" + esc(t.tag_uid) + "</td><td>" + esc(t.product_name || "") + "</td><td>" + sb(t.status) + "</td><td>" + (t.scan_count || 0) + "</td><td><a href=\"" + tagUrl + "\" target=\"_blank\">" + qrSvg(tagUrl, 80) + "</a><div class=\"mono\" style=\"font-size:10px;word-break:break-all;max-width:190px\">" + esc(tagUrl) + "</div></td><td>" +
      (t.status === "active" ? "<button class=\"btn-s\" data-rev=\"" + esc(t.id) + "\">Revoke</button>" : "") + "</td></tr>";
  }
  if (!trows) trows = "<tr><td colspan=\"6\" class=\"muted\">No tags yet.</td></tr>";

  const opts = products.map(function (p) { return "<option value=\"" + esc(p.id) + "\">" + esc(p.name) + "</option>"; }).join("");

  let dppForm = "";
  const dppId = new URL(request.url).searchParams.get("dpp");
  if (dppId) {
    const one = await call("/api/products/" + encodeURIComponent(dppId));
    const d = (one && one.dpp) || {};
    const p = (one && one.product) || {};
    const c = (one && one.dpp_completeness) || {};
    dppForm = "<div class=\"card\" style=\"margin-top:22px\"><h2>DPP — product passport</h2>" +
      "<p class=\"muted\">" + (c.percent || 0) + "% complete" + (c.missing && c.missing.length ? " · missing: " + esc(c.missing.join(", ")) : "") + "</p>" +
      "<form id=\"dppf\"><input type=\"hidden\" name=\"id\" value=\"" + esc(dppId) + "\">" +
      "<div class=\"field\"><label>Composition</label><input name=\"composition\" value=\"" + esc(d.composition || "") + "\"></div>" +
      "<div class=\"field\"><label>Country of origin</label><input name=\"origin_country\" value=\"" + esc(d.origin_country || "") + "\"></div>" +
      "<div class=\"field\"><label>Batch number</label><input name=\"batch_number\" value=\"" + esc(d.batch_number || p.batch_number || "") + "\"></div>" +
      "<div class=\"field\"><label>Manufactured on</label><input type=\"date\" name=\"manufactured_on\" value=\"" + esc(d.manufactured_on || p.manufactured_on || "") + "\"></div>" +
      "<div class=\"field\"><label>Supplier</label><input name=\"supplier\" value=\"" + esc(d.supplier || "") + "\"></div>" +
      "<div class=\"field\"><label>Care</label><input name=\"care\" value=\"" + esc(d.care || "") + "\"></div>" +
      "<button class=\"btn btn-p\" type=\"submit\">Save DPP</button></form></div>";
  }

  const body = "<div class=\"wrap\">" +
    "<h1>Dashboard</h1><div class=\"msg err\" id=\"err\" style=\"display:none;margin:12px 0\"></div><p class=\"sub\" id=\"who\">" + esc(who) + "</p>" +
    (pending ? "<div class=\"msg\" style=\"display:block;margin:14px 0\">Account awaiting approval. Product activation is disabled until an administrator approves the company.</div>" : "") +
    "<div class=\"stats\"><div class=\"stat\"><div class=\"n\">" + products.length + "</div><div class=\"l\">PRODUCTS</div></div>" +
    "<div class=\"stat\"><div class=\"n\">" + active + "</div><div class=\"l\">ACTIVE</div></div>" +
    "<div class=\"stat\"><div class=\"n\">" + tags.length + "</div><div class=\"l\">TAGS</div></div>" +
    "<div class=\"stat\"><div class=\"n\">" + verifications + "</div><div class=\"l\">VERIFICATIONS</div></div></div>" +
    "<div class=\"card\"><h2>Products</h2><table><thead><tr><th>Name</th><th>Code</th><th>Status</th><th>Actions</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
    "<div class=\"card\" style=\"margin-top:22px\"><h2>New product</h2><form id=\"pf\">" +
    "<div class=\"field\"><label>Name</label><input name=\"name\" required></div>" +
    "<div class=\"field\"><label>Category</label><input name=\"category\"></div>" +
    "<div class=\"field\"><label>Batch number</label><input name=\"batch_number\"></div>" +
    "<div class=\"field\"><label>Manufactured on</label><input type=\"date\" name=\"manufactured_on\"></div>" +
    "<button class=\"btn btn-p\" type=\"submit\">Save</button></form></div>" +
    dppForm +
    "<div class=\"card\" style=\"margin-top:22px\"><h2>QR / NFC tags</h2>" +
    "<form id=\"tf\"><div class=\"field\"><label>Product</label><select name=\"product_id\">" + opts + "</select></div>" +
    "<div class=\"field\"><label>Type</label><select name=\"tag_type\"><option value=\"qr\">QR</option><option value=\"nfc\">NFC</option></select></div>" +
    "<button class=\"btn btn-p\" type=\"submit\">Create tag</button></form>" +
    "<table style=\"margin-top:16px\"><thead><tr><th>Code</th><th>Product</th><th>Status</th><th>Scans</th><th>QR</th><th></th></tr></thead><tbody>" + trows + "</tbody></table></div>" +
    "<div class=\"muted\" style=\"font-size:13px;margin-top:18px;line-height:1.7\"><strong>How to link a tag to a product</strong><ol style=\"margin:8px 0 0;padding-left:20px\"><li>Select a product and type — QR or NFC.</li><li>Press Create tag — the system generates a unique code.</li><li>Print the QR code and attach it to the product. Write the NFC tag with your phone: NDEF record with the link __TGVBASE__/p/YOUR_CODE.</li><li>The customer scans the QR or taps the NFC tag — the public verification page opens with the authenticity status and the digital product passport.</li><li>You can revoke a tag in the list by pressing Revoke — from that moment it stops working.</li></ol></div>" +
    "<p style=\"margin-top:20px\"><button class=\"btn btn-g\" id=\"out\">Sign out</button></p>" +
    "</div>" +
    "<script>(function(){var j=function(u,o){return fetch(u,Object.assign({credentials:\"include\",headers:{\"content-type\":\"application/json\"}},o||{})).then(function(r){return r.json();});};" +
    "var f=document.getElementById(\"pf\");if(f)f.addEventListener(\"submit\",function(e){e.preventDefault();j(\"/api/products\",{method:\"POST\",body:JSON.stringify({name:f.name.value,category:f.category.value,batch_number:f.batch_number.value,manufactured_on:f.manufactured_on.value})}).then(function(){location.reload();});});" +
    "var t=document.getElementById(\"tf\");if(t)t.addEventListener(\"submit\",function(e){e.preventDefault();j(\"/api/tags\",{method:\"POST\",body:JSON.stringify({product_id:t.product_id.value,tag_type:t.tag_type.value})}).then(function(){location.reload();});});" +
    "var df=document.getElementById(\"dppf\");if(df)df.addEventListener(\"submit\",function(e){e.preventDefault();j(\"/api/products/\"+encodeURIComponent(df.id.value)+\"/dpp\",{method:\"PATCH\",body:JSON.stringify({composition:df.composition.value,origin_country:df.origin_country.value,batch_number:df.batch_number.value,manufactured_on:df.manufactured_on.value,supplier:df.supplier.value,care:df.care.value})}).then(function(){location.reload();});});" +
    "document.addEventListener(\"click\",function(e){var b=e.target.closest?e.target.closest(\"button[data-act],button[data-rev]\"):null;if(!b)return;" +
    "if(b.getAttribute(\"data-rev\")){if(!confirm(\"Revoke this tag?\"))return;j(\"/api/tags/\"+encodeURIComponent(b.getAttribute(\"data-rev\"))+\"/revoke\",{method:\"POST\"}).then(function(){location.reload();});return;}" +
    "j(\"/api/products/\"+encodeURIComponent(b.getAttribute(\"data-id\")),{method:\"PATCH\",body:JSON.stringify({status:b.getAttribute(\"data-act\")===\"activate\"?\"active\":\"archived\"})}).then(function(r){if(!r.ok){var e=document.getElementById(\"err\");if(e){e.textContent=r.message||r.error||\"Error\";e.style.display=\"block\";}else{alert(r.message||\"Error\");}return;}location.reload();});});" +
    "var o=document.getElementById(\"out\");if(o)o.addEventListener(\"click\",function(){j(\"/api/auth/logout\",{method:\"POST\"}).then(function(){location.href=\"/\";});});" +
    "})();</script>";

  return page("Dashboard", body, { indexable: false });
}
function verifyResultHtml(d) {
  const map = { valid: ['b-ok', 'Produktas autentiškas'], revoked: ['b-bad', 'Produktas atšauktas'], suspicious: ['b-warn', 'Įtartinas produktas'], not_found: ['b-mut', 'Produktas nerastas'] , not_verified: ['b-warn', 'Nepatvirtinta žyma'], registered: ['b-info', 'Produktas registruotas'] };
  const mm = map[d.result] || map.not_found;
  let h = '<div class="card" style="background:var(--surface2)"><span class="badge ' + mm[0] + '">' + mm[1] + '</span>';
  if (d.product && d.product.is_demo) {
    h += '<div style="border:1px solid #f0b429;background:rgba(240,180,41,.08);color:#f0b429;padding:12px 14px;border-radius:10px;margin:14px 0 0;font-size:14px;line-height:1.6"><strong>Demonstracinis produktas.</strong> Šis įrašas skirtas TAGVERIS platformos demonstracijai. Duomenys pavyzdiniai ir nėra realaus gamintojo sertifikuoti.</div>';
  }
  if (d.product) {
    h += '<h2 style="margin:16px 0 6px">' + esc(d.product.name) + (d.product.is_demo ? ' <span class="badge b-warn">demo</span>' : '') + '</h2>';
    h += '<div class="mono muted">' + esc(d.product.public_code) + '</div>';
    if (d.product.manufacturer) h += '<p class="muted" style="margin:8px 0 0">Gamintojas: ' + esc(d.product.manufacturer) + '</p>';
    if (d.product.category) h += '<p class="muted" style="margin:4px 0 0">Kategorija: ' + esc(d.product.category) + '</p>';
    if (d.product.batch_number) h += '<p class="muted" style="margin:4px 0 0">Partija: ' + esc(d.product.batch_number) + '</p>';
    if (d.product.manufactured_on) h += '<p class="muted" style="margin:4px 0 0">Pagaminta: ' + esc(d.product.manufactured_on) + '</p>';
    if (d.product.description) h += '<p style="margin:12px 0 0">' + esc(d.product.description) + '</p>';
    if (d.dpp) {
      const q = d.dpp;
      h += '<div class="dpp">';
      if (q.composition) h += '<div><span>Sudėtis</span>' + esc(q.composition) + '</div>';
      if (q.origin_country) h += '<div><span>Kilmės šalis</span>' + esc(q.origin_country) + '</div>';
      if (q.supplier) h += '<div><span>Tiekėjas</span>' + esc(q.supplier) + '</div>';
      if (q.care) h += '<div><span>Priežiūra</span>' + esc(q.care) + '</div>';
      if (q.batch_number) h += '<div><span>Partija</span>' + esc(q.batch_number) + '</div>';
      if (q.manufactured_on) h += '<div><span>Pagaminta</span>' + esc(q.manufactured_on) + '</div>';
      if (q.extra) h += '<div><span>Papildoma</span>' + esc(q.extra) + '</div>';
      h += '</div>';
    }
  } else {
    h += '<p class="muted" style="margin:14px 0 0">Su šiuo kodu produkto rasti nepavyko. Patikrinkite kodą arba susisiekite su pardavėju.</p>';
  }
  h += '</div>';
  return h;
}
async function verifyPage(pre, env) {
  let initial = '';
  let pageTitle = REQ_LANG === 'lt' ? 'Produkto patikra' : 'Product verification';
  if (pre && env && env.API) {
    try {
      const qc = String(pre).trim().toUpperCase();
      const response = await env.API.fetch(new Request("https://internal/api/verify/" + encodeURIComponent(qc)));
      const data = await response.json();
      if (data && data.product) pageTitle = data.product.name + " · " + data.product.public_code;
      initial = verifyResultHtml(data || { result: "not_found" });
    } catch (e) { initial = ''; }
  }
  return page(pageTitle, '<div class="wrap"><div class="auth" style="max-width:560px">' +
    '<div id="res" style="margin-bottom:22px">' + initial + '</div>' +
    '<div class="card">' +
    '<h1>' + (REQ_LANG === 'lt' ? 'Produkto patikra' : 'Product verification') + '</h1><p class="sub">' + (REQ_LANG === 'lt' ? 'Įveskite produkto kodą arba nuskenuokite QR / NFC žymą.' : 'Enter the product code or scan a QR / NFC tag.') + '</p>' +
    '<form id="vf"><div class="field"><label>' + (REQ_LANG === 'lt' ? 'Produkto kodas' : 'Product code') + '</label>' +
    '<input id="code" name="code" placeholder="TGV-XXXX-XXXX" value="' + esc(pre || '') + '" required></div>' +
    '<button class="btn btn-p" style="width:100%" type="submit">' + (REQ_LANG === 'lt' ? 'Patikrinti' : 'Verify') + '</button></form>' +
    '</div></div></div><script>' +
    'var R=document.getElementById("res");' +
    'function esc2(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}' +
    'async function run(c){R.innerHTML="<p class=\\"muted\\">Tikrinama...</p>";' +
    'try{var r=await fetch("/api/verify/"+encodeURIComponent(c),{credentials:"include"});var d=await r.json();' +
    'if(!r.ok){R.innerHTML="<div class=\\"msg err\\" style=\\"display:block\\">"+(d.message||d.error||"Klaida")+"</div>";return;}' +
    'var map={valid:["b-ok","Produktas autentiškas"],revoked:["b-bad","Produktas atšauktas"],suspicious:["b-warn","Įtartinas produktas"],not_found:["b-mut","Produktas nerastas"],not_verified:[\"b-warn\",\"Nepatvirtinta žyma\",registered:[\"b-info\",\"Produktas registruotas\"]]};' +
    'var mm=map[d.result]||map.not_found;' +
    'var h="<div class=\\"card\\" style=\\"background:var(--surface2)\\"><span class=\\"badge "+mm[0]+\\">"+mm[1]+"</span>";' +
    'if(d.product){h+="<h2 style=\\"margin:16px 0 6px\\">"+esc2(d.product.name)+(d.product.is_demo?" <span class=\\"badge b-warn\\">demo</span>":"")+"</h2><div class=\\"mono muted\\">"+esc2(d.product.public_code)+"</div>";' +
    'if(d.product.manufacturer){h+="<p class=\\"muted\\" style=\\"margin:8px 0 0\\">Gamintojas: "+esc2(d.product.manufacturer)+"</p>";}' +
    'if(d.product.category){h+="<p class=\\"muted\\" style=\\"margin:4px 0 0\\">Kategorija: "+esc2(d.product.category)+"</p>";}' +
    'if(d.product.batch_number){h+="<p class=\\"muted\\" style=\\"margin:4px 0 0\\">Partija: "+esc2(d.product.batch_number)+"</p>";}' +
    'if(d.product.manufactured_on){h+="<p class=\\"muted\\" style=\\"margin:4px 0 0\\">Pagaminta: "+esc2(d.product.manufactured_on)+"</p>";}' +
    'if(d.product.description){h+="<p style=\\"margin:12px 0 0\\">"+esc2(d.product.description)+"</p>";}' +
    'if(d.dpp){var q=d.dpp;h+="<div class=\\"dpp\\">";' +
    'if(q.composition)h+="<div><span>Sudėtis</span>"+esc2(q.composition)+"</div>";' +
    'if(q.origin_country)h+="<div><span>Kilmės šalis</span>"+esc2(q.origin_country)+"</div>";' +
    'if(q.supplier)h+="<div><span>Tiekėjas</span>"+esc2(q.supplier)+"</div>";' +
    'if(q.care)h+="<div><span>Priežiūra</span>"+esc2(q.care)+"</div>";' +
    'if(q.batch_number)h+="<div><span>Partija</span>"+esc2(q.batch_number)+"</div>";' +
    'if(q.manufactured_on)h+="<div><span>Pagaminta</span>"+esc2(q.manufactured_on)+"</div>";' +
    'if(q.extra)h+="<div><span>Papildoma</span>"+esc2(q.extra)+"</div>";h+="</div>";}' +
    '}else{h+="<p class=\\"muted\\" style=\\"margin:14px 0 0\\">Su šiuo kodu produkto rasti nepavyko. Patikrinkite kodą arba susisiekite su pardavėju.</p>";}' +
    'h+="</div>";R.innerHTML=window.__tgvRisk(d)+window.__tgvCodeType(d)+h+window.__tgvTrust(d)+window.__tgvScans(d);}catch(e){R.innerHTML="<div class=\\"msg err\\" style=\\"display:block\\">Tinklo klaida.</div>";}}' +
    'document.getElementById("vf").addEventListener("submit",function(e){e.preventDefault();run(document.getElementById("code").value.trim());});' +
    'var pre=document.getElementById("code").value.trim();if(pre&&!R.innerHTML.trim()){run(pre);}' +
    '</script>', { indexable: true, path: pre ? '/p/' + pre : '/verify', description: pre ? 'Produkto ' + pre + ' autentiškumo patikra ir skaitmeninis produkto pasas.' : 'TAGVERIS produkto autentiškumo patikra.' });
}
const ADMIN_JS = "var el=function(i){return document.getElementById(i);};\nfunction esc2(s){return String(s==null?\"\":s).replace(/&/g,\"&amp;\").replace(/</g,\"&lt;\").replace(/>/g,\"&gt;\").replace(/\"/g,\"&quot;\");}\nfunction badge(s){var m={active:\"b-ok\",pending:\"b-warn\",suspended:\"b-bad\",draft:\"b-mut\",archived:\"b-warn\",revoked:\"b-bad\",valid:\"b-ok\",registered:\"b-info\",not_found:\"b-mut\",suspicious:\"b-warn\",not_verified:\"b-warn\"};return '<span class=\"badge '+(m[s]||\"b-mut\")+'\">'+esc2(s||\"-\")+\"</span>\";}\nasync function j(u,o){var c=new AbortController();var tm=setTimeout(function(){c.abort();},8000);try{var r=await fetch(u,Object.assign({credentials:\"include\",headers:{\"content-type\":\"application/json\"},signal:c.signal},o||{}));clearTimeout(tm);var d={};try{d=await r.json();}catch(e){}return {ok:r.ok,d:d};}catch(e){clearTimeout(tm);return {ok:false,d:{},err:String(e&&e.message||e)};}}\nfunction showErr(m){var a=el(\"alist\");if(a){a.innerHTML='<div class=\"msg err\" style=\"display:block\">'+esc2(m)+'</div><button class=\"btn btn-p\" id=\"retry\" style=\"margin-top:12px\">Bandyti dar kartą</button>';var rb=el(\"retry\");if(rb){rb.onclick=function(){location.reload();};}}}\nasync function loadStats(){var r=await j(\"/api/admin/overview\");if(!r.ok){showErr((r.d&&(r.d.message||r.d.error))||r.err||\"Nepavyko įkelti statistikos.\");return;}var s=(r.d&&r.d.stats)||{};var vals=[s.manufacturers,s.pending_manufacturers,s.products,s.verifications];for(var i=0;i<4;i++){var e=el(\"a\"+(i+1));if(e)e.textContent=vals[i]==null?0:vals[i];}}\nasync function loadSection(section){section=section||\"manufacturers\";var r=await j(\"/api/admin/\"+section);if(!r.ok){showErr((r.d&&(r.d.message||r.d.error))||r.err||\"Nepavyko įkelti duomenų.\");return;}var list=(r.d&&r.d[section])||[];var h=\"\";\nif(section===\"manufacturers\"){if(!list.length){h='<p class=\"muted\">Nėra gamintojų.</p>';}else{h=\"<table><thead><tr><th>Įmonė</th><th>El. paštas</th><th>Šalis</th><th>Būsena</th><th>Produktai</th><th>Registruota</th><th></th></tr></thead><tbody>\";for(var i=0;i<list.length;i++){var m=list[i];h+=\"<tr><td><strong>\"+esc2(m.company_name||\"-\")+\"</strong></td><td>\"+esc2(m.contact_email||\"-\")+\"</td><td>\"+esc2(m.country||\"-\")+\"</td><td>\"+badge(m.status)+\"</td><td>\"+(m.products_count||0)+\"</td><td>\"+esc2(m.created_at||\"\")+\"</td><td>\";if(m.status===\"pending\"){h+='<button class=\"btn btn-p\" data-act=\"active\" data-id=\"'+esc2(m.id)+'\">Patvirtinti</button> <button class=\"btn btn-g\" data-act=\"suspended\" data-id=\"'+esc2(m.id)+'\">Atmesti</button>';}else{h+='<button class=\"btn btn-g\" data-act=\"pending\" data-id=\"'+esc2(m.id)+'\">Atšaukti</button>';}h+=\"</td></tr>\";}h+=\"</tbody></table>\";}}\nelse if(section===\"leads\"){h=list.length?\"<table><thead><tr><th>Vardas</th><th>El. paštas</th><th>Įmonė</th><th>Užklausa</th><th>Šaltinis</th><th>Data</th></tr></thead><tbody>\":'<p class=\"muted\">Nėra užklausų.</p>';for(var i=0;i<list.length;i++){var x=list[i];h+=\"<tr><td>\"+esc2(x.name)+\"</td><td>\"+esc2(x.email)+\"</td><td>\"+esc2(x.company)+\"</td><td>\"+esc2(x.message)+\"</td><td>\"+esc2(x.source)+\"</td><td>\"+esc2(x.created_at)+\"</td></tr>\";}if(list.length)h+=\"</tbody></table>\";}\nelse if(section===\"orders\"){h=list.length?\"<table><thead><tr><th>Įmonė</th><th>El. paštas</th><th>Kiekis</th><th>Žymos tipas</th><th>Pastabos</th><th>Šaltinis</th><th>Data</th></tr></thead><tbody>\":'<p class=\"muted\">Nėra užsakymų.</p>';for(var i=0;i<list.length;i++){var x=list[i];h+=\"<tr><td>\"+esc2(x.company)+\"</td><td>\"+esc2(x.email)+\"</td><td>\"+esc2(x.qty)+\"</td><td>\"+esc2(x.tag_type)+\"</td><td>\"+esc2(x.notes)+\"</td><td>\"+esc2(x.source)+\"</td><td>\"+esc2(x.created_at)+\"</td></tr>\";}if(list.length)h+=\"</tbody></table>\";}\nelse if(section===\"verifications\"){h=list.length?\"<table><thead><tr><th>Produktas</th><th>Kodas</th><th>Rezultatas</th><th>Vieta</th><th>Data</th></tr></thead><tbody>\":'<p class=\"muted\">Patikrinimų dar nėra.</p>';for(var i=0;i<list.length;i++){var x=list[i];h+=\"<tr><td>\"+esc2(x.product_name)+\"</td><td class=\"mono\">\"+esc2(x.public_code)+\"</td><td>\"+badge(x.result)+\"</td><td>\"+esc2([x.city,x.region,x.country].filter(Boolean).join(\", \"))+\"</td><td>\"+esc2(x.created_at)+\"</td></tr>\";}if(list.length)h+=\"</tbody></table>\";}\nel(\"alist\").innerHTML=h;}\ndocument.addEventListener(\"click\",async function(e){var tab=e.target.closest?e.target.closest(\"[data-s]\"):null;if(tab){document.querySelectorAll(\".tab\").forEach(function(x){x.classList.remove(\"on\");});tab.classList.add(\"on\");await loadSection(tab.getAttribute(\"data-s\"));return;}var t=e.target.closest?e.target.closest(\"button[data-act]\"):null;if(!t)return;var act=t.getAttribute(\"data-act\"),id=t.getAttribute(\"data-id\");if(!act||!id)return;t.disabled=true;var r=await j(\"/api/admin/manufacturers/\"+encodeURIComponent(id),{method:\"PATCH\",body:JSON.stringify({status:act})});if(r.ok){await loadSection(\"manufacturers\");await loadStats();}else{showErr((r.d&&(r.d.message||r.d.error))||\"Nepavyko pakeisti būsenos.\");t.disabled=false;}});\n(function(){var f=el(\"af\");if(!f)return;f.addEventListener(\"submit\",async function(e){e.preventDefault();var em=f.querySelector('input[type=email]'),pw=f.querySelector('input[type=password]'),msg=el(\"am\");if(msg){msg.className=\"msg\";msg.style.display=\"none\";msg.textContent=\"\";}var r=await j(\"/api/admin/login\",{method:\"POST\",body:JSON.stringify({email:em?em.value:\"\",password:pw?pw.value:\"\"})});if(r.ok&&r.d&&r.d.ok){location.reload();return;}if(msg){msg.className=\"msg err\";msg.style.display=\"block\";msg.textContent=(r.d&&(r.d.message||r.d.error))||\"Prisijungti nepavyko.\";}});})();\n(function(){var o=el(\"out\");if(!o)return;o.addEventListener(\"click\",async function(){await j(\"/api/admin/logout\",{method:\"POST\"});location.reload();});})();\n(async function(){var s=await j(\"/api/auth/session\");if(!s.ok&&s.err){showErr(\"Nepavyko pasiekti API. Patikrinkite ryšį ir bandykite dar kartą.\");return;}if(!s.d||!s.d.authenticated||!s.d.admin){el(\"loginbox\").className=\"card\";el(\"who\").textContent=\"Reikia administratoriaus prisijungimo.\";return;}var u=s.d.user||{};el(\"who\").textContent=(u.email||\"admin\")+\" · rolė: \"+(u.role||\"admin\");el(\"loginbox\").className=\"card hide\";el(\"panel\").className=\"\";el(\"out\").className=\"btn btn-g\";await loadStats();await loadSection(\"manufacturers\");})();"
function adminPage() {
  return page('Administratorius', '<div class="wrap">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:24px;flex-wrap:wrap">' +
    '<div><h1 style="margin:0">Administratoriaus skydelis</h1><p class="sub" id="who" style="margin:6px 0 0"></p></div>' +
    '<button class="btn btn-g hide" id="out">Atsijungti</button></div>' +
    '<div id="loginbox" class="card" style="max-width:460px;margin:0 auto"><h2>Administratoriaus prisijungimas</h2>' +
    '<form id="af"><div class="field"><label>El. paštas</label><input type="email" name="email" required autocomplete="username"></div>' +
    '<div class="field"><label>Slaptažodis</label><input type="password" name="password" required autocomplete="current-password"></div>' +
    '<button class="btn btn-p" style="width:100%" type="submit">Prisijungti</button></form>' +
    '<div class="msg" id="am"></div></div>' +
    '<div id="panel" class="hide">' +
    '<div class="stats"><div class="stat"><div class="n" id="a1">-</div><div class="l">Gamintojai</div></div>' +
    '<div class="stat"><div class="n" id="a2">-</div><div class="l">Laukia patvirtinimo</div></div>' +
    '<div class="stat"><div class="n" id="a3">-</div><div class="l">Produktai</div></div>' +
    '<div class="stat"><div class="n" id="a4">-</div><div class="l">Patikrinimai</div></div></div>' +
    '<div class="tabs"><button class="tab on" data-s="manufacturers">Klientai</button>' +
    '<button class="tab" data-s="leads">Leadai</button><button class="tab" data-s="orders">Užsakymai</button>' +
    '<button class="tab" data-s="verifications">Patikrinimai</button></div>' +
    '<div class="card"><div id="alist"></div></div></div>' +
    '<script src="/admin.js"></script>');
}
function forgotPage() {
  return page('Slaptažodžio atkūrimas', '<div class="wrap"><div class="auth"><div class="card">' +
    '<h1>Slaptažodžio atkūrimas</h1><p class="sub">Įveskite savo el. paštą. Jei paskyra egzistuoja, atsiųsime atkūrimo nuorodą.</p>' +
    '<form id="f">' +
    '<div class="field"><label>El. paštas</label><input type="email" name="email" required autocomplete="email"></div>' +
    '<button class="btn btn-p" style="width:100%" type="submit" id="b">Siųsti atkūrimo nuorodą</button>' +
    '</form><div class="msg" id="m"></div>' +
    '<p class="muted" style="margin-top:18px;font-size:14px"><a href="/login">Grįžti į prisijungimą</a></p>' +
    '</div></div></div><script>' + HELP +
    'var f=document.getElementById("f");' +
    'f.addEventListener("submit",async function(e){e.preventDefault();m.className="msg";b.disabled=true;b.textContent="Siunčiama...";' +
    'try{var r=await fetch("/api/auth/forgot-password",{method:"POST",headers:{"content-type":"application/json"},credentials:"include",body:JSON.stringify({email:f.email.value})});' +
    'var d=await r.json();show(d.message||"Jei toks el. paštas registruotas, išsiuntėme atkūrimo nuorodą.","ok");}' +
    'catch(err){show("Tinklo klaida. Bandykite dar kartą.","err");}b.disabled=false;b.textContent="Siųsti atkūrimo nuorodą";});' +
    '</script>');
}
function resetPage(token) {
  return page('Naujas slaptažodis', '<div class="wrap"><div class="auth"><div class="card">' +
    '<h1>Naujas slaptažodis</h1><p class="sub">Nustatykite naują savo paskyros slaptažodį.</p>' +
    '<form id="f">' +
    '<div class="field"><label>Naujas slaptažodis</label><input type="password" name="password" id="pw" required autocomplete="new-password"></div>' +
    '<div class="field"><label>Pakartokite slaptažodį</label><input type="password" name="password2" id="pw2" required autocomplete="new-password"></div>' +
    '<div class="muted" id="st" style="font-size:13px;margin-bottom:12px"></div>' +
    '<button class="btn btn-p" style="width:100%" type="submit" id="b">Išsaugoti naują slaptažodį</button>' +
    '</form><div class="msg" id="m"></div>' +
    '<p class="muted" style="margin-top:18px;font-size:14px"><a href="/login">Grįžti į prisijungimą</a></p>' +
    '</div></div></div><script>' + HELP +
    'var TK=' + JSON.stringify(token) + ';' +
    'var f=document.getElementById("f"),pw=document.getElementById("pw"),pw2=document.getElementById("pw2"),st=document.getElementById("st");' +
    'function score(p){var s=0;if(p.length>=10)s++;if(p.length>=14)s++;if(/[a-z]/.test(p))s++;if(/[A-Z]/.test(p))s++;if(/[0-9]/.test(p))s++;if(/[^A-Za-z0-9]/.test(p))s++;return s;}' +
    'pw.addEventListener("input",function(){var s=score(pw.value);var t=["labai silpnas","silpnas","vidutinis","geras","stiprus","labai stiprus"][Math.min(s,5)];st.textContent=pw.value?("Stiprumas: "+t):"";});' +
    '(async function(){if(!TK){show("Nuoroda negalioja.","err");b.disabled=true;return;}' +
    'try{var r=await fetch("/api/auth/reset-password/validate?token="+encodeURIComponent(TK));var d=await r.json();' +
    'if(!d.valid){show(d.reason==="expired"?"Nuoroda nebegalioja. Prašykite naujos.":(d.reason==="used"?"Nuoroda jau panaudota.":"Nuoroda negalioja."),"err");b.disabled=true;}}catch(e){}})();' +
    'f.addEventListener("submit",async function(e){e.preventDefault();m.className="msg";' +
    'if(pw.value!==pw2.value){show("Slaptažodžiai nesutampa.","err");return;}' +
    'b.disabled=true;b.textContent="Saugoma...";' +
    'try{var r=await fetch("/api/auth/reset-password",{method:"POST",headers:{"content-type":"application/json"},credentials:"include",body:JSON.stringify({token:TK,password:pw.value})});' +
    'var d=await r.json();if(r.ok&&d.ok){show("Slaptažodis pakeistas. Nukreipiame į prisijungimą...","ok");setTimeout(function(){location.href="/login";},1500);return;}show(d.message||d.error||"Nepavyko pakeisti slaptažodžio.","err");}' +
    'catch(err){show("Tinklo klaida. Bandykite dar kartą.","err");}b.disabled=false;b.textContent="Išsaugoti naują slaptažodį";});' +
    '</script>');
}
let TGV_BUF = "";
const TGV_TEXT_MAP = [["Kontaktai","Contact"],["Pardavimai","Sales enquiries"],["Pasiūlymai, kainos, partnerystė","Quotes, pricing, partnership"],["Informacija","General enquiries"],["Bendros užklausos ir informacija","Information and general questions"],["Pagalba","Technical support"],["Techninė pagalba ir paskyros klausimai","Technical help and account issues"],["Patikrinti produktą","Verify product"],["Privatumo politika","Privacy policy"],["Naudojimo taisyklės","Terms of use"],["Valdymo skydelis","Dashboard"],["Prisijungti","Sign in"],["Registruotis","Sign up"],["Kainos","Pricing"],["Sprendimai","Solutions"],["Gamintojams","For manufacturers"],["Parduotuvė","Shop"],["Registered product","DEMO — sample product"],["Registered","DEMO"],["Registruotas produktas","DEMO — pavyzdinis produktas"],["Halden & Co. Leatherworks","DEMO — Halden & Co. (sample)"],["Halden & Co.","DEMO — Halden & Co."],["Portugal","DEMO"],["Add to cart","Request a quote"],["Add To Cart","Request a quote"],["Į krepšelį","Užklausti kainos"],["Clone risk alerts","Priority support"],["Klonų rizikos įspėjimai","Prioritetinė pagalba"],["Manufacturer registration opens with our launch","Manufacturer registration is open — create your account now"],["Gamintojo registracija prasidės paleidimo metu","Gamintojo registracija jau atidaryta — susikurkite paskyrą dabar"],["Enterprise","§BIZ§"],["Business","PRO"],["§BIZ§","Business"],["€0","€19"]];
export default {
  async fetch(request, env) {
    BASE_URL = env.PUBLIC_BASE_URL || "https://tagveris.com";
    IS_DEMO = env.DEMO_MODE === "true";
    const _cm = (request.headers.get("cookie") || "").match(/(?:^|;\s*)tgvai_lang=(lt|en)/);
    CURRENT_LANG = _cm ? _cm[1] : "en";
    const url = new URL(request.url);
    REQ_LANG = langOf(request);
    const p = url.pathname.replace(/\/+$/, '') || '/';
    if (p === '/api' || p.indexOf('/api/') === 0) {
      if (!env.API) {
        return new Response(JSON.stringify({ ok: false, error: 'API binding missing' }), { status: 500, headers: { 'content-type': 'application/json' } });
      }
      return env.API.fetch(request);
    }
    if (IS_DEMO && (p === '/' || p === '')) return Response.redirect(BASE_URL + '/register', 302);
    if (p === '/pricing') return html(pricingPage(langOf(request)));
    if (p === '/login') return html(loginPage());
    if (p === '/forgot-password') return html(forgotPage());
    if (p === '/reset-password') return html(resetPage(url.searchParams.get('token') || ''));
    if (p === '/register') return html(registerPage());
    if (p === '/dashboard') { const dr = await dashboardPage(request, env); return dr instanceof Response ? dr : html(dr); }
    if (p === '/verify') return html(await verifyPage('', env));
    if (p === '/p') return html(await verifyPage('', env));
    if (p.indexOf('/p/') === 0) {
      let code = p.slice(3);
      try { code = decodeURIComponent(code); } catch { /* ignore */ }
      return html(await verifyPage(code, env));
    }
    if (p === '/admin') return html(adminPage());
    if (p === '/privatumas' || p === '/privacy') return html(legalPage('privacy'));
    if (p === '/taisykles' || p === '/terms') return html(legalPage('terms'));
    if (p === '/robots.txt') {
      const txt = 'User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /admin\nDisallow: /api/\nDisallow: /reset-password\nDisallow: /forgot-password\nDisallow: /revoke\nSitemap: https://tagveris.com/sitemap.xml\n';
      return new Response(txt, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
    }
    if (p === '/sitemap.xml') {
      const base = 'https://tagveris.com';
      const paths = ['/', '/contact', '/verify', '/register', '/login', '/privatumas', '/taisykles'];
      const xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + paths.map(function (u) { return '<url><loc>' + base + u + '</loc></url>'; }).join('') + '</urlset>';
      return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
    }
    if (p === '/admin.js') return new Response(ADMIN_JS, { headers: { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-store' } });
    if (p === '/contact' && request.method === 'POST') return contactSubmit(request, env);
    if (p === '/contact') return html(contactPage(''));
    if (env.SITE) {
      const res = await env.SITE.fetch(request);
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('text/html')) return res;
      const FIX = '<script>(function(){var P=["/register","/login","/dashboard","/admin",\"/verify\"];function n(p){return (p||"").replace(/\/+$/,"")||"/";}function t(p){var q=n(p);return P.indexOf(q)>-1||q.indexOf(\"/p/\")===0;}document.addEventListener("click",function(e){var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;if(!a)return;var u;try{u=new URL(a.getAttribute("href"),location.origin);}catch(_){return;}if(u.origin!==location.origin||!t(u.pathname))return;e.preventDefault();e.stopPropagation();location.assign(u.pathname+u.search+u.hash);},true);var b=false;function c(){if(b||!t(location.pathname))return;b=true;setTimeout(function(){b=false;},800);var x=document.body?document.body.textContent:"";if(x.indexOf("design preview")>-1){location.replace(location.pathname+location.search);}}if(document.readyState!=="loading"){setTimeout(c,300);}else{document.addEventListener("DOMContentLoaded",function(){setTimeout(c,300);});}try{new MutationObserver(c).observe(document.documentElement,{childList:true,subtree:true});}catch(_){}})();</script>';
      const injLang = langOf(request);
      const inj = DEMO_BTN + COOKIE_BANNER;
      TGV_BUF = "";
    return new HTMLRewriter().on('button', { text(t) { if (t.text && t.text.indexOf('Add to cart') > -1) t.replace(t.text.split('Add to cart').join('Request a quote')); } }).on('span.font-display.text-4xl.font-semibold', { text(t) { if (t.text.indexOf('€0') > -1) t.replace(t.text.split('€0').join('€19')); } }).on('article', { element(el) { el.prepend('<div style="display:inline-block;background:#f0b429;color:#1a1200;font-weight:700;font-size:11px;letter-spacing:.08em;padding:3px 8px;border-radius:6px;margin-bottom:8px">DEMO — sample data</div>', { html: true }); } }).on('button.mt-4.w-full', { element(el) { el.tagName = 'a'; el.setAttribute('href', 'mailto:sales@tagveris.com?subject=' + encodeURIComponent('TAGVERIS order enquiry')); el.setAttribute('style', 'display:inline-flex;align-items:center;justify-content:center;width:100%;margin-top:1rem;padding:0.5rem 1rem;border-radius:0.375rem;background:#2ee6a8;color:#04120c;font-weight:600;text-decoration:none'); el.setInnerContent('Request a quote'); } }).on('p, span, div, h1, h2, h3, h4, h5, h6, li, td, th, a, button, strong, em, label, small, b, i', { text(t) { TGV_BUF += t.text; if (!t.lastInTextNode) { t.remove(); return; } var o = TGV_BUF; TGV_BUF = ""; for (var i = 0; i < TGV_TEXT_MAP.length; i++) { if (o.indexOf(TGV_TEXT_MAP[i][0]) > -1) o = o.split(TGV_TEXT_MAP[i][0]).join(TGV_TEXT_MAP[i][1]); } t.replace(o); } }).on('body', { element(el) { const asst = ASSISTANT.split('__TGVCTA__').join(injLang === 'lt' ? 'Registruotis' : 'Sign up').split('__TGVBASE__').join(BASE_URL);     el.append(I18N_HEAD + DEMO_MARK + inj + FIX + VERIFY_FIX + PREVIEW_FIX + FAKE_FIX + PRICING_FIX + CTA_FIX + asst, { html: true }); } }).on('body', { text(t) { let v = t.text; if (v.indexOf('__TGVCTA__') > -1) { t.replace(v.split('__TGVCTA__').join(injLang === 'lt' ? 'Registruotis' : 'Sign up')); return; } if (v.indexOf('__TGVBASE__') > -1) { t.replace(v.split('__TGVBASE__').join(BASE_URL)); return; } if (v.indexOf('Halden & Co') > -1 || v.indexOf('TGV-7F3K-29QX') > -1 || v.indexOf('TGV-4B8M-61ZD') > -1) { t.replace(v.split('Halden & Co').join('').split('TGV-7F3K-29QX').join('').split('TGV-4B8M-61ZD').join('')); } } }).transform(res);
    }
    return new Response(notFoundPage(), { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
};

