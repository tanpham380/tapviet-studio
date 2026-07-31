/**
 * telex.js — Bộ gõ Telex tích hợp (kiểu Unikey) cho TapViet Studio
 *
 * Cho phép gõ tiếng Việt ngay trong app mà KHÔNG cần bộ gõ hệ thống
 * (Unikey, macOS Telex…). Tránh được vấn đề macOS Telex hiện dấu gạch chân
 * (composition underline) khiến web không xử lý được dấu tiếng Việt.
 *
 * Cách gõ (bảng gõ tắt chuẩn Unikey):
 *   - Ghép chữ:      aw→ă, aa→â, dd→đ, ee→ê, oo→ô, ow→ơ, uw→ư,
 *                    ie→iê, ye→yê, uo→uô, uow→ươ (gõ "thuowng" = thương)
 *   - Dấu thanh:     s→sắc, f→huyền, r→hỏi, x→ngã, j→nặng
 *                    (gõ lại đúng phím dấu → hủy dấu, vd "as"→"á", "ass"→"a")
 *   - Hủy tổ hợp:    z (vd: "lazw" → "law"; "toánz" → "toan")
 *   - Đặt dấu theo quy tắc chuẩn BGD (Công văn 4127): toán, hoàn, khoẻ,
 *     thuỷ, tiếng, nước…; xử lý phụ âm "qu", "gi".
 *
 * Phụ thuộc: state.js (floatingInput, activeRow), input.js (processFloatingInput)
 */

// ===== TRẠNG THÁI =====
/** Bộ gõ Telex tích hợp có bật hay không */
let telexEnabled = false;
/** Phím kế tiếp gõ LITERAL (sau khi dùng 'z' để hủy tổ hợp Telex) */
let telexSuppress = false;

// ===== BẢNG TRA =====
/** Ghép đôi nguyên âm / đ (theo bảng gõ tắt Unikey) */
const TELEX_PAIR_MAP = {
    aw: 'ă', aa: 'â', dd: 'đ', ee: 'ê', oo: 'ô', ow: 'ơ', uw: 'ư',
    ie: 'iê', ye: 'yê', uo: 'uô'
};

/**
 * Quy tắc đuôi: nguyên âm đôi đã transform + gõ thêm phím tạo thành
 * → thay 2 ký tự cuối (vd: "uô"+"w" → "ươ": "thuowng" = "thương")
 */
const TELEX_TAIL_PAIR = {
    'iêe': 'iê', 'yêe': 'yê', 'uôo': 'uô', 'uôw': 'ươ', 'ươw': 'ươ'
};

/** Quy tắc đuôi: chữ đặc biệt đã transform + gõ lại phím tạo thành → thay 1 ký tự cuối */
const TELEX_TAIL_ONE = {
    'ăw': 'ă', 'âa': 'â', 'êe': 'ê', 'ôo': 'ô', 'ơw': 'ơ', 'ưw': 'ư', 'đd': 'đ'
};

/** Phím dấu thanh Telex */
const TELEX_TONE_KEY = { s: 1, f: 1, r: 1, x: 1, j: 1 };

/** Nguyên âm + dấu thanh (lowercase) */
const TELEX_TONE_VOWELS = {
    a: { s: 'á', f: 'à', r: 'ả', x: 'ã', j: 'ạ' },
    ă: { s: 'ắ', f: 'ằ', r: 'ẳ', x: 'ẵ', j: 'ặ' },
    â: { s: 'ấ', f: 'ầ', r: 'ẩ', x: 'ẫ', j: 'ậ' },
    e: { s: 'é', f: 'è', r: 'ẻ', x: 'ẽ', j: 'ẹ' },
    ê: { s: 'ế', f: 'ề', r: 'ể', x: 'ễ', j: 'ệ' },
    i: { s: 'í', f: 'ì', r: 'ỉ', x: 'ĩ', j: 'ị' },
    o: { s: 'ó', f: 'ò', r: 'ỏ', x: 'õ', j: 'ọ' },
    ô: { s: 'ố', f: 'ồ', r: 'ổ', x: 'ỗ', j: 'ộ' },
    ơ: { s: 'ớ', f: 'ờ', r: 'ở', x: 'ỡ', j: 'ợ' },
    u: { s: 'ú', f: 'ù', r: 'ủ', x: 'ũ', j: 'ụ' },
    ư: { s: 'ứ', f: 'ừ', r: 'ử', x: 'ữ', j: 'ự' },
    y: { s: 'ý', f: 'ỳ', r: 'ỷ', x: 'ỹ', j: 'ỵ' }
};

