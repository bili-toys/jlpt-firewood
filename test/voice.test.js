// node test/voice.test.js：词库里每个读音都有音频，文件名和 tools/voice.py 算法一致
const assert=require('assert'),fs=require('fs'),V=require('../js/voice.js'),W=new Function(fs.readFileSync(__dirname+'/../js/words.js','utf8')+';return WORDS')();
assert.equal(V.name('ともだち'),'3068_3082_3060_3061.mp3');
const rs=new Set(Object.values(W).flat().map(w=>w[1]));rs.add('スイカ');const miss=[...rs].filter(r=>!fs.existsSync(__dirname+'/../voice/'+V.name(r)));
assert.equal(miss.length,0,'缺音频：'+miss.slice(0,10).join(' '));
let bytes=0;for(const f of fs.readdirSync(__dirname+'/../voice'))bytes+=fs.statSync(__dirname+'/../voice/'+f).size;
console.log('朗读音频：通过；',rs.size,'个读音，共',(bytes/1048576).toFixed(1),'MB')
