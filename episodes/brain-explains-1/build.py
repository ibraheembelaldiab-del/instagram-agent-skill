import json, subprocess, wave, array, re, os
D = os.path.dirname(os.path.abspath(__file__)); SR = 44100
L = json.load(open(f'{D}/lines.json'))
GAP = {'02': 0.5, '03': 0.45, '04': 0.5, '05': 0.6, '06': 0.6, '07': 0.6, '08': 0.7, '09': 0.3, '10': 0.6, '11': 0.7}
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
t = 0.5; tracks = []
for l in L:
    w = f"{D}/raw/{l['id']}.wav"
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',f"{D}/raw/{l['id']}.mp3",'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5','-ar',str(SR),'-ac','1',w],check=True)
    t += GAP.get(l['id'], 0); d = dur(w); l['start'] = round(t, 3); l['dur'] = round(d, 3); tracks.append((t, w)); t += d
total = t + 1.6
buf = array.array('h', [0] * int(total * SR))
for at, f in tracks:
    wv = wave.open(f); a = array.array('h', wv.readframes(wv.getnframes())); wv.close(); s0 = int(at * SR)
    for k, x in enumerate(a):
        if s0 + k < len(buf): buf[s0 + k] = x
os.makedirs(f'{D}/../cardvid/public/bx', exist_ok=True)
o = wave.open(f'{D}/../cardvid/public/bx/voice.wav', 'w'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(buf.tobytes()); o.close()
def brk(p, n=30):
    w = p.split(); out = []; cur = ''
    for x in w:
        if cur and len(cur) + 1 + len(x) > n: out.append(cur); cur = x
        else: cur = (cur + ' ' + x).strip()
    if cur: out.append(cur)
    if len(out) > 1 and len(out[-1]) < 9: last = out.pop(); out[-1] += ' ' + last
    return out
caps = []
for l in L:
    parts = [q for p in re.findall(r'[^,.!?:]+[,.!?:]*', l['say']) if p.strip(',.!?: ') for q in brk(p.strip())]
    tot = sum(len(p) + 6 for p in parts); acc = 0
    for p in parts:
        a = l['start'] + l['dur'] * acc / tot; acc += len(p) + 6; b = l['start'] + l['dur'] * acc / tot
        caps.append({'text': p.rstrip(',:'), 'start': round(a, 3), 'end': round(b + 0.1, 3)})
S_ = {l['id']: l['start'] for l in L}
sfx = [
 {'at': 0.3, 'f': 'crickets', 'v': 0.35},
 {'at': S_['02'] + 1.0, 'f': 'squeak', 'v': 0.4},
 {'at': S_['03'] - 0.15, 'f': 'pop', 'v': 0.7},
 {'at': S_['04'] - 0.15, 'f': 'whoosh', 'v': 0.5},
 {'at': S_['05'] + 1.2, 'f': 'bonk', 'v': 0.55},
 {'at': S_['06'] + 0.5, 'f': 'boing2', 'v': 0.4},
 {'at': S_['07'] - 0.2, 'f': 'whoosh2', 'v': 0.4}, {'at': S_['07'] + 1.0, 'f': 'crickets', 'v': 0.3},
 {'at': S_['08'] - 0.15, 'f': 'pop', 'v': 0.6},
 {'at': S_['10'] - 0.15, 'f': 'whoosh', 'v': 0.45}, {'at': S_['10'] + 2.2, 'f': 'button', 'v': 0.6},
 {'at': S_['11'] - 0.15, 'f': 'boing', 'v': 0.45},
]
json.dump({'lines': L, 'caps': caps, 'sfx': sfx, 'total': round(total, 2)}, open(f'{D}/../cardvid/src/bx.json', 'w'), ensure_ascii=False, indent=1)
print('total', round(total, 1), len(caps))
