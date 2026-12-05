// Screenshot tour of screens not reviewed before. node tour.js <app dir> <out dir>
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8778);
  const b = await launch({ port: 9345 });
  const shot = async n => { await b.wait(500); await b.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true }); await b.shot(path.join(out, `t-${n}.png`)); };
  const E = s => b.eval(s);
  try {
    await b.goto('http://127.0.0.1:8778/index.html?lang=ko', 1200);
    await E(`localStorage.clear();1`);
    await b.goto('http://127.0.0.1:8778/index.html?lang=ko', 3000);
    await shot('01-home-kor');
    await E(`document.querySelector('#cv-next').click();document.querySelector('#cv-next').click();1`); await shot('02-home-jpn');
    await E(`document.querySelector('#cv-hero .ccard').click();1`); await shot('03-jpn-page');
    await E(`document.querySelector('[data-wm="omikuji"]').click();1`); await shot('04-omikuji-intro');
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(800);
    await E(`(()=>{const x=[...document.querySelectorAll('#kv-body button')].find(b=>!b.disabled&&/뽑|흔들|draw|引/.test(b.textContent));if(x)x.click()})()`); await b.wait(1500);
    await shot('05-omikuji-result');
    await E(`document.querySelector('#kv').querySelector('#kv-back').click();document.querySelector('#kv-back')&&document.querySelector('#kv-back').click();1`);
    await b.goto('http://127.0.0.1:8778/index.html?lang=ko', 2500);
    await E(`document.querySelector('#card').click();1`); await shot('06-kor-page');
    await E(`document.querySelector('#klist [data-km="saju"]').click();1`); await shot('07-category');
    await b.goto('http://127.0.0.1:8778/index.html?lang=ko', 2500);
    await E(`document.querySelector('.nav [data-nav="pass"]').click();1`); await shot('08-passport');
    await E(`document.querySelector('.nav [data-nav="set"]').click();1`); await shot('09-settings');
    await E(`document.querySelector('#sv .cv-body').scrollTop=2000;1`); await shot('10-settings-bottom');
    await b.goto('http://127.0.0.1:8778/index.html?lang=ko', 2500);
    await E(`document.querySelector('#menu-btn').click();document.querySelector('[data-mm="login"]').click();1`); await shot('11-login');
    console.log('logs:', b.logs.filter(l => !/favicon/.test(l)).join('\n') || 'none');
  } finally { await b.close(); srv.close(); }
})();
