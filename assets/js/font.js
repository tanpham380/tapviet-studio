/**
 * font.js — Quản lý font chữ và chế độ cỡ chữ
 * TapViet Studio
 * Phụ thuộc: state.js, fonts-config.js, utils.js, guideline.js, grid.js (autoCalibrate)
 *
 * ★ Mọi thông tin font (tên, file, hệ số nhân, nét nối, map 4↔5 hàng)
 *   được khai báo tập trung trong fonts-config.js → FONT_REGISTRY.
 */

/**
 * Tải trước tất cả font đã đăng ký để tránh layout shift
 */
async function loadAllFonts() {
    const fonts = Object.keys(FONT_REGISTRY);
    await Promise.allSettled(fonts.map(f => document.fonts.load(`12px "${f}"`)));
}

/**
 * Xử lý khi người dùng chuyển đổi giữa cỡ nhỏ (1 ô ly) và cỡ to (2 ô ly)
 *
 * Cơ chế scale:
 * - Chỉ thay đổi fontSizeScale (1.0 → 2.0)
 * - Grid type và font family KHÔNG tự động đổi — giữ nguyên lựa chọn của người dùng
 * - Thuật toán layout dùng scaleFactor = fontSizeScale để nhân blockSize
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
 * - Font có hasOwnGrid (glyph tự kẻ sẵn ô ly, vd: UNITapviet_5_ly):
 *   tự chuyển lưới sang "Không hiện ô ly" (grid=0) để tránh trùng kẻ
 * - Font thường: giữ nguyên lưới người dùng đang chọn
 */
function updateFontFamilySelect() {
    const fontSelect = document.getElementById('font-family-select').value;
    const gridSelect = document.getElementById('grid-type-select');

    if (fontHasOwnGrid(fontSelect)) {
        if (gridSelect.value !== '0') gridSelect.value = '0';
    } else if (gridSelect.value === '0' && gridSelect.querySelector('option[value="4"]')) {
        // Font không tự kẻ ô ly → quay lại lưới mặc định (4 ô ly) nếu đang ở "Không hiện ô ly"
        gridSelect.value = '4';
    }

    applyMinLineGap();
    updateGrid();
    if (activeRow !== null) positionInputAtRow(activeRow);
}

/**
 * Khoảng cách hàng đã bỏ — hàm này giữ để tương thích
 */
function applyMinLineGap() {
    // Không còn xử lý khoảng cách dòng
}
