import json, sys, os, subprocess, urllib.parse
key = os.environ['PIXABAY_API_KEY']; q = sys.argv[1]; tag = sys.argv[2]
u = f"https://pixabay.com/api/videos/?key={key}&q={urllib.parse.quote_plus(q)}&per_page=30&safesearch=true"
d = json.loads(subprocess.check_output(['curl', '-s', '-m', '40', u]))
out = []
for h in d['hits']:
    v = h['videos']; best = v['large'] if v.get('large', {}).get('url') else v['medium']
    out.append({'id': h['id'], 'dur': h['duration'], 'w': best['width'], 'h': best['height'], 'url': best['url'], 'thumb': best.get('thumbnail') or v['medium'].get('thumbnail'), 'tags': h['tags']})
out.sort(key=lambda r: (r['h'] < r['w'], -r['h']))
json.dump(out, open(f'{tag}.json', 'w'), indent=1)
for r in out[:6]: print(tag, r['id'], r['w'], r['h'], r['dur'], r['tags'][:60])
