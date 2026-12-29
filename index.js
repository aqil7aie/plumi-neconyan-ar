// بلومي العربية لنيكونيان — النسخة العربية من Plumi · Keeper of the World
// التأليف الأصلي: Pluniala — قناتها: https://t.me/pluni_tavo
// تُرجمت وبُنيت من النسخة المصدر 0.13.7 بإذن كتابي من صانعتها، بشروطها:
// مجانية بلا بيع ولا وصول مدفوع ولا تبرع مقابل النسخة، مع ذكر التأليف والقناة،
// والسلوك والواجهة كالأصل، ودعم الترجمة على عقيل.
// الاقتصاد بطريقة الاستدعاء فقط: تحديث يدوي افتراضياً، إرسال الحالة والجديد فقط،
// حد رد قابل للضبط، كلفة ظاهرة، وزر إيقاف. لا وظيفة محذوفة من الأقسام.

const SOURCE_VERSION = '0.13.7';
const AUTHOR = 'Pluniala';
const CHANNEL = 'https://t.me/pluni_tavo';
const SETTINGS_KEY = 'plumi_ar_settings';
const DATA_KEY = 'plumi_ar';
const PROMPT_BLOCKS = 'plumi_ar_blocks';
const PROMPT_WORLD = 'plumi_ar_world_story';

const DEFAULT_SETTINGS = {
    profileId: '',
    maxTokens: 1600,
    recentCount: 12,
    maxCharsPerMessage: 3000,
    injectBlocks: true,
    injectWorldStory: false,
    autoEvery: 0,
    suggestions: true,
};

// كتالوج كتل بلومي الأصلية بمجموعاتها، معرّبة المعنى لا حرفياً.
const CATALOG = [
    // الوقت والحياة
    ['time', 'الوقت والتاريخ', 'الوقت والحياة', 'اليوم والساعة والفصل، وكيف يمر الوقت بالمشهد.', true],
    ['place_now', 'المكان الآن', 'الوقت والحياة', 'أين الشخصية الآن بالضبط ومن حولها.', true],
    ['weather', 'الطقس', 'الوقت والحياة', 'الجو خارجاً وأثره على المشهد.', false],
    ['plans', 'الخطط والمشاوير', 'الوقت والحياة', 'المواعيد والمهام المفتوحة وما تأجل منها.', true],
    ['chronicle_block', 'سجل اليوم', 'الوقت والحياة', 'سطر موجز عما جرى كل يوم من أيام القصة.', false],
    // المحيط
    ['surroundings', 'المحيط', 'المحيط', 'الغرفة حول الشخصية: الأبواب والنوافذ وما يقف أين ومن قريب.', true],
    ['nearby', 'القريبون', 'المحيط', 'من على مقربة ويمكن أن يظهر أو يسمع.', false],
    ['road', 'الطريق', 'المحيط', 'كم يستغرق الوصول للأماكن المعروفة وبأي وسيلة.', false],
    // العلاقات
    ['relations', 'العلاقات', 'العلاقات', 'كيف يشعر الناس تجاه شخصيتك وكيف تشعر تجاههم.', true],
    ['ties', 'الروابط بين الناس', 'العلاقات', 'ما بين الشخصيات بعضها ببعض بعيداً عنك.', false],
    ['who_knows', 'من يعرف ماذا', 'العلاقات', 'من يعرف أي سر أو خبر، ومن لا يعرف بعد.', false],
    // الحياة الداخلية
    ['secrets', 'الأسرار', 'الحياة الداخلية', 'ما يُخفى ومن يخفيه وعمن.', false],
    ['inner', 'المونولوج الداخلي', 'الحياة الداخلية', 'ما يدور بذهن الشخصية ولا تقوله.', false],
    ['flashbacks', 'الذكريات', 'الحياة الداخلية', 'الماضي الذي يعود ويؤثر بالحاضر.', false],
    // خارج المشهد
    ['offscreen', 'خارج المشهد', 'خارج المشهد', 'من مشغول بماذا بعيداً عن عينيك.', true],
    ['parallel', 'المشاهد الموازية', 'خارج المشهد', 'ما يفعله الآخرون بينما أنت غائب.', false],
    ['news', 'أخبار العالم', 'خارج المشهد', 'ما يجري بالعالم الأوسع ويصل أثره إليك.', false],
    ['rumors', 'الشائعات', 'خارج المشهد', 'ما يتناقله الناس، صدقاً كان أو كذباً.', false],
    ['initiative', 'مبادرة العالم', 'خارج المشهد', 'دعوات ورسائل وزيارات تأتيك بلا طلب.', false],
    // الجسد والحالة
    ['body', 'الجسد والحالة', 'الجسد والحالة', 'الجوع والطاقة والمزاج والصحة وما يشبهها.', false],
    ['outfit', 'اللبس', 'الجسد والحالة', 'ما ترتديه الشخصيات وما تغير منه.', false],
    // الدراسة والعمل
    ['study', 'الدراسة', 'الدراسة والعمل', 'الجدول والدرجات والامتحانات.', false],
    ['work', 'العمل', 'الدراسة والعمل', 'المهام والمناوبات والأجر.', false],
    ['money', 'المال', 'الدراسة والعمل', 'العملة والأسعار وما بيد الشخصية.', false],
    // إضافات
    ['phone', 'الهاتف والرسائل', 'إضافات', 'رسائل الهاتف والمحادثات الجانبية.', false],
    ['achievements', 'الإنجازات', 'إضافات', 'ما تحقق وما اقترب تحققه.', false],
    ['viewers', 'المشاهدون', 'إضافات', 'تعليقات جمهور خيالي على ما يجري.', false],
    ['soundtrack', 'الموسيقى', 'إضافات', 'ما يناسب المشهد من موسيقى.', false],
    ['dice', 'رمي النرد', 'إضافات', 'حظ الأفعال الخطرة بنرد عشريني.', false],
    // الأنواع
    ['genre_magic', 'السحر', 'الأنواع', 'قواعد السحر وكلفته وحدوده.', false],
    ['genre_creatures', 'مخلوقات العالم', 'الأنواع', 'طبيعة المخلوقات غير البشرية وقوانينها.', false],
    ['genre_survival', 'البقاء', 'الأنواع', 'الموارد والخطر وما ينقص للنجاة.', false],
];
const CATALOG_BY_ID = Object.fromEntries(CATALOG.map((c) => [c[0], c]));

const WORLD_FIELDS = [
    ['place', 'المكان الحالي'],
    ['time', 'الزمان'],
    ['present', 'الشخصيات الحاضرة'],
    ['relations', 'العلاقات'],
    ['places', 'الأماكن المعروفة'],
    ['threads', 'الخيوط المفتوحة'],
    ['rules', 'قواعد العالم'],
];
const STORY_FIELDS = [
    ['summary', 'ملخص القصة'],
    ['direction', 'الاتجاه الحالي'],
    ['threads', 'الخيوط المعلقة'],
    ['next', 'المشهد القادم المقترح'],
];
const PROFILE_KINDS = [
    ['people', 'الناس', 'شخص'],
    ['places', 'الأماكن', 'مكان'],
    ['things', 'الأشياء', 'شيء'],
];

let active = false;
let sheetOpen = false;
let currentTab = 'blocks';
let currentPage = '';
let aborter = null;
let busy = false;
let sendService = null;
let handlers = [];
let autoCounter = 0;
let dragState = null;

const ctx = () => globalThis.SillyTavern.getContext();
const $ = (sel, root = document) => root.querySelector(sel);
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

function settings() {
    const c = ctx();
    if (!c.extensionSettings[SETTINGS_KEY]) c.extensionSettings[SETTINGS_KEY] = { ...DEFAULT_SETTINGS };
    const s = c.extensionSettings[SETTINGS_KEY];
    for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) if (s[k] === undefined) s[k] = v;
    return s;
}
function saveSettings() { try { ctx().saveSettingsDebounced(); } catch (e) { /* noop */ } }

