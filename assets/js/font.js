/**
 * font.js — Quản lý font chữ HP001 và chế độ cỡ chữ
 * TapViet Studio
 * Phụ thuộc: state.js, utils.js, guideline.js, grid.js (autoCalibrate)
 */

/**
 * Tải trước tất cả biến thể font HP001 để tránh layout shift
 */
async function loadAllFonts() {
    const fonts = [
        'HP001 4 hàng thường', 'HP001 4 hàng đậm', 'HP001 4 hàng thanh đậm', 'HP001 4 hàng đậm nét',
        'HP001 4 hàng thanh đậm chưa', 'HP001 4 hàng đậm nét chưa', 'HP001 TD 4 hàng',
        'HP001 5 hàng thường', 'HP001 5 hàng đậm', 'HP001 5 hàng thanh đậm', 'HP001 5 hàng đậm nét',
    ];
    await Promise.allSettled(fonts.map(f => document.fonts.load(`12px "${f}"`)));
}

/**
 * Map font giữa 4 hàng và 5 hàng — giữ nguyên kiểu chữ (thường, đậm, …)
 * @param {string} fontName — tên font hiện tại
 * @param {'small'|'large'} targetSize — cỡ đích
 * @returns {string} tên font phù hợp với cỡ đích
 */
function mapFontBetweenSizes(fontName, targetSize) {
    if (targetSize === 'small') {
        if (fontName.includes('5 hàng')) {
            const variant = fontName.replace('5 hàng', '4 hàng').replace('5 hang', '4 hang');
            const select = document.getElementById('font-family-select');
            for (const opt of select.options) {
                if (opt.value === variant) return variant;
            }
        }
        return fontName;
    }
    // targetSize === 'large'
    if (fontName.includes('4 hàng') || fontName.includes('4 hang') || fontName.includes('HP001 TD')) {
        const variant = fontName.replace('4 hàng', '5 hàng').replace('4 hang', '5 hang');
        const select = document.getElementById('font-family-select');
        for (const opt of select.options) {
            if (opt.value === variant) return variant;
        }
    }
    return 'HP001 5 hàng thường';
}

/**
 * Xử lý khi người dùng chuyển đổi giữa cỡ nhỏ (1 ô ly) và cỡ to (2 ô ly)
 * Cập nhật: fontSizeScale, grid, font, guideline
 */
function updateFontSizeMode() {
    const mode = document.getElementById('font-size-mode-select').value;
    const gridSelect = document.getElementById('grid-type-select');
    const fontSelect = document.getElementById('font-family-select');

    fontSizeScale = (mode === 'large') ? 2.0 : 1.0;

    if (mode === 'large') {
        gridSelect.value = '5';
        fontSelect.value = mapFontBetweenSizes(fontSelect.value, 'large');
    } else {
        gridSelect.value = '4';
        fontSelect.value = mapFontBetweenSizes(fontSelect.value, 'small');
    }

    applyGuideline(mode);
    autoCalibrate();
}

/**
 * Xử lý khi người dùng chọn font trực tiếp từ dropdown
 * Đồng bộ chế độ cỡ chữ (small/large) với font đang chọn
 */
function updateFontFamilySelect() {
    const fontVal = document.getElementById('font-family-select').value;
    const modeSelect = document.getElementById('font-size-mode-select');
    const is5Line = fontVal.includes('5 hàng');
    const mode = is5Line ? 'large' : 'small';

    modeSelect.value = mode;
    fontSizeScale = is5Line ? 2.0 : 1.0;
    applyGuideline(mode);
    autoCalibrate();
}
