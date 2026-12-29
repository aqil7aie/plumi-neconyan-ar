// بلومي العربية لنيكونيان — كود وبرومبتات أصلية من عندنا، مستوحاة وظيفياً من أقسام بلومي.
// الاقتصاد بطريقة الاستدعاء والإرسال فقط: تحديث يدوي، إرسال الكتل والجديد فقط،
// حد رد صغير قابل للضبط، كلفة ظاهرة، وزر إيقاف. لا وظيفة محذوفة.

const SETTINGS_KEY = 'plumi_ar_settings';
const DATA_KEY = 'plumi_ar';
const PROMPT_BLOCKS = 'plumi_ar_blocks';
const PROMPT_WORLD = 'plumi_ar_world_story';

const DEFAULT_SETTINGS = {
    profileId: '',
    maxTokens: 1200,
    recentCount: 12,
    maxCharsPerMessage: 3000,
    injectBlocks: true,
    injectWorldStory: false,
    autoEvery: 0, // 0 = يدوي فقط، وهو الافتراضي
};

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

let active = false;
let sheetOpen = false;
let currentTab = 'blocks';
let aborter = null;
let busy = false;
let sendService = null;
let handlers = [];
let autoCounter = 0;
let dragState = null;

const ctx = () => globalThis.SillyTavern.getContext();
const $ = (sel, root = document) => root.querySelector(sel);
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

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
        version: 1,
        blocks: [],
        world: Object.fromEntries(WORLD_FIELDS.map(([k]) => [k, ''])),
        story: Object.fromEntries(STORY_FIELDS.map(([k]) => [k, ''])),
        askHistory: [],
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
    if (!Array.isArray(d.blocks)) d.blocks = [];
    if (!Array.isArray(d.askHistory)) d.askHistory = [];
    return d;
}
function saveData() {
    const c = ctx();
    try { (c.saveMetadataDebounced || c.saveMetadata)?.call(c); } catch (e) { /* noop */ }
    injectPrompts();
}

function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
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
    // افتراضياً ملف دولفين إن وجد، حتى لا يصرف التحديث على نموذج السرد الرئيسي
    return list.find((p) => /dolphin/i.test(`${p.name || ''} ${p.model || ''}`)) || null;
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
        const blocksText = s.injectBlocks
            ? d.blocks.filter((b) => b.enabled && b.content.trim())
                .map((b) => `[${b.title}]\n${b.content.trim()}`).join('\n\n')
            : '';
        c.setExtensionPrompt(PROMPT_BLOCKS,
            blocksText ? `ذاكرة المشهد المحفوظة (كتل بلومي):\n${blocksText}` : '', 0, 0, false, 0);
        let worldText = '';
        if (s.injectWorldStory) {
            const w = WORLD_FIELDS.filter(([k]) => d.world[k].trim()).map(([k, label]) => `${label}: ${d.world[k].trim()}`);
            const st = STORY_FIELDS.filter(([k]) => d.story[k].trim()).map(([k, label]) => `${label}: ${d.story[k].trim()}`);
            if (w.length || st.length) worldText = `حالة العالم والقصة:\n${[...w, ...st].join('\n')}`;
        }
        c.setExtensionPrompt(PROMPT_WORLD, worldText, 0, 0, false, 0);
    } catch (e) { /* الحقن اختياري، لا يكسر الواجهة */ }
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
    const maxTokens = Math.max(128, Number(s.maxTokens) || 1200);
    const inEst = await estimateTokens(systemPrompt + '\n' + userPrompt);
    setStatus(`جارٍ الاستدعاء على «${profile.name}»… تقدير الإدخال ~${inEst} توكن، حد الرد ${maxTokens}.`);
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

const SYSTEM_PROMPT = `أنت محرر ذاكرة وحالة لقصة تفاعلية. تكتب بالعربية الفصيحة السهلة فقط.
مهمتك تحديث الكتل وحالة العالم وملخص القصة من الرسائل الجديدة، بلا اختراع أحداث ما صارت، وبلا كتابة حوار أو مشهد جديد.
الكتل ذاكرة منظمة: كل كتلة عنوان قصير ومحتوى موجز بالحقائق الثابتة والمهمة فقط.
احفظ ما هو موجود وحدّثه، واحذف ما بطل صحيحاً، ولا تكرر المعلومة نفسها بكتلتين.
أجب بـ JSON صالح فقط، بلا أي شرح قبله أو بعده.`;

