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
 *
 * Cơ chế scale:
 * - Chỉ thay đổi fontSizeScale (1.0 → 2.0)
 * - Grid type và font family KHÔNG tự động đổi — giữ nguyên lựa chọn của người dùng
 * - Thuật toán layout dùng scaleFactor = fontSizeScale để nhân blockSize và grid line spacing
 *
 * Thay đổi:
 * - fontSizeScale (nhân đôi font-size + blockSize)
 * - Slider line-gap: min + default value để tránh chồng nét khuyết
 */
function updateFontSizeMode() {
    const mode = document.getElementById('font-size-mode-select').value;
    fontSizeScale = (mode === 'large') ? 2.0 : 1.0;

    applyMinLineGap();
    applyGuideline(mode);
    autoCalibrate();
}

/**
 * Xử lý khi người dùng chọn font trực tiếp từ dropdown
 */
function updateFontFamilySelect() {
    applyMinLineGap();
    updateGrid();
    if (activeRow !== null) positionInputAtRow(activeRow);
}

/**
 * Cập nhật slider khoảng cách dòng theo cỡ chữ hiện tại
 * Gọi khi khởi tạo hoặc khi chuyển đổi cỡ chữ
 */
function applyMinLineGap() {
    const modeSelect = document.getElementById('font-size-mode-select');
    const isLarge = modeSelect.value === 'large';
    const slider = document.getElementById('slider-line-gap');

    slider.min = isLarge ? '4' : '1';
    const currentVal = parseInt(slider.value);
    const minDefault = isLarge ? 4 : 2;
    if (currentVal < minDefault) {
        slider.value = String(minDefault);
    }

    // Đồng bộ label hiển thị (vì set value programmatically không fire input event)
    valLineGap.textContent = `${slider.value} ô ly`;
}
