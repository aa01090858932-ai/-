// node probe.js <app dir> <port> <expr-file>  : load app with the flow test profile, run steps from a JSON list of expressions
const { serve, launch } = require('./cdp.js');
const fs = require('fs');
(async () => {
  const [,, dir, port, file, shot] = process.argv;
  const steps = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
  const srv = await serve(dir, +port);
  const b = await launch({ port: +(process.env.CDP_PORT || 9335) });
  try {
    await b.goto(`http://127.0.0.1:${port}/index.html?lang=ko`, 3500);
    for (const s of steps) {
      if (s.wait) { await b.wait(s.wait); continue; }
      if (s.shot) { await b.shot(s.shot); console.log('shot', s.shot); continue; }
      try { console.log(JSON.stringify(await b.eval(s)).slice(0, 1500)); } catch (e) { console.log('ERR', e.message.slice(0, 300)); }
    }
    b.logs.filter(l => !/favicon/.test(l)).forEach(l => console.log('!', l.slice(0, 300)));
  } finally { await b.close(); srv.close(); }
})();