function currentStateText(d, sections) {
    const parts = [];
    if (sections.includes('blocks')) {
        parts.push('الكتل الحالية:\n' + (d.blocks.length
            ? d.blocks.map((b) => `- [${b.title}] ${b.content}`).join('\n')
            : '(لا كتل بعد)'));
    }
    if (sections.includes('world')) {
        parts.push('حالة العالم الحالية:\n' + WORLD_FIELDS.map(([k, label]) => `${label}: ${d.world[k] || '(فارغ)'}`).join('\n'));
    }
    if (sections.includes('story')) {
        parts.push('حالة القصة الحالية:\n' + STORY_FIELDS.map(([k, label]) => `${label}: ${d.story[k] || '(فارغ)'}`).join('\n'));
    }
    return parts.join('\n\n');
}

function schemaText(sections) {
    const shape = {};
    if (sections.includes('blocks')) shape.blocks = [{ title: 'عنوان قصير', content: 'محتوى موجز' }];
    if (sections.includes('world')) shape.world = Object.fromEntries(WORLD_FIELDS.map(([k]) => [k, 'نص']));
    if (sections.includes('story')) shape.story = Object.fromEntries(STORY_FIELDS.map(([k]) => [k, 'نص']));
    return `صيغة الإخراج JSON بالضبط:\n${JSON.stringify(shape, null, 1)}`;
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
    const userPrompt = `${currentStateText(d, sections)}\n\nالرسائل الجديدة فقط (${list.length} رسالة):\n${formatMessages(list)}\n\nحدّث الأقسام المطلوبة من الرسائل الجديدة، وأبقِ الصحيح من القديم.\n${schemaText(sections)}`;
    try {
        const text = await callModel(SYSTEM_PROMPT, userPrompt);
        if (chatKey() !== startKey) { setStatus('بدّلت المحادثة أثناء الاستدعاء، فما انحفظت النتيجة بمحادثة غلط.'); return; }
        const parsed = parseJson(text);
        const dd = data();
        if (sections.includes('blocks') && Array.isArray(parsed.blocks)) {
            const oldEnabled = new Map(dd.blocks.map((b) => [b.title, b.enabled]));
            dd.blocks = parsed.blocks
                .filter((b) => b && String(b.title || '').trim() && String(b.content || '').trim())
                .map((b) => ({
                    id: uid(),
                    title: String(b.title).trim(),
                    content: String(b.content).trim(),
                    enabled: oldEnabled.has(String(b.title).trim()) ? oldEnabled.get(String(b.title).trim()) : true,
                    updatedAt: Date.now(),
                }));
        }
        if (sections.includes('world') && parsed.world) {
            for (const [k] of WORLD_FIELDS) if (typeof parsed.world[k] === 'string') dd.world[k] = parsed.world[k].trim();
        }
        if (sections.includes('story') && parsed.story) {
            for (const [k] of STORY_FIELDS) if (typeof parsed.story[k] === 'string') dd.story[k] = parsed.story[k].trim();
        }
        dd.lastIndex = total - 1;
        dd.lastUpdateAt = Date.now();
        saveData();
        render();
        setStatus(`انحفظ التحديث. انقرت ${list.length} رسالة جديدة فقط. كلفة الاستدعاء تقريباً: إدخال ~${dd.stats.lastIn}، رد ~${dd.stats.lastOut} توكن.`);
    } catch (e) {
        if (aborter === null && /abort/i.test(String(e?.name || e?.message || ''))) setStatus('أوقفت الاستدعاء.');
        else setStatus(`فشل التحديث: ${e?.message || e}`);
    }
}

