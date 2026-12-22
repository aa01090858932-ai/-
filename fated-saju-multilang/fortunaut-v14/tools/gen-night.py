#!/usr/bin/env python3
"""Generate the dark theme ("night") for fortunaut/index.html from its light CSS.

Same rules as the light theme, read in the dark: every colour in the light CSS is
mapped by the job it does (paper/surface, hairline, ink/text) so the hue family
(cream, maroon, red ink, navy, gold) stays and only the lightness turns over.
The result is written between /* night:start */ and /* night:end */ at the end
of the last <style> block, scoped under :root.fn-night (set by applyPrefs).

Run again after any light CSS change:  python3 tools/gen-night.py fortunaut/index.html
"""
import re, sys, colorsys

START, END = '/* night:start */', '/* night:end */'
P = ':root.fn-night'

NAMED = {'white': (255, 255, 255), 'black': (0, 0, 0)}
COL = re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black)\b')

TEXT_PROPS = {'color', '-webkit-text-fill-color', 'caret-color', 'fill', 'stroke', 'text-decoration-color', 'accent-color', 'scrollbar-color'}
SURF_PROPS = {'background', 'background-color', 'background-image'}
LINE_PROPS = {'border', 'border-top', 'border-bottom', 'border-left', 'border-right', 'border-color', 'border-top-color',
              'border-bottom-color', 'border-left-color', 'border-right-color', 'outline', 'outline-color', 'box-shadow',
              'column-rule', 'border-block', 'border-inline', 'border-block-start', 'border-block-end'}
VAR_ROLE = {
    'surf': ['--bg', '--backdrop', '--nav', '--field', '--paper', '--fn-card', '--fn-page', '--fn-soft', '--cream', '--fn-cream', '--gold'],
    'line': ['--line', '--rule', '--fn-line'],
    'text': ['--fg', '--muted', '--fn-ink', '--fn-muted', '--fn-navy', '--ink-soft', '--cream-fg', '--brand', '--seal', '--fn-gold', '--gold-2'],
    'accent': ['--fn-maroon', '--fn-maroon-2'],
}
VR = {v: r for r, vs in VAR_ROLE.items() for v in vs}


def parse_col(t):
    t = t.strip()
    if t in NAMED:
        return NAMED[t] + (1.0,)
    if t.startswith('#'):
        h = t[1:]
        if len(h) in (3, 4):
            h = ''.join(c * 2 for c in h)
        r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return (r, g, b, a)
    nums = re.findall(r'[\d.]+%?', t)
    if len(nums) < 3:
        return None
    def ch(x):
        return float(x[:-1]) * 2.55 if x.endswith('%') else float(x)
    a = 1.0
    if len(nums) >= 4:
        a = float(nums[3][:-1]) / 100 if nums[3].endswith('%') else float(nums[3])
    return (ch(nums[0]), ch(nums[1]), ch(nums[2]), a)


def fmt(r, g, b, a):
    r, g, b = (max(0, min(255, round(x))) for x in (r, g, b))
    if a >= 0.999:
        return '#%02x%02x%02x' % (r, g, b)
    return 'rgba(%d,%d,%d,%s)' % (r, g, b, ('%.3f' % a).rstrip('0').rstrip('.'))


def remap(c, role, ctx=''):
    r, g, b, a = c
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if role == 'text':
        if l >= 0.55:
            return None  # already light (white on photos/buttons): keep
        l2, s2 = 0.93 - l * 0.45, s * 0.7
    elif role == 'surf':
        if l >= 0.55:
            l2, s2 = 0.085 + (1 - l) * 0.5, s * 0.35
        elif a < 0.6 and l < 0.2:
            return None  # dark veil (photo overlays, scrims): keep
        else:
            l2, s2 = min(l + 0.08, 0.42), s * 0.85
    elif role == 'line':
        if ctx == 'shadow' and l < 0.45 and a < 0.6:
            return None  # a real shadow: keep
        if l >= 0.55:
            l2, s2 = 0.20 + (1 - l) * 0.35, s * 0.4
        else:
            l2, s2 = 0.78 - l * 0.5, s * 0.6
    elif role == 'accent':
        l2, s2 = 0.42, s * 0.75
    else:
        return None
    rr, gg, bb = colorsys.hls_to_rgb(h, l2, s2)
    return fmt(rr * 255, gg * 255, bb * 255, a)