function emptyData() {
    return {
        version: 2,
        sourceVersion: SOURCE_VERSION,
        blocks: [], // كتل خاصة من صنع المستخدم
        enabledCatalog: CATALOG.filter((c) => c[4]).map((c) => c[0]),
        records: {}, // سجل كل كتلة كتالوج
        world: Object.fromEntries(WORLD_FIELDS.map(([k]) => [k, ''])),
        story: Object.fromEntries(STORY_FIELDS.map(([k]) => [k, ''])),
        people: [], places: [], things: [],
        calendar: [], // {id, when, title, note}
        hooks: [], // {id, text, done}
        chronicle: [], // سطور السجل
        suggestions: { people: [], places: [], things: [] },
        askHistory: [],
        journal: [],
        lastIndex: -1,
        lastUpdateAt: null,
        stats: { calls: 0, inTok: 0, outTok: 0, lastIn: 0, lastOut: 0 },
    };
}
function chatKey() {
    const c = ctx();
    return `${c.groupId || ''}|${c.characterId ?? ''}|${c.chatId || ''}`;
}
function hasChat() {
    const c = ctx();
    return Boolean(c.chatId || (Array.isArray(c.chat) && c.chat.length));
}
function data() {
    const c = ctx();
    if (!c.chatMetadata[DATA_KEY] || typeof c.chatMetadata[DATA_KEY] !== 'object') {
        c.chatMetadata[DATA_KEY] = emptyData();
    }
    const d = c.chatMetadata[DATA_KEY];
    const e = emptyData();
    for (const k of Object.keys(e)) if (d[k] === undefined) d[k] = e[k];
    for (const [k] of WORLD_FIELDS) if (typeof d.world[k] !== 'string') d.world[k] = '';
    for (const [k] of STORY_FIELDS) if (typeof d.story[k] !== 'string') d.story[k] = '';
    for (const k of ['blocks', 'enabledCatalog', 'people', 'places', 'things', 'calendar', 'hooks', 'chronicle', 'askHistory', 'journal']) {
        if (!Array.isArray(d[k])) d[k] = e[k];
    }
    if (!d.records || typeof d.records !== 'object') d.records = {};
    if (!d.suggestions || typeof d.suggestions !== 'object') d.suggestions = e.suggestions;
    d.sourceVersion = SOURCE_VERSION;
    d.version = 2;
    return d;
}
function saveData() {
    const c = ctx();
    try { (c.saveMetadataDebounced || c.saveMetadata)?.call(c); } catch (e) { /* noop */ }
    injectPrompts();
}
function journal(text) {
    try {
        const d = data();
        d.journal.unshift({ at: Date.now(), text: String(text).slice(0, 500) });
        d.journal = d.journal.slice(0, 100);
    } catch (e) { /* noop */ }
}

function profiles() {
    try { return ctx().extensionSettings?.connectionManager?.profiles || []; } catch (e) { return []; }
}
function chosenProfile() {
    const list = profiles();
    const s = settings();
    if (s.profileId) {
        const p = list.find((x) => x.id === s.profileId);
        if (p) return p;
    }
    return list.find((p) => /dolphin/i.test(`${p.name || ''} ${p.model || ''}`)) || null;
}

function cheatSheet(d) {
    const parts = [];
    for (const id of d.enabledCatalog) {
        const c = CATALOG_BY_ID[id];
        const rec = (d.records[id] || '').trim();
        if (c && rec) parts.push(`[${c[1]}]\n${rec}`);
    }
    for (const b of d.blocks) {
        if (b.enabled && b.content.trim()) parts.push(`[${b.title}]\n${b.content.trim()}`);
    }
    return parts.join('\n\n');
}
function injectPrompts() {
    try {
        const c = ctx();
        const s = settings();
        if (!hasChat()) {
            c.setExtensionPrompt(PROMPT_BLOCKS, '', 0, 0, false, 0);
            c.setExtensionPrompt(PROMPT_WORLD, '', 0, 0, false, 0);
            return;
        }
        const d = data();
        const blocksText = s.injectBlocks ? cheatSheet(d) : '';
        c.setExtensionPrompt(PROMPT_BLOCKS,
            blocksText ? `ورقة بلومي للراوي — حالة العالم الآن، التزم بها ولا تناقضها:\n${blocksText}` : '', 0, 0, false, 0);
        let worldText = '';
        if (s.injectWorldStory) {
            const w = WORLD_FIELDS.filter(([k]) => d.world[k].trim()).map(([k, label]) => `${label}: ${d.world[k].trim()}`);
            const st = STORY_FIELDS.filter(([k]) => d.story[k].trim()).map(([k, label]) => `${label}: ${d.story[k].trim()}`);
            const hooks = d.hooks.filter((h) => !h.done).map((h) => `خيط مفتوح: ${h.text}`);
            if (w.length || st.length || hooks.length) worldText = `حالة العالم والقصة:\n${[...w, ...st, ...hooks].join('\n')}`;
        }
        c.setExtensionPrompt(PROMPT_WORLD, worldText, 0, 0, false, 0);
    } catch (e) { /* الحقن اختياري */ }
}

// ---------- الرسائل والاقتصاد ----------
function formatMessages(list) {
    const cap = Number(settings().maxCharsPerMessage) || 0;
    return list.map((m) => {
        let text = String(m?.mes ?? '').trim();
        if (cap > 0 && text.length > cap) text = text.slice(0, cap) + '…';
        return `${m?.name || (m?.is_user ? 'المستخدم' : 'الشخصية')}: ${text}`;
    }).filter((line) => line.split(': ').slice(1).join(': ').trim()).join('\n\n');
}
function newMessages() {
    const c = ctx();
    const chat = Array.isArray(c.chat) ? c.chat : [];
    const d = data();
    const from = Math.max(0, (d.lastIndex ?? -1) + 1);
    return { list: chat.slice(from), from, total: chat.length };
}
function recentMessages() {
    const c = ctx();
    const chat = Array.isArray(c.chat) ? c.chat : [];
    const n = Math.max(1, Number(settings().recentCount) || 12);
    return chat.slice(-n);
}
async function estimateTokens(text) {
    try {
        const c = ctx();
        if (c.getTokenCountAsync) return await c.getTokenCountAsync(text);
    } catch (e) { /* تقدير محلي */ }
    return Math.ceil(String(text).length / 2.5);
}
async function getSendService() {
    if (globalThis.PlumiArTestSend) return globalThis.PlumiArTestSend;
    if (sendService) return sendService;
    const mod = await import('../../shared.js');
    sendService = mod.ConnectionManagerRequestService;
    return sendService;
}
function setStatus(text) {
    const el = $('#plumi-status');
    if (el) el.textContent = text;
}
function setBusy(on) {
    busy = on;
    const stop = $('#plumi-stop');
    if (stop) stop.style.display = on ? '' : 'none';
    document.querySelectorAll('.plumi-ai-btn').forEach((b) => { b.disabled = on; });
}

async function callModel(systemPrompt, userPrompt) {
    const profile = chosenProfile();
    if (!profile) throw new Error('اختر ملف اتصال دولفين من قسم الإعدادات أولاً.');
    const s = settings();
    const maxTokens = Math.max(128, Number(s.maxTokens) || 1600);
    const inEst = await estimateTokens(systemPrompt + '\n' + userPrompt);
    setStatus(`بلومي تقرأ على «${profile.name}»… تقدير الإدخال ~${inEst} توكن، حد الرد ${maxTokens}.`);
    const service = await getSendService();
    aborter = new AbortController();
    setBusy(true);
    try {
        const messages = [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
        ];
        let result;
        if (typeof service === 'function') {
            result = await service(profile.id, messages, maxTokens, aborter.signal);
        } else {
            result = await service.sendRequest(profile.id, messages, maxTokens, {
                stream: false, extractData: true, includePreset: false, includeInstruct: false,
                signal: aborter.signal,
            });
        }
        const text = typeof result === 'string' ? result : (result?.content || '');
        if (!text.trim()) throw new Error('رجع رد فارغ من المزود.');
        const outEst = await estimateTokens(text);
        const d = data();
        d.stats.calls += 1;
        d.stats.inTok += inEst; d.stats.outTok += outEst;
        d.stats.lastIn = inEst; d.stats.lastOut = outEst;
        journal(`استدعاء على ${profile.name}: إدخال ~${inEst}، رد ~${outEst} توكن.`);
        setStatus(`تم. كلفة هذا الاستدعاء تقريباً: إدخال ~${inEst}، رد ~${outEst} توكن.`);
        return text;
    } finally {
        setBusy(false);
        aborter = null;
    }
}

