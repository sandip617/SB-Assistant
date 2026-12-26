// The page scripts need a browser, so the wake word and the animation's quality rule are read from the source and tested here.
const assert = require('assert'), fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, 'public', f), 'utf8').split('\n');
const wake = read('index.html').filter(l => /^const (ORION|WAKE_ORION)=/.test(l)); assert.equal(wake.length, 2);
const [W, J] = new Function(wake.join('\n') + '\nreturn [WAKE_ORION, WAKE_J];')(), hit = (r, t) => r.test(t.normalize('NFC'));
for (const t of ['Hey Orion', 'orion, গান চালাও', 'Oreon', 'Oh Ryan', 'হে ওরিয়ন', 'হে ওরিয়ন, গান চালাও', 'অরিয়ন', 'ওরিওন', 'ওরায়ন', 'ওরাইয়ন', 'ওরিয়ান', 'ও রিয়ন', 'Hey SB', 'হে এসবি', 'এস বি']) { assert(hit(W, t), t); assert(hit(J, t), t); }
for (const t of ['ও রান করছে', 'ওরিন ফোন করেছিল', 'অরিন কোথায়', 'সাকিব ও রানা এসেছে', 'তাদের ও রিনার বাসা', 'ও রিয়ান কোথায়', 'ওরা না এলে যাব', 'ওরিয়েন্টেশন কবে', 'অরিয়েন্টেশন', 'অরণ্য', 'আজ আবহাওয়া কেমন']) { assert(!hit(W, t), t); assert(!hit(J, t), t); }
assert.equal('হে ওরিয়ন, গান চালাও'.normalize('NFC').replace(W, ''), 'গান চালাও'); assert(hit(J, 'Hey Jarvis')); assert(!hit(W, 'Hey Jarvis'));

const rule = read('blackhole.js').filter(l => /^ {2}(const cap|const gap|const dt|if \(cap)/.test(l)); assert.equal(rule.length, 4);
// runs the rule for some seconds; ms(scale, t) = time until the next frame
const sim = new Function('ms', 'secs', 'scale', `let t = 1000, last = 1000, frames = 0, fpsAt = 1000, droppedAt = -1e9, sizes = 0; const document = { hasFocus: () => true }, window = {}, size = () => { sizes++; };
const frame = () => {\n${rule.join('\n')}\n}; const end = t + secs * 1000; while (t < end) { t += ms(scale, t); frame(); } return { scale, sizes };`);
assert.equal(sim(() => 1000 / 60, 60, .5).scale, 1, 'sharp again on a fast Mac'); assert.equal(sim(() => 1000 / 120, 60, .5).scale, 1);
assert.equal(sim(() => 50, 60, 1).scale, .5, 'a slow Mac still gets the lighter picture');
let slept = false; assert.equal(sim((s, t) => t > 5000 && !slept ? (slept = true, 20000) : 1000 / 60, 60, 1).sizes, 0, 'a pause does not blur it');
assert(sim(s => s > .8 ? 50 : 1000 / 60, 120, 1).sizes < 25, 'no constant resizing');
console.log('page tests ok');