def map_value(val, role, prop):
    ctx = 'shadow' if 'shadow' in prop else ''
    changed = [False]
    def sub(m):
        c = parse_col(m.group(0))
        if not c:
            return m.group(0)
        n = remap(c, role, ctx)
        if n is None:
            return m.group(0)
        changed[0] = True
        return n
    if 'url(' in val:
        return val  # images stay; re-emitted so the light cascade order holds in the dark
    return COL.sub(sub, val)


def strip_comments(css):
    return re.sub(r'/\*.*?\*/', '', css, flags=re.S)


def parse(css):
    """Yield (media_stack, selector, body) for plain rules; nested @media/@supports kept as a stack."""
    i, n, stack, out = 0, len(css), [], []
    buf = ''
    depth_kind = []  # 'at' or 'rule'
    while i < n:
        ch = css[i]
        if ch in '"\'':
            j = css.index(ch, i + 1)
            buf += css[i:j + 1]
            i = j + 1
            continue
        if ch == '{':
            pre = buf.strip()
            buf = ''
            if pre.startswith('@media') or pre.startswith('@supports'):
                stack.append(pre)
                depth_kind.append('at')
                i += 1
                continue
            # rule or other at-rule: read body to the matching brace
            d, j = 1, i + 1
            while j < n and d:
                if css[j] == '{':
                    d += 1
                elif css[j] == '}':
                    d -= 1
                j += 1
            body = css[i + 1:j - 1]
            if not pre.startswith('@'):
                out.append((tuple(stack), pre, body))
            i = j
            continue
        if ch == '}':
            if depth_kind:
                depth_kind.pop()
                stack.pop()
            buf = ''
            i += 1
            continue
        if ch == ';' and not depth_kind and buf.strip().startswith('@'):
            buf = ''
            i += 1
            continue
        buf += ch
        i += 1
    return out


def prefix(sel):
    outs = []
    for s in [x.strip() for x in re.split(r',(?![^()]*\))', sel)]:
        if not s:
            continue
        if s.startswith(':root'):
            outs.append(P + s[5:])
        elif s.startswith('html'):
            outs.append(P + s[4:])
        else:
            outs.append(P + ' ' + s)
    return ','.join(outs)


def decls(body):
    for d in re.split(r';(?![^()]*\))', body):
        if ':' not in d:
            continue
        k, v = d.split(':', 1)
        yield k.strip(), v.strip()


