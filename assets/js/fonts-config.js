/**
 * fonts-config.js — Đăng ký cấu hình toàn bộ font tập viết
 * TapViet Studio
 *
 * MỤC ĐÍCH: Tập trung toàn bộ thông tin font vào MỘT nơi duy nhất.
 * Khi thêm font mới (vd: font nối nét), chỉ cần thêm 1 entry vào FONT_REGISTRY
 * + khai báo @font-face trong style.css + thêm <option> trong index.html.
 *
 * Cấu trúc mỗi entry:
 * - file:       tên file TTF trong assets/fonts/
 * - grid:       loại lưới tương thích (4 = 4 ô ly, 5 = 5 ô ly, 0 = mọi lưới)
 * - multiplier: hệ số nhân riêng của font (mặc định 2.5 theo chuẩn HP001).
 *               Font nối nét có tỷ lệ x-height khác → cần hiệu chỉnh riêng
 *               để chữ nằm vừa đúng ô ly.
 * - connected:  true nếu font có nét nối (chữ viết liền mạch giữa các con chữ)
 * - hasOwnGrid: true nếu glyph TỰ KẺ SẴN ô ly (vd: UNITapviet_5_ly) —
 *               app sẽ tự chuyển lưới sang "Không hiện ô ly" khi chọn font này
 * - mapToGrid5: tên font 5 hàng tương ứng khi chuyển lưới 4 → 5 (null nếu không có)
 * - mapToGrid4: tên font 4 hàng tương ứng khi chuyển lưới 5 → 4 (null nếu không có)
 *
 * ⚠️ CÁCH THÊM FONT NỐI NÉT (hướng B):
 * 1. Đặt file TTF vào assets/fonts/
 * 2. Khai báo @font-face trong assets/css/style.css (giữ font-display: swap)
 * 3. Thêm <option> vào <select id="font-family-select"> trong index.html
 * 4. Thêm entry vào FONT_REGISTRY dưới đây — ví dụ:
 *
 *    'Tên Font Nối Nét 4 hàng': {
 *        file: 'ten-font-noi-net-4-hang.ttf',
 *        grid: 4,
 *        multiplier: 2.5,   // ← hiệu chỉnh cho vừa ô ly
 *        connected: true,
 *        mapToGrid5: null,  // null nếu font không có bản 5 hàng
 *        mapToGrid4: null,
 *    },
 */

const FONT_REGISTRY = {
    // ===== HP001 4 HÀNG (chữ rời chuẩn BGD — lớp 2-5) =====
    'HP001 4 hàng thường': {
        file: 'HP001-4-hang-thuong.ttf',
        grid: 4,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: 'HP001 5 hàng thường',
        mapToGrid4: null,
    },
    'HP001 4 hàng đậm': {
        file: 'HP001-4-hang-dam.ttf',
        grid: 4,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: 'HP001 5 hàng đậm',
        mapToGrid4: null,
    },
    'HP001 4 hàng thanh đậm': {
        file: 'HP001-4-hang-thanh-dam.ttf',
        grid: 4,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: 'HP001 5 hàng thanh đậm',
        mapToGrid4: null,
    },
    'HP001 4 hàng đậm nét': {
        file: 'HP001-4-hang-dam-net.ttf',
        grid: 4,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: 'HP001 5 hàng đậm nét',
        mapToGrid4: null,
    },
    // Bản "chưa hoàn chỉnh" — không có bản 5 hàng → fallback về 5 hàng thường
    'HP001 4 hàng thanh đậm chưa': {
        file: 'HP001-4-hang-thanh-dam-chua.ttf',
        grid: 4,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: 'HP001 5 hàng thường',
        mapToGrid4: null,
    },
    'HP001 4 hàng đậm nét chưa': {
        file: 'HP001-4-hang-dam-net-chua.ttf',
        grid: 4,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: 'HP001 5 hàng thường',
        mapToGrid4: null,
    },
    'HP001 TD 4 hàng': {
        file: 'HP001-TD-4-hang.ttf',
        grid: 4,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: 'HP001 5 hàng thường',
        mapToGrid4: null,
    },

    // ===== UNI TAP VIET (chữ rời kiểu học sinh — không nối nét) =====
    // - Bản 0 ly: chữ không kẻ sẵn ô ly → dùng chung với lưới ô ly của app
    // - Bản 5 ly: glyph TỰ KẺ SẴN 5 dòng ô ly → hasOwnGrid: true →
    //   app tự chuyển lưới sang "Không hiện ô ly" để tránh trùng kẻ
    'UNI Tap Viet 0': {
        file: 'UNITapviet_0_ly.ttf',
        grid: 4,
        multiplier: 4.35,  // x-height ratio 0.23 → cần 4.35 để chữ cao đúng 1 ô ly (cỡ nhỏ) / 2 ô ly (cỡ to)
        connected: false,
        hasOwnGrid: false,
        mapToGrid5: 'UNI Tap Viet 5',
        mapToGrid4: null,
    },
    'UNI Tap Viet 5': {
        file: 'UNITapviet_5_ly.ttf',
        grid: 4,
        multiplier: 4.9,   // glyph tự kẻ sẵn 5 ô ly (ratio 1.02) → 4.9 để khung ô ly vừa cellSize
        connected: false,
        hasOwnGrid: true,  // glyph tự kẻ sẵn 5 ô ly
        mapToGrid5: null,
        mapToGrid4: 'UNI Tap Viet 0',
    },

    // ===== HP001 5 HÀNG (chữ rời chuẩn BGD — lớp 1 HK1) =====
    'HP001 5 hàng thường': {
        file: 'HP001-5-hang-thuong.ttf',
        grid: 5,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: null,
        mapToGrid4: 'HP001 4 hàng thường',
    },
    'HP001 5 hàng đậm': {
        file: 'HP001-5-hang-dam.ttf',
        grid: 5,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: null,
        mapToGrid4: 'HP001 4 hàng đậm',
    },
    'HP001 5 hàng thanh đậm': {
        file: 'HP001-5-hang-thanh-dam.ttf',
        grid: 5,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: null,
        mapToGrid4: 'HP001 4 hàng thanh đậm',
    },
    'HP001 5 hàng đậm nét': {
        file: 'HP001-5-hang-dam-net.ttf',
        grid: 5,
        multiplier: 2.5,
        connected: false,
        mapToGrid5: null,
        mapToGrid4: 'HP001 4 hàng đậm nét',
    },

    // ===== CHỖ THÊM FONT NỐI NÉT (hướng B) =====
    // Thêm entry ở đây theo ví dụ ở đầu file
};