/** Ngược: ký tự có dấu → nguyên âm gốc (để hủy / đổi dấu) */
const TELEX_TONED_TO_BASE = {};
/** Ngược: ký tự có dấu → phím dấu đã dùng (để gõ lại = hủy dấu) */
const TELEX_TONE_OF = {};
for (const [v, tones] of Object.entries(TELEX_TONE_VOWELS)) {
    for (const [toneKey, ch] of Object.entries(tones)) {
        TELEX_TONED_TO_BASE[ch] = v;
        TELEX_TONE_OF[ch] = toneKey;
    }
}

/** Ngược: kết quả ghép đôi → cặp Telex (để hủy 'z') */
const TELEX_PAIR_REVERSE = {};
for (const [pair, ch] of Object.entries(TELEX_PAIR_MAP)) TELEX_PAIR_REVERSE[ch] = pair;

/** Cặp đôi dài cần hủy NGUYÊN CẶP (ưu tiên hơn cặp 1 ký tự, vd iê → ie, không phải ê → ee) */
const TELEX_PAIR_REVERSE_TWO = { 'iê': 'ie', 'yê': 'ye', 'uô': 'uo', 'ươ': 'uow' };

/** Nguyên âm tiếng Việt (để tìm vị trí đặt dấu) */
const TELEX_VIET_VOWELS = new Set('aăâeêioôơuưy'.split(''));

/**
 * Cặp đặc biệt: đặt dấu trên nguyên âm THỨ HAI khi không có phụ âm cuối
 * (oa, oe, uy, uô, uơ, iê, yê, ươ — theo Công văn 4127: "khoẻ", "thuỷ"…)
 */
const TELEX_SPECIAL_PAIRS = ['oa', 'oe', 'uy', 'uô', 'uơ', 'iê', 'yê', 'ươ'];

/**
 * Regex lấy "từ đang gõ" phía trước con trỏ — gồm cả chữ Việt đã transform
 * (ă, đ, ư, á, ạ, ế…) để các phím dấu / ghép đôi vẫn hoạt động sau khi
 * đã có ký tự có dấu trong chuỗi (vd: "chữ" + 's' đổi dấu, "đ" + 'z' hủy…)
 */
const TELEX_WORD_RE = (() => {
    let chars = 'a-zA-ZăâêôơưđĂÂÊÔƠƯĐ';
    for (const tones of Object.values(TELEX_TONE_VOWELS)) {
        for (const ch of Object.values(tones)) chars += ch + ch.toUpperCase();
    }
    return new RegExp('[' + chars + ']*$');
})();

// ===== HELPERS =====
function isUppercase(ch) {
    return ch === ch.toUpperCase() && ch !== ch.toLowerCase();
}

/** Lấy nguyên âm gốc (bỏ dấu thanh) của một ký tự */
function baseVowel(ch) {
    const l = ch.toLowerCase();
    return TELEX_TONED_TO_BASE[l] || l;
}

/** Kiểm tra ký tự có phải nguyên âm tiếng Việt (kể cả có dấu) không */
function isVietVowel(ch) {
    const l = ch.toLowerCase();
    return TELEX_VIET_VOWELS.has(l) || TELEX_TONED_TO_BASE[l] !== undefined;
}

/** Có nguyên âm nào xuất hiện sau vị trí i không */
function hasLaterVowel(word, i) {
    for (let j = i + 1; j < word.length; j++) {
        if (isVietVowel(word[j])) return true;
    }
    return false;
}