function parseJson(text) {
    const cleaned = String(text).replace(/```(?:json)?/gi, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('الرد ما بيه JSON صالح. جرّب التحديث مرة ثانية.');
    return JSON.parse(cleaned.slice(start, end + 1));
}

const SYSTEM_PROMPT = `أنت بلومي، حارسة عالم قصة تفاعلية. تكتبين بالعربية الفصيحة السهلة فقط.
مهمتك قراءة المشهد وتسجيل ما تغير: الوقت والخطط والعلاقات والأسرار وما يجري خارج المشهد، حتى يبقى العالم حياً ومتسقاً ويتفرغ الراوي للقصة.
لا تخترعي أحداثاً ما صارت، ولا تكتبي حواراً أو مشهداً جديداً، ولا تكتبي أفعال شخصية المستخدم.
احفظي الصحيح من القديم وحدّثيه، واحذفي ما بطل صحيحاً، ولا تكرري المعلومة نفسها بمكانين.
كل سجل موجز بالحقائق الثابتة والمهمة فقط.
أجيبي بـ JSON صالح فقط، بلا أي شرح قبله أو بعده.`;

function currentStateText(d, sections) {
    const parts = [];
    if (sections.includes('blocks')) {
        const lines = d.enabledCatalog.map((id) => {
            const c = CATALOG_BY_ID[id];
            return c ? `- ${id} (${c[1]} — ${c[3]}): ${d.records[id] || '(فارغ)'}` : '';
        }).filter(Boolean);
        const custom = d.blocks.filter((b) => b.enabled)
            .map((b) => `- خاصة [${b.title}]: ${b.content || '(فارغة)'}`);
        parts.push('الكتل المفعّلة وسجلاتها الحالية:\n' + ([...lines, ...custom].join('\n') || '(لا كتل مفعّلة)'));
    }
    if (sections.includes('world')) {
        parts.push('حالة العالم الحالية:\n' + WORLD_FIELDS.map(([k, label]) => `${label}: ${d.world[k] || '(فارغ)'}`).join('\n'));
        for (const [kind, label] of PROFILE_KINDS) {
            parts.push(`${label} المعروفون: ` + (d[kind].length
                ? d[kind].map((p) => `${p.name}${p.note ? ' (' + p.note + ')' : ''}`).join('، ')
                : '(لا أحد بعد)'));
        }
    }
    if (sections.includes('story')) {
        parts.push('حالة القصة الحالية:\n' + STORY_FIELDS.map(([k, label]) => `${label}: ${d.story[k] || '(فارغ)'}`).join('\n'));
        parts.push('الخيوط المفتوحة: ' + (d.hooks.filter((h) => !h.done).map((h) => h.text).join('؛ ') || '(لا خيوط)'));
    }
    return parts.join('\n\n');
}

function schemaText(d, sections) {
    const shape = {};
    if (sections.includes('blocks')) {
        shape.records = Object.fromEntries(d.enabledCatalog.map((id) => [id, 'السجل المحدث موجزاً']));
        shape.custom = [{ title: 'عنوان الكتلة الخاصة', content: 'محتواها المحدث' }];
    }
    if (sections.includes('world')) {
        shape.world = Object.fromEntries(WORLD_FIELDS.map(([k]) => [k, 'نص']));
        if (settings().suggestions) {
            shape.suggestions = {
                people: [{ name: 'وجه جديد ظهر', note: 'من هو باختصار' }],
                places: [{ name: 'مكان جديد ظهر', note: 'ما هو باختصار' }],
                things: [{ name: 'شيء جديد مهم', note: 'ما هو باختصار' }],
            };
        }
    }
    if (sections.includes('story')) {
        shape.story = Object.fromEntries(STORY_FIELDS.map(([k]) => [k, 'نص']));
        shape.hooks = ['خيط قصصي مفتوح يستحق الرجوع إليه'];
        shape.chronicle = ['سطر سجل واحد عما جرى'];
    }
    return `صيغة الإخراج JSON بالضبط، وكل مفتاح كتلة كما هو بالإنجليزية:\n${JSON.stringify(shape, null, 1)}`;
}

async function runUpdate(sections) {
    if (busy) return;
    if (!hasChat()) { setStatus('افتح محادثة أولاً.'); return; }
    const startKey = chatKey();
    const { list, total } = newMessages();
    if (!list.length) {
        setStatus('ماكو رسائل جديدة منذ آخر تحديث، فما انصرف أي استدعاء.');
        return;
    }
    const d = data();
    const userPrompt = `${currentStateText(d, sections)}\n\nالرسائل الجديدة فقط (${list.length} رسالة):\n${formatMessages(list)}\n\nحدّثي الأقسام المطلوبة من الرسائل الجديدة، وأبقي الصحيح من القديم. الكتلة التي لا جديد فيها أعيدي سجلها كما هو.\n${schemaText(d, sections)}`;
    try {
        const text = await callModel(SYSTEM_PROMPT, userPrompt);
        if (chatKey() !== startKey) { setStatus('بدّلت المحادثة أثناء الاستدعاء، فما انحفظت النتيجة بمحادثة غلط.'); return; }
        const parsed = parseJson(text);
        const dd = data();
        const missed = [];
        if (sections.includes('blocks')) {
            if (parsed.records && typeof parsed.records === 'object') {
                for (const id of dd.enabledCatalog) {
                    if (typeof parsed.records[id] === 'string' && parsed.records[id].trim()) {
                        dd.records[id] = parsed.records[id].trim();
                    } else missed.push(CATALOG_BY_ID[id]?.[1] || id);
                }
            }
            if (Array.isArray(parsed.custom)) {
                for (const item of parsed.custom) {
                    const b = dd.blocks.find((x) => x.title === String(item?.title || '').trim());
                    if (b && String(item.content || '').trim()) b.content = String(item.content).trim();
                }
            }
        }
        if (sections.includes('world') && parsed.world) {
            for (const [k] of WORLD_FIELDS) if (typeof parsed.world[k] === 'string') dd.world[k] = parsed.world[k].trim();
        }
        if (sections.includes('world') && parsed.suggestions) {
            for (const [kind] of PROFILE_KINDS) {
                const arr = Array.isArray(parsed.suggestions[kind]) ? parsed.suggestions[kind] : [];
                const known = new Set([...dd[kind].map((p) => p.name), ...dd.suggestions[kind].map((p) => p.name)]);
                for (const item of arr) {
                    const name = String(item?.name || '').trim();
                    if (name && !/[^\p{L}\p{M}\p{N}\s'’-]/u.test(name) && !known.has(name)) {
                        dd.suggestions[kind].push({ name, note: String(item.note || '').trim() });
                    }
                }
            }
        }
        if (sections.includes('story')) {
            if (parsed.story) {
                for (const [k] of STORY_FIELDS) if (typeof parsed.story[k] === 'string') dd.story[k] = parsed.story[k].trim();
            }
            if (Array.isArray(parsed.hooks)) {
                const known = new Set(dd.hooks.map((h) => h.text));
                for (const h of parsed.hooks) {
                    const t = String(h || '').trim();
                    if (t && !known.has(t)) dd.hooks.push({ id: uid(), text: t, done: false });
                }
            }
            if (Array.isArray(parsed.chronicle)) {
                for (const line of parsed.chronicle) {
                    const t = String(line || '').trim();
                    if (t) dd.chronicle.push({ id: uid(), text: t, at: Date.now() });
                }
            }
        }
        dd.lastIndex = total - 1;
        dd.lastUpdateAt = Date.now();
        journal(`تحديث ${sections.join('+')}: قُرئت ${list.length} رسالة جديدة.${missed.length ? ' كتل بلا سجل جديد: ' + missed.join('، ') : ''}`);
        saveData();
        render();
        setStatus(`انحفظ التحديث، قُرئت ${list.length} رسالة جديدة فقط.${missed.length ? ' كتل بقي سجلها القديم: ' + missed.join('، ') + '.' : ''} الكلفة تقريباً: إدخال ~${dd.stats.lastIn}، رد ~${dd.stats.lastOut} توكن.`);
    } catch (e) {
        journal(`فشل تحديث: ${e?.message || e}`);
        if (/abort/i.test(String(e?.name || e?.message || ''))) setStatus('أوقفت الاستدعاء.');
        else setStatus(`فشل التحديث: ${e?.message || e}`);
    }
}

async function runAsk(question) {
    if (busy || !question.trim()) return;
    if (!hasChat()) { setStatus('افتح محادثة أولاً.'); return; }
    const startKey = chatKey();
    const d = data();
    const userPrompt = `${currentStateText(d, ['blocks', 'world', 'story'])}\n\nآخر الرسائل:\n${formatMessages(recentMessages())}\n\nالسؤال: ${question.trim()}\n\nأجيبي بالعربية من السجلات والمشهد فقط، وإن المعلومة غير موجودة قولي ذلك صراحة. لا تكتبي مشهداً ولا حواراً جديداً.`;
    try {
        const answer = await callModel(
            'أنت بلومي، حارسة عالم قصة تفاعلية. تجيبين بالعربية فقط، من المعطيات المعروضة عليك، بلا اختراع.',
            userPrompt,
        );
        if (chatKey() !== startKey) { setStatus('بدّلت المحادثة أثناء الاستدعاء، فما انحفظ الجواب بمحادثة غلط.'); return; }
        data().askHistory.push({ q: question.trim(), a: answer.trim(), at: Date.now() });
        saveData();
        render();
    } catch (e) {
        setStatus(`فشل السؤال: ${e?.message || e}`);
    }
}

function searchRecords(query) {
    const q = query.trim();
    if (!q) return [];
    const d = data();
    const hits = [];
    for (const id of d.enabledCatalog) {
        const rec = d.records[id] || '';
        if (rec.includes(q)) hits.push({ where: `الكتل — ${CATALOG_BY_ID[id][1]}`, text: rec });
    }
    for (const b of d.blocks) if (b.content.includes(q) || b.title.includes(q)) hits.push({ where: `كتلة خاصة — ${b.title}`, text: b.content });
    for (const [kind, label] of PROFILE_KINDS) {
        for (const p of d[kind]) if (p.name.includes(q) || (p.note || '').includes(q)) hits.push({ where: `${label} — ${p.name}`, text: p.note || '' });
    }
    for (const line of d.chronicle) if (line.text.includes(q)) hits.push({ where: 'السجل', text: line.text });
    for (const h of d.hooks) if (h.text.includes(q)) hits.push({ where: 'الخيوط', text: h.text });
    return hits;
}

// ---------- الواجهة ----------
const TABS = [
    ['blocks', 'الكتل', 'Blocks'],
    ['world', 'العالم', 'World'],
    ['story', 'القصة', 'Story'],
    ['ask', 'اسأل', 'Ask'],
    ['settings', 'الإعدادات', 'Settings'],
];
const PAGES = {
    blocks: [['catalog', 'كتل بلومي'], ['mine', 'كتلتي الخاصة'], ['sets', 'المجموعات']],
    world: [['now', 'الآن'], ['people', 'الناس'], ['places', 'الأماكن'], ['things', 'الأشياء'], ['calendar', 'التقويم'], ['rules', 'قواعد العالم']],
    story: [['story', 'القصة'], ['hooks', 'الخيوط'], ['chronicle', 'السجل']],
    ask: [['ask', 'اسأل بلومي'], ['search', 'ابحث بالسجلات'], ['help', 'الدليل']],
    settings: [['main', 'الإعدادات'], ['journal', 'المجلة'], ['about', 'حول بلومي']],
};
function page() {
    const list = PAGES[currentTab] || [];
    if (!list.some(([id]) => id === currentPage)) currentPage = list[0]?.[0] || '';
    return currentPage;
}

function fieldRows(fields, obj, group) {
    return fields.map(([k, label]) => `
        <label class="plumi-field"><span>${label}</span>
        <textarea data-group="${group}" data-key="${k}" rows="3">${esc(obj[k])}</textarea></label>`).join('');
}
function updateBtn(sections, label, count) {
    return `<button class="plumi-btn plumi-ai-btn" data-update="${sections.join(',')}">${label} (${count} جديدة)</button>`;
}

function renderBlocks(d, count) {
    const p = page();
    if (p === 'mine') {
        return `
            <div class="plumi-row">${updateBtn(['blocks'], 'تحديث الكتل', count)}
            <button class="plumi-btn" id="plumi-add-block">إضافة كتلة خاصة</button></div>
            ${d.blocks.length ? d.blocks.map((b) => `
            <article class="plumi-card" data-id="${b.id}">
                <div class="plumi-row plumi-card-head">
                    <input class="plumi-title" data-act="title" value="${esc(b.title)}" aria-label="عنوان الكتلة">
                    <label class="plumi-check"><input type="checkbox" data-act="enabled" ${b.enabled ? 'checked' : ''}> للراوي</label>
                    <button class="plumi-btn plumi-small" data-act="copy">نسخ</button>
                    <button class="plumi-btn plumi-small plumi-danger" data-act="delete">حذف</button>
                </div>
                <textarea data-act="content" rows="4">${esc(b.content)}</textarea>
            </article>`).join('') : '<p class="plumi-note">لا كتل خاصة بعد. اكتب كتلتك بنفسك، وبلومي تحدّثها مع الباقي.</p>'}`;
    }
    if (p === 'sets') {
        const sets = [
            ['خفيفة', 'الوقت والمكان والخطط والعلاقات وخارج المشهد', CATALOG.filter((c) => c[4]).map((c) => c[0])],
            ['قياسية', 'الخفيفة مع المحيط والأسرار والشائعات والجسد', ['time', 'place_now', 'weather', 'plans', 'surroundings', 'relations', 'secrets', 'offscreen', 'rumors', 'body']],
            ['كل شيء', 'كل كتل بلومي مفعّلة، وأغلاها كلفة', CATALOG.map((c) => c[0])],
        ];
        return `<p class="plumi-note">المفعّل الآن ${d.enabledCatalog.length} كتلة من ${CATALOG.length}. كلما زادت الكتل زادت كلفة التحديث.</p>
            ${sets.map(([name, desc, ids], i) => `
            <article class="plumi-card"><p class="plumi-q">${name}</p><p class="plumi-note">${desc} — ${ids.length} كتلة.</p>
            <button class="plumi-btn" data-set="${i}">تطبيق ${name}</button></article>`).join('')}`;
    }
    const groups = [...new Set(CATALOG.map((c) => c[2]))];
    return `
        <div class="plumi-row">${updateBtn(['blocks'], 'تحديث الكتل', count)}</div>
        <p class="plumi-note">فعّل ما تريد بلومي تتبعه. سجل كل كتلة مفعّلة يروح للراوي ورقة مختصرة قبل رده.</p>
        ${groups.map((g) => `<h3 class="plumi-group">${g}</h3>` + CATALOG.filter((c) => c[2] === g).map(([id, title, , desc]) => {
            const on = d.enabledCatalog.includes(id);
            return `<article class="plumi-card">
                <div class="plumi-row plumi-card-head">
                    <p class="plumi-q plumi-grow">${title}</p>
                    <label class="plumi-check"><input type="checkbox" data-catalog="${id}" ${on ? 'checked' : ''}> مفعّلة</label>
                </div>
                <p class="plumi-note">${desc}</p>
                ${on ? `<textarea data-record="${id}" rows="3" placeholder="سجل الكتلة، تكتبه بلومي عند التحديث وتقدر تعدّله بنفسك">${esc(d.records[id] || '')}</textarea>` : ''}
            </article>`;
        }).join('')).join('')}`;
}

function renderProfiles(d, kind, label, singular) {
    const sugg = d.suggestions[kind] || [];
    return `
        ${sugg.length ? `<article class="plumi-card"><p class="plumi-q">بلومي لاحظت وجوهاً جديدة</p>
            ${sugg.map((s, i) => `<div class="plumi-row"><span class="plumi-grow">${esc(s.name)}${s.note ? ' — ' + esc(s.note) : ''}</span>
            <button class="plumi-btn plumi-small" data-sugg-add="${kind}:${i}">إضافة</button>
            <button class="plumi-btn plumi-small plumi-danger" data-sugg-drop="${kind}:${i}">تجاهل</button></div>`).join('')}
        </article>` : ''}
        <div class="plumi-row"><button class="plumi-btn" data-profile-add="${kind}">إضافة ${singular}</button></div>
        ${d[kind].length ? d[kind].map((p) => `
        <article class="plumi-card" data-profile="${kind}:${p.id}">
            <div class="plumi-row plumi-card-head">
                <input class="plumi-title" data-pact="name" value="${esc(p.name)}" aria-label="الاسم">
                <button class="plumi-btn plumi-small plumi-danger" data-pact="delete">حذف</button>
            </div>
            <textarea data-pact="note" rows="3" placeholder="من هو، شكله، طبعه، حقائقه الثابتة وعلاقاته">${esc(p.note || '')}</textarea>
        </article>`).join('') : `<p class="plumi-note">لا ${label} بعد. أضف بنفسك، أو حدّث العالم وبلومي تقترح الجدد.</p>`}`;
}

function renderWorld(d, count) {
    const p = page();
    if (p === 'people') return renderProfiles(d, 'people', 'الناس', 'شخص');
    if (p === 'places') return renderProfiles(d, 'places', 'الأماكن', 'مكان');
    if (p === 'things') return renderProfiles(d, 'things', 'الأشياء', 'شيء');
    if (p === 'calendar') {
        return `
            <div class="plumi-row"><button class="plumi-btn" id="plumi-add-event">إضافة حدث أو عيد أو عيد ميلاد</button></div>
            ${d.calendar.length ? d.calendar.map((ev) => `
            <article class="plumi-card" data-event="${ev.id}">
                <div class="plumi-row plumi-card-head">
                    <input class="plumi-title" data-eact="when" value="${esc(ev.when)}" placeholder="متى" aria-label="متى">
                    <button class="plumi-btn plumi-small plumi-danger" data-eact="delete">حذف</button>
                </div>
                <input class="plumi-title" data-eact="title" value="${esc(ev.title)}" placeholder="الحدث" aria-label="الحدث">
                <textarea data-eact="note" rows="2" placeholder="تفاصيل">${esc(ev.note || '')}</textarea>
            </article>`).join('') : '<p class="plumi-note">لا أحداث بعد. الأعياد وأعياد الميلاد والمواعيد المؤرخة تسكن هنا.</p>'}`;
    }
    if (p === 'rules') {
        return `<label class="plumi-field"><span>قواعد العالم</span>
            <textarea data-group="world" data-key="rules" rows="8" placeholder="كيف يعمل هذا العالم: المال والعملة، أوقات العمل والنوم، أشكال المخاطبة، قوانين السحر إن وجدت">${esc(d.world.rules)}</textarea></label>`;
    }
    return `
        <div class="plumi-row">${updateBtn(['world'], 'تحديث العالم', count)}</div>
        ${fieldRows(WORLD_FIELDS.filter(([k]) => k !== 'rules'), d.world, 'world')}`;
}

function renderStory(d, count) {
    const p = page();
    if (p === 'hooks') {
        return `
            <div class="plumi-row"><button class="plumi-btn" id="plumi-add-hook">إضافة خيط</button></div>
            ${d.hooks.length ? d.hooks.map((h) => `
            <article class="plumi-card"><div class="plumi-row">
                <label class="plumi-check plumi-grow"><input type="checkbox" data-hook-done="${h.id}" ${h.done ? 'checked' : ''}> ${esc(h.text)}</label>
                <button class="plumi-btn plumi-small plumi-danger" data-hook-del="${h.id}">حذف</button>
            </div></article>`).join('') : '<p class="plumi-note">لا خيوط بعد. الخيط المفتوح قصة لم تكتمل، وبلومي ترجعه للمشهد بوقته.</p>'}`;
    }
    if (p === 'chronicle') {
        return `
            <div class="plumi-row"><button class="plumi-btn" id="plumi-add-chronicle">إضافة سطر</button>
            <button class="plumi-btn" id="plumi-copy-chronicle">نسخ السجل كله</button></div>
            ${d.chronicle.length ? [...d.chronicle].reverse().map((line) => `
            <article class="plumi-card"><p class="plumi-a">${esc(line.text)}</p>
            <button class="plumi-btn plumi-small plumi-danger" data-chronicle-del="${line.id}">حذف</button></article>`).join('')
            : '<p class="plumi-note">لا سجل بعد. كل تحديث قصة يضيف سطراً عما جرى.</p>'}`;
    }
    return `
        <div class="plumi-row">${updateBtn(['story'], 'تحديث القصة', count)}</div>
        ${fieldRows(STORY_FIELDS, d.story, 'story')}`;
}

function renderAsk(d) {
    const p = page();
    if (p === 'search') {
        return `
            <label class="plumi-field"><span>ابحث بالكتل والناس والأماكن والسجل والخيوط</span>
            <input type="search" id="plumi-search" placeholder="اسم أو كلمة"></label>
            <div id="plumi-search-results"></div>`;
    }
    if (p === 'help') {
        return `
            <article class="plumi-card"><p class="plumi-q">من أين أبدأ؟</p>
            <p class="plumi-a">فعّل كتل المجموعة الخفيفة من «الكتل — المجموعات»، اختر ملف دولفين من الإعدادات، العب كم رسالة، ثم اضغط «تحديث الكل» من الإعدادات أو تحديث أي قسم. بلومي تقرأ الجديد فقط وتكتب سجلاتها، وورقتها تروح للراوي قبل رده.</p></article>
            <article class="plumi-card"><p class="plumi-q">ليش التحديث يدوي؟</p>
            <p class="plumi-a">حتى لا تصرف بعد كل رد. التحديث اليدوي يقرأ الرسائل الجديدة دفعة واحدة باستدعاء واحد على نموذج خلفي رخيص. والتحديث التلقائي كل كم رسالة موجود بالإعدادات إن أردته.</p></article>
            <article class="plumi-card"><p class="plumi-q">شنو معنى أخطاء النموذج؟</p>
            <p class="plumi-a">رد فارغ أو JSON ناقص يعني النموذج الخلفي تعثر؛ جرّب مرة ثانية أو ارفع حد الرد. فشل الاتصال يعني ملف الاتصال نفسه ما رد، فتأكد أنه شغال بنيكونيان.</p></article>
            <article class="plumi-card"><p class="plumi-q">أين تروح بياناتي؟</p>
            <p class="plumi-a">ببيانات المحادثة نفسها داخل نيكونيان، لكل محادثة وحدها. المفتاح يبقى بملف الاتصال ولا تراه بلومي.</p></article>`;
    }
    return `
        <label class="plumi-field"><span>سؤالك عن المشهد أو السجلات</span>
        <textarea id="plumi-question" rows="3" placeholder="مثال: شنو وعدت الشخصية آخر مرة؟"></textarea></label>
        <div class="plumi-row">
            <button class="plumi-btn plumi-ai-btn" id="plumi-ask-btn">اسأل بلومي</button>
            <button class="plumi-btn" id="plumi-ask-clear">مسح السجل</button>
        </div>
        ${[...d.askHistory].reverse().map((h, i) => `
        <article class="plumi-card">
            <p class="plumi-q">${esc(h.q)}</p>
            <p class="plumi-a">${esc(h.a)}</p>
            <button class="plumi-btn plumi-small" data-ask-block="${d.askHistory.length - 1 - i}">حفظ الجواب كتلة خاصة</button>
        </article>`).join('')}`;
}

function renderSettings(d, count) {
    const p = page();
    if (p === 'journal') {
        return `
            <div class="plumi-row"><button class="plumi-btn" id="plumi-journal-clear">مسح المجلة</button></div>
            ${d.journal.length ? d.journal.map((j) => `
            <article class="plumi-card"><p class="plumi-note">${esc(new Date(j.at).toLocaleString('ar'))}</p>
            <p class="plumi-a">${esc(j.text)}</p></article>`).join('')
            : '<p class="plumi-note">المجلة فارغة. الاستدعاءات والأخطاء والتحديثات تنكتب هنا.</p>'}`;
    }
    if (p === 'about') {
        return `
            <article class="plumi-card">
                <p class="plumi-q">بلومي — حارسة العالم</p>
                <p class="plumi-a">التأليف الأصلي: ${AUTHOR}</p>
                <p class="plumi-a">قناتها: <a href="${CHANNEL}" target="_blank" rel="noopener">${CHANNEL}</a></p>
                <p class="plumi-a">النسخة العربية تُرجمت وبُنيت من النسخة المصدر ${SOURCE_VERSION} بإذن كتابي من صانعتها. إن رأيت نسخة أحدث عندها فهذه ليست الأخيرة بعد.</p>
                <p class="plumi-a">شروطها: مجانية بلا بيع ولا وصول مدفوع ولا تبرع مقابل النسخة، والسلوك والواجهة كالأصل، واسم بلومي وصورتها لا يُستعملان لمشاريع أخرى، ودعم الترجمة على عقيل لا عليها.</p>
            </article>`;
    }
    const s = settings();
    const listProfiles = profiles();
    const chosen = chosenProfile();
    return `
        <label class="plumi-field"><span>ملف الاتصال الخلفي (دولفين)</span>
        <select id="plumi-profile">
            <option value="">تلقائي: أول ملف دولفين</option>
            ${listProfiles.map((pr) => `<option value="${esc(pr.id)}" ${s.profileId === pr.id ? 'selected' : ''}>${esc(pr.name)}${pr.model ? ' — ' + esc(pr.model) : ''}</option>`).join('')}
        </select></label>
        <p class="plumi-note">المستعمل الآن: ${chosen ? esc(chosen.name) : 'لا ملف دولفين ولا ملف مختار — اختر واحداً من فوق.'}</p>
        <label class="plumi-field"><span>حد رد التحديث (توكن)</span>
        <input type="number" id="plumi-maxtokens" min="128" step="64" value="${esc(s.maxTokens)}"></label>
        <label class="plumi-field"><span>رسائل أخيرة تُرسل مع «اسأل»</span>
        <input type="number" id="plumi-recent" min="1" max="100" value="${esc(s.recentCount)}"></label>
        <label class="plumi-field"><span>حد حروف الرسالة الواحدة عند الإرسال (0 = بلا حد)</span>
        <input type="number" id="plumi-maxchars" min="0" step="500" value="${esc(s.maxCharsPerMessage)}"></label>
        <label class="plumi-check"><input type="checkbox" id="plumi-inject-blocks" ${s.injectBlocks ? 'checked' : ''}> ورقة بلومي تروح للراوي قبل رده</label>
        <label class="plumi-check"><input type="checkbox" id="plumi-inject-world" ${s.injectWorldStory ? 'checked' : ''}> حقن حالة العالم والقصة والخيوط بالبرومبت</label>
        <label class="plumi-check"><input type="checkbox" id="plumi-suggestions" ${s.suggestions ? 'checked' : ''}> بلومي تقترح الناس والأماكن والأشياء الجدد</label>
        <label class="plumi-field"><span>تحديث تلقائي كل كم رسالة (0 = يدوي فقط)</span>
        <input type="number" id="plumi-auto" min="0" max="200" value="${esc(s.autoEvery)}"></label>
        <div class="plumi-row">${updateBtn(['blocks', 'world', 'story'], 'تحديث الكل باستدعاء واحد', count)}</div>
        <p class="plumi-note">الكلفة المتراكمة لهذه المحادثة: ${d.stats.calls} استدعاء، إدخال ~${d.stats.inTok}، رد ~${d.stats.outTok} توكن.
        آخر استدعاء: إدخال ~${d.stats.lastIn}، رد ~${d.stats.lastOut}.
        ${d.lastUpdateAt ? 'آخر تحديث: ' + new Date(d.lastUpdateAt).toLocaleString('ar') : 'ما صار تحديث بعد.'}</p>
        <div class="plumi-row">
            <button class="plumi-btn" id="plumi-export">تصدير بيانات المحادثة</button>
            <button class="plumi-btn" id="plumi-import">استيراد</button>
            <input type="file" id="plumi-import-file" accept="application/json" hidden>
            <button class="plumi-btn plumi-danger" id="plumi-reset">تصفير بيانات هذه المحادثة</button>
        </div>
        <p class="plumi-note">بلومي من تأليف ${AUTHOR} — <a href="${CHANNEL}" target="_blank" rel="noopener">${CHANNEL}</a> — النسخة العربية من المصدر ${SOURCE_VERSION}.</p>`;
}

function renderBody() {
    const body = $('#plumi-body');
    if (!body) return;
    const pagesEl = $('#plumi-pages');
    if (pagesEl) {
        pagesEl.innerHTML = (PAGES[currentTab] || []).map(([id, label]) =>
            `<button type="button" class="plumi-page${page() === id ? ' plumi-page-on' : ''}" data-page="${id}">${label}</button>`).join('');
        pagesEl.querySelectorAll('[data-page]').forEach((b) => {
            b.addEventListener('click', () => { currentPage = b.dataset.page; render(); });
        });
    }
    if (!hasChat()) {
        body.innerHTML = '<p class="plumi-note">افتح محادثة رول أولاً، فبيانات بلومي تنحفظ لكل محادثة وحدها.</p>';
        return;
    }
    const d = data();
    const { list } = newMessages();
    if (currentTab === 'blocks') body.innerHTML = renderBlocks(d, list.length);
    else if (currentTab === 'world') body.innerHTML = renderWorld(d, list.length);
    else if (currentTab === 'story') body.innerHTML = renderStory(d, list.length);
    else if (currentTab === 'ask') body.innerHTML = renderAsk(d);
    else body.innerHTML = renderSettings(d, list.length);
    bindBody();
}

function render() {
    document.querySelectorAll('.plumi-tab').forEach((t) => {
        t.classList.toggle('plumi-tab-on', t.dataset.tab === currentTab);
    });
    renderBody();
}

function bindBody() {
    const d = () => data();
    document.querySelectorAll('[data-update]').forEach((b) => {
        b.addEventListener('click', () => runUpdate(b.dataset.update.split(',')));
    });
    document.querySelectorAll('[data-catalog]').forEach((cb) => {
        cb.addEventListener('change', () => {
            const dd = d();
            if (cb.checked && !dd.enabledCatalog.includes(cb.dataset.catalog)) dd.enabledCatalog.push(cb.dataset.catalog);
            if (!cb.checked) dd.enabledCatalog = dd.enabledCatalog.filter((x) => x !== cb.dataset.catalog);
            saveData(); render();
        });
    });
    document.querySelectorAll('[data-record]').forEach((ta) => {
        ta.addEventListener('input', () => { d().records[ta.dataset.record] = ta.value; saveData(); });
    });
    document.querySelectorAll('[data-set]').forEach((b) => {
        b.addEventListener('click', () => {
            const sets = [
                CATALOG.filter((c) => c[4]).map((c) => c[0]),
                ['time', 'place_now', 'weather', 'plans', 'surroundings', 'relations', 'secrets', 'offscreen', 'rumors', 'body'],
                CATALOG.map((c) => c[0]),
            ];
            d().enabledCatalog = [...sets[Number(b.dataset.set)]];
            saveData(); render(); setStatus(`انطبقت المجموعة، المفعّل الآن ${d().enabledCatalog.length} كتلة.`);
        });
    });
    $('#plumi-add-block')?.addEventListener('click', () => {
        d().blocks.unshift({ id: uid(), title: 'كتلة جديدة', content: '', enabled: true, updatedAt: Date.now() });
        saveData(); render();
    });
    document.querySelectorAll('.plumi-card[data-id]').forEach((card) => {
        const block = () => d().blocks.find((b) => b.id === card.dataset.id);
        card.querySelector('[data-act="title"]')?.addEventListener('input', (e) => { const b = block(); if (b) { b.title = e.target.value; saveData(); } });
        card.querySelector('[data-act="content"]')?.addEventListener('input', (e) => { const b = block(); if (b) { b.content = e.target.value; saveData(); } });
        card.querySelector('[data-act="enabled"]')?.addEventListener('change', (e) => { const b = block(); if (b) { b.enabled = e.target.checked; saveData(); } });
        card.querySelector('[data-act="delete"]')?.addEventListener('click', () => {
            const dd = d(); dd.blocks = dd.blocks.filter((b) => b.id !== card.dataset.id);
            saveData(); render();
        });
        card.querySelector('[data-act="copy"]')?.addEventListener('click', async () => {
            const b = block();
            try { await navigator.clipboard.writeText(`[${b.title}]\n${b.content}`); setStatus('اننسخت الكتلة.'); }
            catch (e) { setStatus('ما اننسخت، انسخها يدوياً.'); }
        });
    });
    document.querySelectorAll('textarea[data-group]').forEach((ta) => {
        ta.addEventListener('input', () => { d()[ta.dataset.group][ta.dataset.key] = ta.value; saveData(); });
    });
    document.querySelectorAll('[data-profile-add]').forEach((b) => {
        b.addEventListener('click', () => {
            d()[b.dataset.profileAdd].unshift({ id: uid(), name: 'جديد', note: '' });
            saveData(); render();
        });
    });
    document.querySelectorAll('[data-profile]').forEach((card) => {
        const [kind, id] = card.dataset.profile.split(':');
        const prof = () => d()[kind].find((p) => p.id === id);
        card.querySelector('[data-pact="name"]')?.addEventListener('input', (e) => { const p = prof(); if (p) { p.name = e.target.value; saveData(); } });
        card.querySelector('[data-pact="note"]')?.addEventListener('input', (e) => { const p = prof(); if (p) { p.note = e.target.value; saveData(); } });
        card.querySelector('[data-pact="delete"]')?.addEventListener('click', () => {
            const dd = d(); dd[kind] = dd[kind].filter((p) => p.id !== id);
            saveData(); render();
        });
    });
    document.querySelectorAll('[data-sugg-add]').forEach((b) => {
        b.addEventListener('click', () => {
            const [kind, i] = b.dataset.suggAdd.split(':');
            const dd = d();
            const s = dd.suggestions[kind].splice(Number(i), 1)[0];
            if (s) dd[kind].unshift({ id: uid(), name: s.name, note: s.note || '' });
            saveData(); render();
        });
    });
    document.querySelectorAll('[data-sugg-drop]').forEach((b) => {
        b.addEventListener('click', () => {
            const [kind, i] = b.dataset.suggDrop.split(':');
            d().suggestions[kind].splice(Number(i), 1);
            saveData(); render();
        });
    });
    $('#plumi-add-event')?.addEventListener('click', () => {
        d().calendar.unshift({ id: uid(), when: '', title: '', note: '' });
        saveData(); render();
    });
    document.querySelectorAll('[data-event]').forEach((card) => {
        const ev = () => d().calendar.find((x) => x.id === card.dataset.event);
        for (const key of ['when', 'title', 'note']) {
            card.querySelector(`[data-eact="${key}"]`)?.addEventListener('input', (e) => { const x = ev(); if (x) { x[key] = e.target.value; saveData(); } });
        }
        card.querySelector('[data-eact="delete"]')?.addEventListener('click', () => {
            const dd = d(); dd.calendar = dd.calendar.filter((x) => x.id !== card.dataset.event);
            saveData(); render();
        });
    });
    $('#plumi-add-hook')?.addEventListener('click', () => {
        const text = prompt('الخيط المفتوح:');
        if (text?.trim()) { d().hooks.unshift({ id: uid(), text: text.trim(), done: false }); saveData(); render(); }
    });
    document.querySelectorAll('[data-hook-done]').forEach((cb) => {
        cb.addEventListener('change', () => {
            const h = d().hooks.find((x) => x.id === cb.dataset.hookDone);
            if (h) { h.done = cb.checked; saveData(); }
        });
    });
    document.querySelectorAll('[data-hook-del]').forEach((b) => {
        b.addEventListener('click', () => {
            const dd = d(); dd.hooks = dd.hooks.filter((x) => x.id !== b.dataset.hookDel);
            saveData(); render();
        });
    });
    $('#plumi-add-chronicle')?.addEventListener('click', () => {
        const text = prompt('سطر السجل:');
        if (text?.trim()) { d().chronicle.push({ id: uid(), text: text.trim(), at: Date.now() }); saveData(); render(); }
    });
    document.querySelectorAll('[data-chronicle-del]').forEach((b) => {
        b.addEventListener('click', () => {
            const dd = d(); dd.chronicle = dd.chronicle.filter((x) => x.id !== b.dataset.chronicleDel);
            saveData(); render();
        });
    });
    $('#plumi-copy-chronicle')?.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(d().chronicle.map((l) => l.text).join('\n'));
            setStatus('اننسخ السجل كله.');
        } catch (e) { setStatus('ما اننسخ، انسخه يدوياً.'); }
    });
    $('#plumi-ask-btn')?.addEventListener('click', () => runAsk($('#plumi-question')?.value || ''));
    $('#plumi-ask-clear')?.addEventListener('click', () => { d().askHistory = []; saveData(); render(); });
    document.querySelectorAll('[data-ask-block]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const h = d().askHistory[Number(btn.dataset.askBlock)];
            if (!h) return;
            d().blocks.unshift({ id: uid(), title: h.q.slice(0, 60), content: h.a, enabled: true, updatedAt: Date.now() });
            saveData(); setStatus('انحفظ الجواب كتلة خاصة بقسم الكتل.');
        });
    });
    $('#plumi-search')?.addEventListener('input', (e) => {
        const hits = searchRecords(e.target.value);
        const host = $('#plumi-search-results');
        if (host) {
            host.innerHTML = e.target.value.trim()
                ? (hits.length ? hits.map((h) => `<article class="plumi-card"><p class="plumi-q">${esc(h.where)}</p><p class="plumi-a">${esc(h.text)}</p></article>`).join('')
                    : '<p class="plumi-note">لا نتائج بسجلات بلومي.</p>')
                : '';
        }
    });
    const s = settings();
    const bindSetting = (id, key, parse = (v) => v) => {
        $(id)?.addEventListener('change', (e) => {
            s[key] = e.target.type === 'checkbox' ? e.target.checked : parse(e.target.value);
            saveSettings(); injectPrompts(); render();
        });
    };
    bindSetting('#plumi-profile', 'profileId');
    bindSetting('#plumi-maxtokens', 'maxTokens', (v) => Math.max(128, Number(v) || 1600));
    bindSetting('#plumi-recent', 'recentCount', (v) => Math.max(1, Number(v) || 12));
    bindSetting('#plumi-maxchars', 'maxCharsPerMessage', (v) => Math.max(0, Number(v) || 0));
    bindSetting('#plumi-inject-blocks', 'injectBlocks');
    bindSetting('#plumi-inject-world', 'injectWorldStory');
    bindSetting('#plumi-suggestions', 'suggestions');
    bindSetting('#plumi-auto', 'autoEvery', (v) => Math.max(0, Number(v) || 0));
    $('#plumi-journal-clear')?.addEventListener('click', () => { d().journal = []; saveData(); render(); });
    $('#plumi-export')?.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(d(), null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'plumi-ar-chat.json';
        a.click();
        URL.revokeObjectURL(a.href);
    });
    $('#plumi-import')?.addEventListener('click', () => $('#plumi-import-file')?.click());
    $('#plumi-import-file')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const parsed = JSON.parse(await file.text());
            if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.blocks)) throw new Error('صيغة غير صحيحة');
            ctx().chatMetadata[DATA_KEY] = { ...emptyData(), ...parsed };
            saveData(); render(); setStatus('انستوردت بيانات المحادثة.');
        } catch (err) { setStatus(`فشل الاستيراد: ${err.message}`); }
    });
    $('#plumi-reset')?.addEventListener('click', () => {
        if (!confirm('تصفير كتل وعالم وقصة وسجلات هذه المحادثة؟')) return;
        ctx().chatMetadata[DATA_KEY] = emptyData();
        saveData(); render(); setStatus('انصفّرت بيانات هذه المحادثة.');
    });
}

// ---------- الشيت السفلي ----------
function mount() {
    if (document.getElementById('plumi-fab')) return;
    const fab = document.createElement('button');
    fab.id = 'plumi-fab';
    fab.type = 'button';
    fab.textContent = 'بلومي';
    fab.setAttribute('aria-label', 'فتح بلومي');
    fab.addEventListener('click', openSheet);
    document.body.append(fab);

    const wrap = document.createElement('div');
    wrap.id = 'plumi-wrap';
    wrap.innerHTML = `
        <div id="plumi-backdrop"></div>
        <section id="plumi-sheet" dir="rtl" aria-label="بلومي">
            <div id="plumi-drag"><span id="plumi-handle"></span></div>
            <nav id="plumi-pages"></nav>
            <div id="plumi-statusbar">
                <span id="plumi-status" role="status" aria-live="polite"></span>
                <button type="button" class="plumi-btn plumi-small plumi-danger" id="plumi-stop" style="display:none">إيقاف</button>
            </div>
            <div id="plumi-body"></div>
            <nav id="plumi-tabs">
                ${TABS.map(([id, ar, en]) => `<button type="button" class="plumi-tab" data-tab="${id}">${ar}<small>${en}</small></button>`).join('')}
            </nav>
        </section>`;
    document.body.append(wrap);
    $('#plumi-backdrop').addEventListener('click', closeSheet);
    $('#plumi-stop').addEventListener('click', () => { aborter?.abort(); setStatus('جارٍ الإيقاف…'); });
    document.querySelectorAll('.plumi-tab').forEach((t) => {
        t.addEventListener('click', () => { currentTab = t.dataset.tab; currentPage = ''; render(); });
    });
    const drag = $('#plumi-drag');
    drag.addEventListener('pointerdown', (e) => {
        dragState = { startY: e.clientY, lastY: e.clientY, lastT: performance.now(), velocity: 0 };
        drag.setPointerCapture(e.pointerId);
        $('#plumi-sheet').style.transition = 'none';
    });
    drag.addEventListener('pointermove', (e) => {
        if (!dragState) return;
        const dy = Math.max(0, e.clientY - dragState.startY);
        const now = performance.now();
        dragState.velocity = (e.clientY - dragState.lastY) / Math.max(1, now - dragState.lastT);
        dragState.lastY = e.clientY; dragState.lastT = now;
        $('#plumi-sheet').style.transform = `translateY(${dy}px)`;
    });
    const endDrag = (e) => {
        if (!dragState) return;
        const dy = Math.max(0, e.clientY - dragState.startY);
        const strong = dragState.velocity > 0.6;
        dragState = null;
        const sheet = $('#plumi-sheet');
        sheet.style.transition = '';
        sheet.style.transform = '';
        if (dy > 120 || strong) closeSheet();
    };
    drag.addEventListener('pointerup', endDrag);
    drag.addEventListener('pointercancel', endDrag);

    const settingsHost = document.getElementById('extensions_settings2');
    if (settingsHost && !document.getElementById('plumi-settings-entry')) {
        const entry = document.createElement('div');
        entry.id = 'plumi-settings-entry';
        entry.innerHTML = `<h3>بلومي — حارسة العالم</h3>
            <p>من تأليف ${AUTHOR}، قناتها ${CHANNEL}. النسخة العربية من المصدر ${SOURCE_VERSION} بإذنها، مجانية بشروطها.</p>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'menu_button';
        btn.textContent = 'فتح بلومي';
        btn.addEventListener('click', openSheet);
        entry.append(btn);
        settingsHost.append(entry);
    }
    render();
}