EXTRA = '''
:root.fn-night .pw h3{color:#e2c2c2}
:root.fn-night .my-mini:not(.pri),:root.fn-night .my-add b{color:#e2c2c2}
:root.fn-night .el0{background:#2f6340}
:root.fn-night .el2{background:#6b5822}
:root.fn-night .today-score i,:root.fn-night .kscore i{color:#e8b23a}
:root.fn-night .flow.pform .opt input:checked::after{border-color:#fff}
:root.fn-night .tc-row::after{color:#ddb7b5}
:root.fn-night .f-need{color:#d9c28f}
:root.fn-night .my-free b{color:#e0a59c}
:root.fn-night .fn-cf-b button.dg.dg{background:#a33c33;color:#fff}
:root.fn-night .tc-left{color:#d9c28f}
:root.fn-night .nyb-go{color:#f6d38a}
:root.fn-night .pdo-m{color:#d9c28f}
:root.fn-night .pdo-go{color:#e7a49e}
@media (hover:hover){:root.fn-night .pdo:hover{background:#2a2518}}
:root.fn-night .pdo:active{background:#312c20}
:root.fn-night .pst-ok{background:#b8463c;box-shadow:0 0 0 2px var(--paper,#211d10)}
:root.fn-night .pstamp:not(.done) .pst-f{outline-color:#5d5545}
:root.fn-night .pstamp.go .pst-n{color:#e7a49e}
:root.fn-night .pstamp:not(.done) img{background:#cfc4ab;box-shadow:0 0 0 2px #cfc4ab;filter:grayscale(1) brightness(var(--k,1)) opacity(.55)}
:root.fn-night .pnext{background:#312c20;border-color:#5b513c;color:#f0e2c4}
:root.fn-night .pnext i,:root.fn-night .rp-go{color:#e7a49e}
:root.fn-night .ln-n{color:#b9b4a8}
:root.fn-night .mapv-hint{color:#d6d3cc}
:root.fn-night .ms-n{color:#f0e8d8;text-shadow:0 0 2px #1b1811,0 0 2px #1b1811,0 0 3px #1b1811,0 0 4px #1b1811}
:root.fn-night .ms-k{background:#211d10;color:#e7a49e;box-shadow:0 0 0 1.2px #e7a49e}
:root.fn-night .mlead line{stroke:#d8cdb4}
:root.fn-night .map-cr{color:#aeb4bd}
:root.fn-night .crd-more summary{color:#d9c28f}
:root.fn-night .prps.prp-drop .rpcard:not(.off){background:#312c20}
:root.fn-night .xhome .xc::after{color:#ddb7b5}
:root.fn-night .tcard-lead{color:#e4e2ea}
:root.fn-night .cdots-n{color:#a9a6ae}
:root.fn-night .cv.home .tcard-k,:root.fn-night .cv.home .tc-sub{color:#c7cfe3}
:root.fn-night .ccard.photo .ccard-k{color:#f8dcae}
:root.fn-night .pw-ways li.pw-info{color:#a9a6ae}
:root.fn-night .pw-inv::after{color:#daa9a6}
:root.fn-night .pw-ways li.pw-sh{background:#4a3b22;box-shadow:inset 0 0 0 1px #7a6236}
:root.fn-night .pw-ways li.pw-sh .pw-inv,:root.fn-night .pw-ways li.pw-sh .ico{color:#f6d9b8}
:root.fn-night .flow .opt input{border:2px solid rgba(255,255,255,.75);background:none}
:root.fn-night .flow .opt input:checked{background:#fff;border-color:#fff}
:root.fn-night .flow .opt input:checked::after{border:2px solid #1a1418;border-top:0;border-right:0}
:root.fn-night{color-scheme:dark}
:root.fn-night .logo-full.logo-on-light{display:none}
:root.fn-night .logo-full.logo-on-dark{display:block}
:root.fn-night .pstamp img,:root.fn-night .mstamp img{background:#e9dfc8;border-radius:50%;box-shadow:0 0 0 2px #e9dfc8}
:root.fn-night .mstamp:not(.done):not(.open) img{background:#bdb29b;box-shadow:0 0 0 2px #bdb29b}
:root.fn-night .ax em{background:#d8c49a}
:root.fn-night img[src*="asia-map"]{filter:invert(.9) hue-rotate(180deg) sepia(.2) brightness(1.3)}
'''


def main(path):
    s = open(path, encoding='utf8').read()
    s = re.sub(re.escape(START) + r'.*?' + re.escape(END) + r'\n?', '', s, flags=re.S)
    css = ''.join(re.findall(r'<style[^>]*>(.*?)</style>', s, re.S))
    rules = parse(strip_comments(css))
    out, cnt = [], 0
    for media, sel, body in rules:
        if 'fn-dark' in sel or 'fn-night' in sel or any('prefers-color-scheme' in m for m in media):
            continue
        if '@keyframes' in sel or sel.startswith('from') or sel.startswith('to') or re.fullmatch(r'[\d.%,\s]+', sel):
            continue
        new = []
        for k, v in decls(body):
            kl = k.lower()
            imp = '!important' in v
            if kl.startswith('--'):
                role = VR.get(kl)
            elif kl in TEXT_PROPS:
                role = 'text'
            elif kl in SURF_PROPS:
                role = 'surf'
            elif kl in LINE_PROPS:
                role = 'line'
            else:
                role = None
            if not role:
                continue
            m = map_value(v.replace('!important', '').strip(), role, kl)
            if m:
                new.append('%s:%s%s' % (k, m, '!important' if imp else ''))
        if new:
            rule = prefix(sel) + '{' + ';'.join(new) + '}'
            for mq in reversed(media):
                rule = mq + '{' + rule + '}'
            out.append(rule)
            cnt += 1
    block = START + '\n' + '\n'.join(out) + EXTRA + END + '\n'
    k = s.rfind('</style>')
    s = s[:k] + block + s[k:]
    open(path, 'w', encoding='utf8').write(s)
    print('night rules:', cnt)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'fortunaut/index.html')