async function runAsk(question) {
    if (busy || !question.trim()) return;
    if (!hasChat()) { setStatus('افتح محادثة أولاً.'); return; }
    const startKey = chatKey();
    const d = data();
    const userPrompt = `${currentStateText(d, ['blocks', 'world', 'story'])}\n\nآخر الرسائل:\n${formatMessages(recentMessages())}\n\nالسؤال: ${question.trim()}\n\nأجب بالعربية من الذاكرة والمشهد فقط، وإن المعلومة غير موجودة قل ذلك صراحة. لا تكتب مشهداً ولا حواراً جديداً.`;
    try {
        const answer = await callModel(
            'أنت مساعد ذاكرة لقصة تفاعلية. تجيب بالعربية فقط، من المعطيات المعروضة عليك، بلا اختراع.',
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

// ---------- الواجهة ----------
const TABS = [
    ['blocks', 'الكتل', 'Blocks'],
    ['world', 'العالم', 'World'],
    ['ask', 'اسأل', 'Ask'],
    ['story', 'القصة', 'Story'],
    ['settings', 'الإعدادات', 'Settings'],
];

function fieldRows(fields, obj, group) {
    return fields.map(([k, label]) => `
        <label class="plumi-field"><span>${label}</span>
        <textarea data-group="${group}" data-key="${k}" rows="3">${esc(obj[k])}</textarea></label>`).join('');
}

function renderBody() {
    const body = $('#plumi-body');
    if (!body) return;
    if (!hasChat()) {
        body.innerHTML = '<p class="plumi-note">افتح محادثة رول أولاً، فبيانات بلومي تنحفظ لكل محادثة وحدها.</p>';
        return;
    }
    const d = data();
    const s = settings();
    const { list } = newMessages();
    if (currentTab === 'blocks') {
        body.innerHTML = `
            <div class="plumi-row">
                <button class="plumi-btn plumi-ai-btn" id="plumi-update-blocks">تحديث الكتل (${list.length} جديدة)</button>
                <button class="plumi-btn" id="plumi-add-block">إضافة كتلة</button>
            </div>
            ${d.blocks.length ? d.blocks.map((b) => `
            <article class="plumi-card" data-id="${b.id}">
                <div class="plumi-row plumi-card-head">
                    <input class="plumi-title" data-act="title" value="${esc(b.title)}" aria-label="عنوان الكتلة">
                    <label class="plumi-check"><input type="checkbox" data-act="enabled" ${b.enabled ? 'checked' : ''}> تُحقن</label>
                    <button class="plumi-btn plumi-small" data-act="copy">نسخ</button>
                    <button class="plumi-btn plumi-small plumi-danger" data-act="delete">حذف</button>
                </div>
                <textarea data-act="content" rows="4">${esc(b.content)}</textarea>
            </article>`).join('') : '<p class="plumi-note">لا كتل بعد. حدّث بالذكاء من الرسائل، أو أضف كتلة يدوياً.</p>'}`;
    } else if (currentTab === 'world') {
        body.innerHTML = `
            <div class="plumi-row"><button class="plumi-btn plumi-ai-btn" id="plumi-update-world">تحديث العالم (${list.length} جديدة)</button></div>
            ${fieldRows(WORLD_FIELDS, d.world, 'world')}`;
    } else if (currentTab === 'story') {
        body.innerHTML = `
            <div class="plumi-row"><button class="plumi-btn plumi-ai-btn" id="plumi-update-story">تحديث القصة (${list.length} جديدة)</button></div>
            ${fieldRows(STORY_FIELDS, d.story, 'story')}`;
    } else if (currentTab === 'ask') {
        body.innerHTML = `
            <label class="plumi-field"><span>سؤالك عن المشهد أو الذاكرة</span>
            <textarea id="plumi-question" rows="3" placeholder="مثال: شنو وعدت الشخصية آخر مرة؟"></textarea></label>
            <div class="plumi-row">
                <button class="plumi-btn plumi-ai-btn" id="plumi-ask-btn">اسأل</button>
                <button class="plumi-btn" id="plumi-ask-clear">مسح السجل</button>
            </div>
            ${[...d.askHistory].reverse().map((h, i) => `
            <article class="plumi-card">
                <p class="plumi-q">${esc(h.q)}</p>
                <p class="plumi-a">${esc(h.a)}</p>
                <button class="plumi-btn plumi-small" data-ask-block="${d.askHistory.length - 1 - i}">حفظ الجواب كتلة</button>
            </article>`).join('')}`;
    } else {
        const listProfiles = profiles();
        const chosen = chosenProfile();
        body.innerHTML = `
            <label class="plumi-field"><span>ملف الاتصال الخلفي (دولفين)</span>
            <select id="plumi-profile">
                <option value="">تلقائي: أول ملف دولفين</option>
                ${listProfiles.map((p) => `<option value="${esc(p.id)}" ${s.profileId === p.id ? 'selected' : ''}>${esc(p.name)}${p.model ? ' — ' + esc(p.model) : ''}</option>`).join('')}
            </select></label>
            <p class="plumi-note">المستعمل الآن: ${chosen ? esc(chosen.name) : 'لا ملف دولفين ولا ملف مختار — اختر واحداً من فوق.'}</p>
            <label class="plumi-field"><span>حد رد التحديث (توكن)</span>
            <input type="number" id="plumi-maxtokens" min="128" step="64" value="${esc(s.maxTokens)}"></label>
            <label class="plumi-field"><span>رسائل أخيرة تُرسل مع «اسأل»</span>
            <input type="number" id="plumi-recent" min="1" max="100" value="${esc(s.recentCount)}"></label>
            <label class="plumi-field"><span>حد حروف الرسالة الواحدة عند الإرسال (0 = بلا حد)</span>
            <input type="number" id="plumi-maxchars" min="0" step="500" value="${esc(s.maxCharsPerMessage)}"></label>
            <label class="plumi-check"><input type="checkbox" id="plumi-inject-blocks" ${s.injectBlocks ? 'checked' : ''}> حقن الكتل المفعّلة بالبرومبت</label>
            <label class="plumi-check"><input type="checkbox" id="plumi-inject-world" ${s.injectWorldStory ? 'checked' : ''}> حقن حالة العالم والقصة بالبرومبت</label>
            <label class="plumi-field"><span>تحديث تلقائي كل كم رسالة (0 = يدوي فقط)</span>
            <input type="number" id="plumi-auto" min="0" max="200" value="${esc(s.autoEvery)}"></label>
            <div class="plumi-row">
                <button class="plumi-btn plumi-ai-btn" id="plumi-update-all">تحديث الكل باستدعاء واحد (${list.length} جديدة)</button>
            </div>
            <p class="plumi-note">الكلفة المتراكمة لهذه المحادثة: ${d.stats.calls} استدعاء، إدخال ~${d.stats.inTok}، رد ~${d.stats.outTok} توكن.
            آخر استدعاء: إدخال ~${d.stats.lastIn}، رد ~${d.stats.lastOut}.
            ${d.lastUpdateAt ? 'آخر تحديث: ' + new Date(d.lastUpdateAt).toLocaleString('ar') : 'ما صار تحديث بعد.'}</p>
            <div class="plumi-row">
                <button class="plumi-btn" id="plumi-export">تصدير بيانات المحادثة</button>
                <button class="plumi-btn" id="plumi-import">استيراد</button>
                <input type="file" id="plumi-import-file" accept="application/json" hidden>
                <button class="plumi-btn plumi-danger" id="plumi-reset">تصفير بيانات هذه المحادثة</button>
            </div>`;
    }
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
    $('#plumi-update-blocks')?.addEventListener('click', () => runUpdate(['blocks']));
    $('#plumi-update-world')?.addEventListener('click', () => runUpdate(['world']));
    $('#plumi-update-story')?.addEventListener('click', () => runUpdate(['story']));
    $('#plumi-update-all')?.addEventListener('click', () => runUpdate(['blocks', 'world', 'story']));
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
    $('#plumi-ask-btn')?.addEventListener('click', () => runAsk($('#plumi-question')?.value || ''));
    $('#plumi-ask-clear')?.addEventListener('click', () => { d().askHistory = []; saveData(); render(); });
    document.querySelectorAll('[data-ask-block]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const h = d().askHistory[Number(btn.dataset.askBlock)];
            if (!h) return;
            d().blocks.unshift({ id: uid(), title: h.q.slice(0, 60), content: h.a, enabled: true, updatedAt: Date.now() });
            saveData(); setStatus('انحفظ الجواب كتلة بقسم الكتل.');
        });
    });
    const s = settings();
    const bindSetting = (id, key, parse = (v) => v) => {
        $(id)?.addEventListener('change', (e) => {
            s[key] = e.target.type === 'checkbox' ? e.target.checked : parse(e.target.value);
            saveSettings(); injectPrompts(); render();
        });
    };
    bindSetting('#plumi-profile', 'profileId');
    bindSetting('#plumi-maxtokens', 'maxTokens', (v) => Math.max(128, Number(v) || 1200));
    bindSetting('#plumi-recent', 'recentCount', (v) => Math.max(1, Number(v) || 12));
    bindSetting('#plumi-maxchars', 'maxCharsPerMessage', (v) => Math.max(0, Number(v) || 0));
    bindSetting('#plumi-inject-blocks', 'injectBlocks');
    bindSetting('#plumi-inject-world', 'injectWorldStory');
    bindSetting('#plumi-auto', 'autoEvery', (v) => Math.max(0, Number(v) || 0));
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
        if (!confirm('تصفير كتل وعالم وقصة وسجل أسئلة هذه المحادثة؟')) return;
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
            <nav id="plumi-tabs">
                ${TABS.map(([id, ar, en]) => `<button type="button" class="plumi-tab" data-tab="${id}">${ar}<small>${en}</small></button>`).join('')}
            </nav>
            <div id="plumi-statusbar">
                <span id="plumi-status" role="status" aria-live="polite"></span>
                <button type="button" class="plumi-btn plumi-small plumi-danger" id="plumi-stop" style="display:none">إيقاف</button>
            </div>
            <div id="plumi-body"></div>
        </section>`;
    document.body.append(wrap);
    $('#plumi-backdrop').addEventListener('click', closeSheet);
    $('#plumi-stop').addEventListener('click', () => { aborter?.abort(); setStatus('جارٍ الإيقاف…'); });
    document.querySelectorAll('.plumi-tab').forEach((t) => {
        t.addEventListener('click', () => { currentTab = t.dataset.tab; render(); });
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
        entry.innerHTML = '<h3>بلومي — Plumi Arabic</h3><p>الكتل والعالم واسأل والقصة، بتحديث يدوي اقتصادي على ملف دولفين الخلفي.</p>';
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