function openSheet() {
    mount();
    if (sheetOpen) return;
    sheetOpen = true;
    document.getElementById('plumi-wrap')?.classList.add('plumi-open');
    try { history.pushState({ plumi: true }, ''); } catch (e) { /* noop */ }
    render();
    injectPrompts();
}
function closeSheet(fromBack = false) {
    if (!sheetOpen) return;
    sheetOpen = false;
    document.getElementById('plumi-wrap')?.classList.remove('plumi-open');
    if (!fromBack && history.state?.plumi) { try { history.back(); } catch (e) { /* noop */ } }
}
function onPopState() { if (sheetOpen) closeSheet(true); }

export function activate() {
    if (active) return;
    active = true;
    const c = ctx();
    const on = (type, fn) => { if (type) { c.eventSource.on(type, fn); handlers.push([type, fn]); } };
    on(c.eventTypes.APP_READY, () => { mount(); injectPrompts(); });
    on(c.eventTypes.CHAT_CHANGED, () => { autoCounter = 0; injectPrompts(); if (sheetOpen) render(); });
    on(c.eventTypes.MESSAGE_RECEIVED, () => {
        const every = Number(settings().autoEvery) || 0;
        if (every <= 0 || busy) return;
        autoCounter += 1;
        if (autoCounter >= every) { autoCounter = 0; runUpdate(['blocks', 'world', 'story']); }
    });
    window.addEventListener('popstate', onPopState);
    try {
        if (c.SlashCommandParser && c.SlashCommand) {
            c.SlashCommandParser.addCommandObject(c.SlashCommand.fromProps({
                name: 'plumi',
                callback: () => { openSheet(); return ''; },
                helpString: 'فتح لوحة بلومي العربية',
            }));
        }
    } catch (e) { /* الأمر اختياري */ }
    mount();
    injectPrompts();
}

export function deactivate() {
    active = false;
    aborter?.abort();
    try {
        const c = ctx();
        for (const [type, fn] of handlers) c.eventSource.removeListener(type, fn);
        c.setExtensionPrompt(PROMPT_BLOCKS, '', 0, 0, false, 0);
        c.setExtensionPrompt(PROMPT_WORLD, '', 0, 0, false, 0);
    } catch (e) { /* noop */ }
    handlers = [];
    window.removeEventListener('popstate', onPopState);
    document.getElementById('plumi-fab')?.remove();
    document.getElementById('plumi-wrap')?.remove();
    document.getElementById('plumi-settings-entry')?.remove();
    sheetOpen = false;
}

// للاختبار المحلي فقط
export const __test = { CATALOG, SOURCE_VERSION, emptyData, parseJson, searchRecords };