/**
 * Ký tự tại vị trí i có phải nguyên âm (để đặt dấu) không?
 * - 'u' trong "qu" là phụ âm khi có nguyên âm theo sau (vd: quả, quý)
 * - 'i' trong "gi" là phụ âm khi có nguyên âm theo sau (vd: gia), trừ "ngi"
 *   (vd: "gì" — không có nguyên âm theo sau → 'i' vẫn là nguyên âm)
 */
function isWordVowel(word, i) {
    if (!isVietVowel(word[i])) return false;
    const l = word[i].toLowerCase();
    const prev = i > 0 ? word[i - 1].toLowerCase() : '';
    if (l === 'u' && prev === 'q') return !hasLaterVowel(word, i);
    if (l === 'i' && prev === 'g' && (i === 1 || word[i - 2].toLowerCase() !== 'n')) {
        return !hasLaterVowel(word, i);
    }
    return true;
}

/**
 * Tìm vị trí nguyên âm cần đặt dấu trong từ (đã transform)
 * Quy tắc:
 * - 1 nguyên âm → đặt lên đó
 * - Có phụ âm cuối → đặt lên nguyên âm cuối cùng (trước phụ âm cuối)
 * - Không có phụ âm cuối: cặp đặc biệt → nguyên âm thứ 2, còn lại → nguyên âm thứ 1
 */
function findToneVowelIndex(word) {
    const positions = [];
    for (let i = 0; i < word.length; i++) {
        if (isWordVowel(word, i)) positions.push(i);
    }
    if (positions.length === 0) return -1;
    if (positions.length === 1) return positions[0];

    const lastPos = positions[positions.length - 1];
    const afterLast = word.slice(lastPos + 1);
    if (afterLast.length > 0) return lastPos; // có phụ âm cuối

    const secondLastPos = positions[positions.length - 2];
    const pairStr = baseVowel(word[secondLastPos]) + baseVowel(word[lastPos]);
    if (TELEX_SPECIAL_PAIRS.includes(pairStr)) return lastPos;
    return secondLastPos;
}

/**
 * Áp dấu thanh lên nguyên âm:
 * - Chưa có dấu → thêm dấu mới
 * - Có dấu + gõ ĐÚNG phím dấu đó → HỦY dấu (vd: "á" + 's' → "a")
 * - Có dấu + gõ phím dấu khác → ĐỔI dấu (vd: "á" + 'f' → "à")
 */
function applyTone(vowelChar, toneKey) {
    const upper = isUppercase(vowelChar);
    const l = vowelChar.toLowerCase();
    const base = TELEX_TONED_TO_BASE[l] || l;
    const existing = TELEX_TONE_OF[l];
    if (existing !== undefined) {
        if (existing === toneKey) return upper ? base.toUpperCase() : base; // hủy dấu
        const table = TELEX_TONE_VOWELS[base];
        const result = table ? (table[toneKey] || vowelChar) : vowelChar;
        return upper ? result.toUpperCase() : result;
    }
    const table = TELEX_TONE_VOWELS[base];
    const result = table ? (table[toneKey] || vowelChar) : vowelChar;
    return upper ? result.toUpperCase() : result;
}

/** Hủy tổ hợp Telex ở cuối từ (khi gõ 'z') — quét từ cuối để tìm ký tự đã transform */
function cancelLastTelex(word) {
    if (!word) return word;
    for (let i = word.length - 1; i >= 0; i--) {
        const ch = word[i];
        const l = ch.toLowerCase();

        if (TELEX_TONED_TO_BASE[l] !== undefined) {
            const base = TELEX_TONED_TO_BASE[l];
            return word.slice(0, i) + (isUppercase(ch) ? base.toUpperCase() : base) + word.slice(i + 1);
        }
        if (TELEX_PAIR_REVERSE[l] !== undefined) {
            // ưu tiên hủy nguyên cặp đôi dài: iê → ie, yê → ye, uô → uo, ươ → uow
            const two = (i > 0 ? word[i - 1].toLowerCase() : '') + l;
            if (TELEX_PAIR_REVERSE_TWO[two]) {
                const pair = TELEX_PAIR_REVERSE_TWO[two];
                const prevUpper = i > 0 && isUppercase(word[i - 1]);
                return word.slice(0, i - 1) + (prevUpper ? pair.toUpperCase() : pair) + word.slice(i + 1);
            }
            const pair = TELEX_PAIR_REVERSE[l];
            return word.slice(0, i) + (isUppercase(ch) ? pair.toUpperCase() : pair) + word.slice(i + 1);
        }
    }
    return word; // không có gì để hủy
}

