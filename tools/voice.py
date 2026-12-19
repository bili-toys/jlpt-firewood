"""生成每个读音的音频：python3 tools/voice.py [VOICEVOX 地址，默认 http://127.0.0.1:3036]
声音：VOICEVOX:東北ずん子（style 107）。按读音去重，文件名由读音算出（见 js/voice.js 的 name()），已有的跳过。
先用词的写法合成（重音更自然），合成出来的读法和词库读音对不上时，改用读音合成。"""
import json, os, subprocess, sys, tempfile, urllib.parse as q, urllib.request as u
B = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3036'
SPK = 107
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'voice')
os.makedirs(OUT, exist_ok=True)
def post(p, b=b''):
    return u.urlopen(u.Request(B + p, data=b, headers={'Content-Type': 'application/json'}, method='POST')).read()
def name(r):  # 与 js/voice.js 一致：每个字的码位转 16 进制，用 _ 连起来
    return '_'.join(format(ord(c), 'x') for c in r) + '.mp3'
def kata(s):
    return ''.join(chr(ord(c) + 0x60) if 'ぁ' <= c <= 'ゖ' else c for c in s)
def clean(s):  # 「～ふん」读“ふん”；「あの/あのう」读第一个
    return s.split('/')[0].replace('～', '').replace('〜', '')
words = json.loads(subprocess.check_output(['node', '-e', "const W=new Function(require('fs').readFileSync(process.argv[1],'utf8')+';return WORDS')();console.log(JSON.stringify(Object.values(W).flat().map(w=>[w[0],w[1]])))", os.path.join(ROOT, 'js/words.js')]))
words.append(['スイカ', 'スイカ'])  # 彩蛋
seen, made, fallback = set(), 0, []
tmp = tempfile.mkdtemp()
for w, r in words:
    if r in seen: continue
    seen.add(r)
    f = os.path.join(OUT, name(r))
    if os.path.exists(f): continue
    a = json.loads(post('/audio_query?speaker=%d&text=%s' % (SPK, q.quote(clean(w)))))
    got = a['kana'].replace("'", '').replace('/', '').replace('、', '').replace('_', '')
    if got != kata(clean(r)).replace('ー', 'ー'):
        a = json.loads(post('/audio_query?speaker=%d&text=%s' % (SPK, q.quote(clean(r)))))
        fallback.append(w + ' ' + r)
    a.update(outputSamplingRate=24000, prePhonemeLength=.03, postPhonemeLength=.06, speedScale=.95)
    open(tmp + '/a.wav', 'wb').write(post('/synthesis?speaker=%d' % SPK, json.dumps(a).encode()))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp + '/a.wav', '-ac', '1', '-ar', '24000', '-b:a', '32k', f], check=True)
    made += 1
    if made % 200 == 0: print(made, flush=True)
print('读音', len(seen), '新生成', made, '改用读音合成', len(fallback))
open(os.path.join(tmp, 'fallback.txt'), 'w').write('\n'.join(fallback)); print('对不上的清单', tmp + '/fallback.txt')
