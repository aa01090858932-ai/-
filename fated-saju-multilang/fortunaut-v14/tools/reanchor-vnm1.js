// Re-anchor VNM-1 #47 onto the China/Taiwan late-Zi change in ziwei(): the Vietnamese lunar date is taken from the same (possibly shifted) solar day.
const fs = require('fs'), f = process.argv[2];
const p = JSON.parse(fs.readFileSync(f, 'utf8'));
const i = p.findIndex(x => x.id === 'VNM-1' && x.find === 'lun=Solar.fromYmd(so.y,so.m,so.d).getLunar()');
if (i < 0) throw new Error('patch not found');
p[i].find = 'const lun=(sh?s0.next(sh):s0).getLunar(),';
p[i].replace = 'const ss=sh?s0.next(sh):s0,lun=vn?asLunar(vnLunar(ss.getYear(),ss.getMonth(),ss.getDay())):ss.getLunar(),';
fs.writeFileSync(f.replace(/\.json$/, '.reanchored.json'), JSON.stringify(p, null, 1));
console.log('re-anchored #' + i);