/**
 * Lấy config của một font (null nếu font chưa đăng ký)
 * @param {string} fontName
 */
function getFontConfig(fontName) {
    return FONT_REGISTRY[fontName] || null;
}

/**
 * Hệ số nhân font riêng theo từng font — mặc định 2.5 (chuẩn HP001)
 * Dùng để tính font-size = cellSize × multiplier × fontSizeScale
 * @param {string} fontName
 */
function getFontMultiplier(fontName) {
    const cfg = getFontConfig(fontName);
    return cfg ? cfg.multiplier : 2.5;
}

/**
 * Kiểm tra font có nét nối (chữ viết liền mạch) hay không
 * @param {string} fontName
 */
function isConnectedFont(fontName) {
    const cfg = getFontConfig(fontName);
    return cfg ? !!cfg.connected : false;
}

/**
 * Kiểm tra font có tự kẻ sẵn ô ly trong glyph hay không
 * (vd: UNITapviet_5_ly — khi chọn font này nên tắt lưới ô ly của app)
 * @param {string} fontName
 */
function fontHasOwnGrid(fontName) {
    const cfg = getFontConfig(fontName);
    return cfg ? !!cfg.hasOwnGrid : false;
}

/**
 * Map font sang biến thể phù hợp với loại lưới ô ly
 * - 4 → 5 hàng: dùng mapToGrid5 (fallback 'HP001 5 hàng thường' nếu không có)
 * - 5 → 4 hàng: dùng mapToGrid4
 * - Font chưa đăng ký hoặc không có variant → giữ nguyên font (không ép sang HP001)
 * @param {string} fontName
 * @param {number|string} gridType — 4, 5 hoặc 0
 */
function mapFontForGrid(fontName, gridType) {
    const cfg = getFontConfig(fontName);
    if (!cfg) return fontName;

    const g = parseInt(gridType);
    const target = g === 5 ? cfg.mapToGrid5 : (g === 4 ? cfg.mapToGrid4 : null);
    if (!target) return fontName;
    if (FONT_REGISTRY[target]) return target;

    // Fallback an toàn giữ nguyên hành vi cũ: luôn có 'HP001 5 hàng thường'
    if (g === 5 && FONT_REGISTRY['HP001 5 hàng thường']) return 'HP001 5 hàng thường';
    return fontName;
}

/**
 * Danh sách font tương thích với một loại lưới (dùng cho dropdown động nếu cần)
 * @param {number|string} gridType
 * @returns {string[]}
 */
function getFontsForGrid(gridType) {
    const g = parseInt(gridType);
    return Object.keys(FONT_REGISTRY).filter(name => {
        const cfg = FONT_REGISTRY[name];
        return cfg.grid === g || cfg.grid === 0;
    });
}
