import json, subprocess, wave, array, os
D = os.path.dirname(os.path.abspath(__file__))
jobs = json.load(open(f'{D}/jobs.json'))
WHO = {'auntie_deep': 'auntie', 'jay': 'jay', 'brain': 'brain', 'catold': 'cat', 'nar': 'nar'}
AF = {'auntie': 'asetrate=24000*0.95,aresample=24000,atempo=1.18,', 'cat': '', 'jay': 'atempo=1.03,', 'brain': 'atempo=1.06,', 'nar': 'atempo=1.02,'}
GAP = {'02': 0.35, '05': 0.35, '07': 0.4, '09': 0.5, '12': 0.4, '13': 0.7, '17': 0.7, '21': 1.0, '22': 0.5, '23': 0.7, '24': 0.4, '25': 1.0}
SR = 44100
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
out = []; tracks = []; t = 0.3
for i, j in enumerate(jobs):
    who = WHO[j['who']]
    af = AF[who] + 'silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=stop_periods=-1:stop_duration=0.45:stop_threshold=-42dB,loudnorm=I=-16:TP=-1.5'
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',f"{D}/raw/{j['name']}.wav",'-af',af,'-ar',str(SR),'-ac','1',f'{D}/q_t{i}.wav'],check=True)
    if i: t += GAP.get(j['name'], 0.3)
    d = dur(f'{D}/q_t{i}.wav')
    out.append({'id': j['name'], 'who': who, 'say': j['text'], 'start': round(t, 3), 'dur': round(d, 3)})
    tracks.append((t, f'{D}/q_t{i}.wav')); t += d
total = t + 1.8
buf = array.array('h', [0] * int(total * SR))
for at, f in tracks:
    w = wave.open(f); a = array.array('h', w.readframes(w.getnframes())); w.close()
    s0 = int(at * SR)
    for k, x in enumerate(a):
        if s0 + k < len(buf): buf[s0 + k] = x
o = wave.open(f'{D}/voice.wav', 'w'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(buf.tobytes()); o.close()
json.dump(out, open(f'{D}/lines.json', 'w'), ensure_ascii=False, indent=1)
print('total', round(total, 1))
