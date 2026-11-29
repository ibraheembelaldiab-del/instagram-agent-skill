import json, re, os
D = os.path.dirname(os.path.abspath(__file__))
L = {l['id']: l for l in json.load(open(f'{D}/lines.json'))}
S = lambda i: L[i]['start']; E = lambda i: L[i]['start'] + L[i]['dur']
# (image, start, end, from(scale,x,y), to(scale,x,y))
Z = lambda s, x=0, y=0: [s, x, y]
plan = [
 ('A', 0.0, S('03') - 0.2, Z(1.0), Z(1.12, 0, 20)),
 ('B', S('02') - 0.1, S('03') - 0.2, Z(1.05), Z(1.18, 0, 60)),
 ('C', S('03') - 0.2, S('04') - 0.1, Z(1.0), Z(1.08, 0, 0)),
 ('C', S('04') - 0.1, S('04') + L['04']['dur'] / 3, Z(1.7, 280, 200), Z(1.75, 270, 190)),
 ('C', S('04') + L['04']['dur'] / 3, S('04') + 2 * L['04']['dur'] / 3, Z(1.7, 100, 200), Z(1.75, 90, 190)),
 ('C', S('04') + 2 * L['04']['dur'] / 3, S('05') - 0.1, Z(1.7, -90, 230), Z(1.75, -100, 220)),
 ('B', S('05') - 0.1, S('06') - 0.1, Z(1.25, 0, 80), Z(1.1, 0, 30)),
 ('D', S('06') - 0.1, S('07') - 0.1, Z(1.0, 0, 0), Z(1.15, -40, 60)),
 ('E', S('07') - 0.1, S('08') + L['08']['dur'] * 0.45, Z(1.05), Z(1.15, 0, -30)),
 ('F', S('08') + L['08']['dur'] * 0.45, S('09') - 0.1, Z(1.25, 0, 40), Z(1.05)),
 ('G', S('09') - 0.1, S('10') - 0.1, Z(1.3, 140, 150), Z(1.4, 150, 170)),
 ('G', S('10') - 0.1, S('11') - 0.1, Z(1.45, -170, -120), Z(1.55, -180, -130)),
 ('H', S('11') - 0.1, S('12') - 0.1, Z(1.0), Z(1.1, 0, 60)),
 ('H', S('12') - 0.1, S('13') - 0.2, Z(1.6, 0, 300), Z(1.7, 0, 310)),
 ('I', S('13') - 0.2, S('15') - 0.1, Z(1.0), Z(1.2, 0, 40)),
 ('J', S('15') - 0.1, S('16') - 0.1, Z(1.0), Z(1.15, 0, -20)),
 ('H', S('16') - 0.1, S('17') - 0.1, Z(1.55, 0, 300), Z(1.65, 0, 290)),
 ('K', S('17') - 0.1, S('18') - 0.1, Z(1.0), Z(1.08)),
 ('K', S('18') - 0.1, S('19') - 0.1, Z(1.5, 180, 100), Z(1.6, 190, 110)),
 ('L', S('19') - 0.1, S('21') - 0.2, Z(1.0), Z(1.15, 0, 30)),
 ('N', S('21') - 0.2, S('22') - 0.1, Z(1.0), Z(1.12, 0, 0)),
 ('O', S('22') - 0.1, S('23') - 0.2, Z(1.05), Z(1.15, 0, 50)),
 ('P', S('23') - 0.2, S('25') - 0.2, Z(1.0), Z(1.2, 0, 60)),
 ('K', S('25') - 0.2, E('25') + 1.8, Z(1.25, 180, 90), Z(1.0)),
]
segs = [{'img': f'ep2s/{a}.png', 'start': round(s, 3), 'dur': round(e - s, 3), 'a': f, 'b': t} for a, s, e, f, t in plan]
caps = []
for l in L.values():
    parts = [p for p in re.findall(r'[^,.!?…]+[,.!?…]*', l['say']) if p.strip(',.!?… ')]
    def brk(p, n=34):
        w = p.split(); out = []; cur = ''
        for x in w:
            if cur and len(cur) + 1 + len(x) > n: out.append(cur); cur = x
            else: cur = (cur + ' ' + x).strip()
        if cur: out.append(cur)
        if len(out) > 1 and len(out[-1]) < 10: last = out.pop(); out[-1] += ' ' + last
        return out
    parts = [q for p in parts for q in brk(p)]
    tot = sum(len(p) for p in parts); acc = 0
    for p in parts:
        a = l['start'] + l['dur'] * acc / tot; acc += len(p); b = l['start'] + l['dur'] * acc / tot
        caps.append({'text': p.strip().rstrip(',.'), 'start': round(a, 3), 'end': round(b + 0.12, 3)})
sfx = [
 {'at': 0.5, 'f': 'cloth', 'v': 0.6}, {'at': 0.6, 'f': 'rip', 'v': 0.7},
 *[{'at': 0.9 + k * 0.2, 'f': 'plop1' if k % 2 else 'plop2', 'v': 0.35} for k in range(6)],
 {'at': S('04') + 0.3, 'f': 'crickets', 'v': 0.45},
 *[{'at': S('06') + k * 0.45, 'f': 'step', 'v': 0.3} for k in range(5)],
 {'at': S('08') + L['08']['dur'] * 0.2, 'f': 'button', 'v': 0.6},
 {'at': S('08') + L['08']['dur'] * 0.45 - 0.1, 'f': 'whoosh', 'v': 0.6}, {'at': S('08') + L['08']['dur'] * 0.45, 'f': 'bonk', 'v': 0.9}, {'at': S('08') + L['08']['dur'] * 0.45 + 0.05, 'f': 'boing2', 'v': 0.4},
 {'at': S('11') - 0.1, 'f': 'pop', 'v': 0.7},
 {'at': S('13') - 0.2, 'f': 'whoosh2', 'v': 0.4}, {'at': S('17') - 0.1, 'f': 'whoosh2', 'v': 0.4},
 *[{'at': S('19') + 0.5 + k * 0.35, 'f': 'plop1', 'v': 0.25} for k in range(6)],
 {'at': S('21') - 0.2, 'f': 'squeak', 'v': 0.25},
 {'at': S('24') - 0.6, 'f': 'eat', 'v': 0.5}, {'at': E('24') + 0.15, 'f': 'burp', 'v': 0.6},
]
total = E('25') + 1.8
json.dump({'segs': segs, 'caps': caps, 'sfx': sfx, 'total': round(total, 2), 'voice': 'ep2e/voice.wav'}, open(os.path.expanduser(f'{D}/../cardvid/src/ep2e.json'), 'w'), ensure_ascii=False, indent=1)
print('total', round(total, 1), len(segs), len(caps))
