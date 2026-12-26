// server.js starts a real server when loaded, so its word patterns are read from the source and tested here.
const assert = require('assert'), src = require('fs').readFileSync(require('path').join(__dirname, 'server.js'), 'utf8').split('\n');
const names = ['wantsYt', 'wantsGh', 'wantsForm', 'wantsMail', 'MAIL_TALK', 'VIDEO_TALK', 'GH_TALK', 'FORM_TALK', 'TOOL_FAIL', 'recentTalk', 'hasOutside', 'ACTION_TALK'];
const lines = names.map(n => { const l = src.filter(x => x.startsWith(`const ${n} =`)); assert.equal(l.length, 1, n); return l[0]; });
const make = new Function('process', 'yt', 'ghx', 'form', lines.join('\n') + `\nreturn { ${names.join(', ')} };`);
const S = make({ env: { GITHUB_TOKEN: 'x' } }, {}, {}, {}), none = make({ env: {} }, null, null, null), user = content => [{ role: 'user', content }];
// whatever makes the server fetch data must also let that data into the prompt
for (const [wants, talk, list] of [['wantsYt', 'VIDEO_TALK', ['ট্রান্সক্রিপ্ট দেখো', 'transcript বলো', 'ভিডিওটা বুঝাও', 'youtube']], ['wantsGh', 'GH_TALK', ['আমার রিপো দেখাও', 'নতুন PR আছে?', 'github দেখো', 'issue কয়টা']],
  ['wantsForm', 'FORM_TALK', ['ফর্মটা দেখো', 'এটা পূরণ করো', 'fill this']], ['wantsMail', 'MAIL_TALK', ['মেইল পড়ো', 'read my email', 'ইমেইলের উত্তর দাও']]])
  for (const t of list) { assert(S[wants](user(t)), wants + ' ' + t); assert(S[talk].test(t), talk + ' ' + t); }
// failures are spoken, successes are not
const quoted = [...src.join('\n').matchAll(/'(এই কাজটা আমি এখনো করতে পারি না|কাজটা ঠিকমতো করতে পারিনি[^']*)'/g)].map(m => m[1]); assert.equal(quoted.length, 2);
for (const t of [...quoted, 'এই id-র কাজ নেই', 'শুরুর সময় ঠিক নয়']) assert(S.TOOL_FAIL.test(t), t);
for (const t of ['যোগ হয়েছে #3', 'শেষ চিহ্নিত', 'মুছে ফেলা হয়েছে', 'নোট সংরক্ষিত', 'ক্যালেন্ডারে যোগ হচ্ছে', 'জমা হয়েছে বলে রাখলাম', 'পরীক্ষা সেট হয়েছে']) assert(!S.TOOL_FAIL.test(t), t);
// replies that may repeat a stranger's text are marked, plain talk is not
assert(none.hasOutside('মেইল পড়ো', null)); assert(none.hasOutside('স্ক্রিন দেখো', 'img')); assert(S.hasOutside('ভিডিওটা বুঝাও', null)); assert(!none.hasOutside('ভিডিও বানাব', null)); assert(!S.hasOutside('কেমন আছো', null));
assert.equal(S.recentTalk([...user('a'), { role: 'assistant', content: 'x' }, ...user('b'), ...user('c'), ...user('d')]), 'b\nc\nd');
// typed য় as one character: chat() turns it into the form the patterns use, and no pattern may use the other form
const typed = 'মনে করি\u09dfে দিও'; assert(!S.ACTION_TALK.test(typed)); assert(S.ACTION_TALK.test(typed.normalize('NFC')));
assert(src.some(l => l.startsWith("  for (const m of msgs) m.content = m.content.normalize('NFC');"))); assert(!/[\u09dc\u09dd\u09df]/.test(src.join('')));
// mail subjects reach the prompt only when the talk is about mail, and every such reply is marked, so a subject cannot travel to a later chat
const row = src.filter(l => l.startsWith('অপঠিত ইমেইল (')); assert.equal(row.length, 1);
const heads = t => new Function('about', 'MAIL_TALK', 'mail', 'local', 'LOADING', 'return `' + row[0] + '`')(re => re.test(t), S.MAIL_TALK, { err: null, unread: [['x@y.z', 'গোপন বিষয়', '2026-12-26']] }, x => x, 'loading');
for (const t of ['কেমন আছো', 'আজ কী কাজ বাকি?', 'একটা গল্প বলো']) assert(!heads(t).includes('গোপন বিষয়'), t);
for (const t of ['সকালের ব্রিফিং দাও।', 'রাতের সারসংক্ষেপ দাও।', 'অপঠিত কী আছে?', 'না-পড়া কিছু আছে?', 'মেইল এসেছে?', 'any unread?']) { assert(heads(t).includes('গোপন বিষয়'), t); assert(none.hasOutside(t, null), t); }
console.log('server tests ok');