/**
 * Xử lý 1 phím tăng dần trên từ hiện tại
 * @param {string} word — từ hiện tại (đã transform)
 * @param {string} key — phím chữ cái mới
 * @returns {string} từ mới sau khi transform
 */
function applyTelexKey(word, key) {
    const lower = key.toLowerCase();
    const prev = word[word.length - 1];
    const prevLower = prev ? prev.toLowerCase() : '';

    // 1. 'z' → hủy tổ hợp Telex gần nhất + phím kế tiếp gõ literal
    //    (nếu từ rỗng thì gõ 'z' bình thường — không nuốt phím)
    if (lower === 'z') {
        if (word.length === 0) return 'z';
        telexSuppress = true;
        return cancelLastTelex(word);
    }

    // 2. Quy tắc đuôi: xử lý nguyên âm đôi / chữ đặc biệt đã transform
    //    (vd: "uô"+"w"→"ươ", "iê"+"e"→"iê", "ă"+"w"→"ă" — gõ lặp phím tạo thành)
    if (prev) {
        if (word.length >= 2) {
            const tailPair = word.slice(-2).toLowerCase() + lower;
            if (TELEX_TAIL_PAIR[tailPair]) {
                return word.slice(0, -2) + TELEX_TAIL_PAIR[tailPair];
            }
        }
        const tailOne = prevLower + lower;
        if (TELEX_TAIL_ONE[tailOne]) {
            return word.slice(0, -1) + TELEX_TAIL_ONE[tailOne];
        }
    }

    // 3. Phím dấu thanh (s/f/r/x/j)
    if (TELEX_TONE_KEY[lower]) {
        const idx = findToneVowelIndex(word);
        if (idx !== -1) {
            return word.slice(0, idx) + applyTone(word[idx], lower) + word.slice(idx + 1);
        }
        return word + key; // chưa có nguyên âm → literal
    }

    // 4. Ghép đôi (aw, aa, dd, ee, oo, ow, uw, ie, ye, uo)
    const pair = prevLower + lower;
    if (TELEX_PAIR_MAP[pair]) {
        const replacement = TELEX_PAIR_MAP[pair];
        const out = isUppercase(prev) ? replacement.toUpperCase() : replacement;
        return word.slice(0, -1) + out;
    }

    // 5. Literal
    return word + key;
}

/**
 * Xử lý phím Telex cho toàn bộ ô nhập
 * @param {string} value — giá trị input hiện tại
 * @param {number} cursorPos — vị trí con trỏ
 * @param {string} key — phím in được (a-z, A-Z)
 * @returns {{value: string, cursor: number}|null} — null nếu không phải phím Telex
 */
function telexProcessKey(value, cursorPos, key) {
    if (!telexEnabled) return null;
    if (!/^[a-zA-Z]$/.test(key)) return null;

    const before = value.slice(0, cursorPos);
    const after = value.slice(cursorPos);

    // Lấy "từ" (dãy chữ cái tiếng Việt) ngay trước con trỏ
    const m = TELEX_WORD_RE.exec(before);
    const wordStart = before.length - m[0].length;
    const word = m[0];

    let newWord;
    if (telexSuppress) {
        telexSuppress = false;
        newWord = word + key;
    } else {
        newWord = applyTelexKey(word, key);
    }

    return {
        value: before.slice(0, wordStart) + newWord + after,
        cursor: wordStart + newWord.length
    };
}

/**
 * Bật/tắt bộ gõ Telex từ checkbox UI
 */
function toggleTelexInput() {
    telexEnabled = document.getElementById('check-telex-input').checked;
    telexSuppress = false;
    if (activeRow !== null) floatingInput.focus();
}
