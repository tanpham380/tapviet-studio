/**
 * input.js — Quản lý ô nhập liệu tương tác trên trang giấy
 * TapViet Studio
 * Phụ thuộc: state.js, utils.js, grid.js
 */

/**
 * Focus vào một dòng cụ thể — hiện floating input và định vị
 * @param {number} rowIndex — chỉ số dòng trong mảng lines
 * @param {number|null} cursorPos — vị trí con trỏ (tùy chọn)
 */
function focusRow(rowIndex, cursorPos = null) {
    activeRow = rowIndex;
    const cellSize = parseInt(sliderCellSize.value);
    const gridType = parseInt(document.getElementById('grid-type-select').value);

    // ★ Grid cố định như vở thật — không tự dãn hàng
    const blockSize = cellSize * gridType;
    const rowHeight = blockSize;
    const marginTop = cellSize * (gridType !== 0 ? gridType : 5);
    const isLandscape = document.getElementById('orientation-select').value === 'landscape';
    const pageHeight = isLandscape ? 794 : 1123;
    const gridHeight = pageHeight - marginTop - (cellSize * (gridType !== 0 ? gridType : 5));
    const linesPerPage = Math.floor(gridHeight / rowHeight);
    const pageIndex = Math.floor(activeRow / linesPerPage);

    while (lines.length <= activeRow) lines.push(" ");
    if (lines[activeRow] === "" || lines[activeRow] === undefined) lines[activeRow] = " ";

    floatingInput.value = lines[activeRow];
    floatingInput.style.display = 'block';

    const pageElements = document.querySelectorAll('.a4-page');
    const targetPageEl = pageElements[pageIndex];
    if (targetPageEl) {
        targetPageEl.appendChild(floatingInput);
        const previewContainer = document.getElementById('preview-area-container');
        if (previewContainer) {
            const pageRect = targetPageEl.getBoundingClientRect();
            const containerRect = previewContainer.getBoundingClientRect();
            if (pageRect.top < containerRect.top || pageRect.bottom > containerRect.bottom) {
                targetPageEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }
    positionInputAtRow(activeRow);
    floatingInput.focus();
    floatingInput.setSelectionRange(cursorPos !== null ? cursorPos : floatingInput.value.length, cursorPos !== null ? cursorPos : floatingInput.value.length);
}

/**
 * Định vị floating input overlay đúng vị trí dòng trong trang SVG
 * @param {number} rowIndex
 */
function positionInputAtRow(rowIndex) {
    if (rowIndex === null) return;
    const cellSize = parseInt(sliderCellSize.value);
    const gridType = parseInt(document.getElementById('grid-type-select').value);
    const fontSelect = document.getElementById('font-family-select').value;

    // ★ Grid cố định như vở thật — không tự dãn hàng
    const blockSize = cellSize * gridType;
    const rowHeight = blockSize;
    const effectiveCells = gridType !== 0 ? gridType : 5;
    const marginTop = cellSize * effectiveCells;
    const isLandscape = document.getElementById('orientation-select').value === 'landscape';
    const pageHeight = isLandscape ? 794 : 1123;
    const gridHeight = pageHeight - marginTop - (cellSize * effectiveCells);
    const linesPerPage = Math.floor(gridHeight / rowHeight);
    const lineIndexWithinPage = rowIndex % linesPerPage;
    const pos = calculatedRowPositions[lineIndexWithinPage];
    if (!pos) return;

    // ★ Dùng fontSizeScale cho font — grid không scale
    //   Hệ số nhân riêng của từng font (fonts-config.js)
    const fontSize = Math.round(cellSize * getFontMultiplier(fontSelect) * fontSizeScale);
    // Baseline = đỉnh dòng + blockSize (grid không scale)
    const baselineY = pos.top + blockSize;
    const inputTop = baselineY - fontSize;

    const showRedLine = document.getElementById('check-show-red-line').checked;
    const marginLeft = showRedLine ? (cellSize * 5) : 0;
    const marginRight = showRedLine ? (cellSize * 3) : (cellSize * 1);
    const pageWidth = isLandscape ? 1123 : 794;

    floatingInput.style.top = `${inputTop}px`;
    floatingInput.style.left = `${marginLeft}px`;
    floatingInput.style.height = `${fontSize}px`;
    floatingInput.style.width = `${pageWidth - marginLeft - marginRight}px`;
    floatingInput.style.fontFamily = `'${fontSelect}', cursive`;
    floatingInput.style.fontSize = `${fontSize}px`;
    floatingInput.style.lineHeight = `${fontSize}px`;
    const xPadInput = cellSize * 0.15;
    floatingInput.style.padding = `0 0 0 ${xPadInput}px`;
    floatingInput.style.margin = '0';
    floatingInput.style.border = 'none';
    floatingInput.style.boxSizing = 'border-box';
}

// ===== PROCESS FLOATING INPUT (dùng chung: input event + Telex) =====
/**
 * Xử lý nội dung hiện tại của floating input:
 * - Cập nhật lines[activeRow] với nội dung hiện tại
 * - Trong chế độ "câu": auto-wrap khi text vượt quá độ rộng trang
 * - Tái render grid + tái định vị input
 */
function processFloatingInput() {
    if (activeRow === null) return;
    const text = floatingInput.value;

    const fontSelect = document.getElementById('font-family-select').value;
    const cellSize = parseInt(sliderCellSize.value);

    // ★ Dùng fontSizeScale cho text width measurement
    //   Hệ số nhân riêng của từng font (fonts-config.js)
    const fontSize = Math.round(cellSize * getFontMultiplier(fontSelect) * fontSizeScale);

    const isLandscape = document.getElementById('orientation-select').value === 'landscape';
    const pageWidth = isLandscape ? 1123 : 794;
    const pageHeight = isLandscape ? 794 : 1123;
    const gridType = parseInt(document.getElementById('grid-type-select').value);
    // ★ Grid cố định như vở thật — không tự dãn hàng
    const blockSize = cellSize * gridType;
    const rowHeight = blockSize;
    const effectiveCells = gridType !== 0 ? gridType : 5;
    const marginTop = cellSize * effectiveCells;
    const gridHeight = pageHeight - marginTop - (cellSize * effectiveCells);
    const linesPerPage = Math.floor(gridHeight / rowHeight);
    const showRedLine = document.getElementById('check-show-red-line').checked;
    const marginLeft = showRedLine ? (cellSize * 5) : 0;
    const marginRight = showRedLine ? (cellSize * 3) : (cellSize * 1);
    const maxWidth = pageWidth - marginLeft - marginRight;
    const practiceMode = document.getElementById('practice-mode-select').value;

    if (practiceMode === 'sentence') {
        const textWidth = getTextWidth(text || '', `'${fontSelect}', cursive`, fontSize);
        if (textWidth > maxWidth && text.length > 1) {
            let wrapIndex = text.lastIndexOf(' ');
            if (wrapIndex === -1 || wrapIndex === 0) wrapIndex = text.length - 1;
            const currentText = text.substring(0, wrapIndex);
            const remainingText = text.substring(wrapIndex);
            lines[activeRow] = currentText;
            const nextRow = activeRow + 1;
            while (lines.length <= nextRow) lines.push(" ");
            const originalNextText = lines[nextRow] || '';
            const nextTextIndent = " " + remainingText.trim();
            lines[nextRow] = nextTextIndent + originalNextText.trim();
            updateGrid();
            focusRow(nextRow, nextTextIndent.length);
            return;
        }
    }

    lines[activeRow] = text;
    const savedRow = activeRow;
    const cursorPos = floatingInput.selectionStart;
    _isRebuilding = true;
    updateGrid();
    _isRebuilding = false;

    // Chỉ gắn lại input vào page — KHÔNG scroll (người dùng đã ở đúng page rồi)
    activeRow = savedRow;
    const pageIndex = Math.floor(activeRow / linesPerPage);
    const pageElements = document.querySelectorAll('.a4-page');
    const targetPageEl = pageElements[pageIndex];
    if (targetPageEl) {
        targetPageEl.appendChild(floatingInput);
    }
    positionInputAtRow(activeRow);
    floatingInput.style.display = 'block';
    floatingInput.focus();
    floatingInput.setSelectionRange(cursorPos, cursorPos);
}

// ===== IME COMPOSITION (bộ gõ hệ thống: macOS Telex, Unikey…) =====
/**
 * Theo dõi trạng thái soạn dấu (composition) của IME hệ điều hành.
 * Safari KHÔNG hỗ trợ e.isComposing trên sự kiện input → phải dùng
 * compositionstart/end để biết khi nào IME đang gõ dở dấu tiếng Việt.
 * Trong lúc composition: chỉ lưu nội dung, KHÔNG rebuild DOM / di chuyển
 * input (sẽ phá composition → mất dấu + gạch chân không biến mất).
 *
 * LƯU Ý QUAN TRỌNG: KHÔNG được preventDefault composition của IME hệ thống
 * (macOS Telex…). Chống lại IME sẽ khiến nó giữ text không commit →
 * gõ không hiện gì, phải nhấn Enter mới ra. Chỉ cần THEO DÕI trạng thái.
 */
let _imeComposing = false;

floatingInput.addEventListener('compositionstart', () => {
    _imeComposing = true;
});

floatingInput.addEventListener('compositionend', () => {
    _imeComposing = false;
    // Đảm bảo grid cập nhật text cuối cùng sau khi composition kết thúc
    setTimeout(() => {
        if (activeRow !== null && !_isRebuilding) processFloatingInput();
    }, 0);
});

floatingInput.addEventListener('input', (e) => {
    if (activeRow === null) return;
    const text = floatingInput.value;

    // ★ Bộ gõ tiếng Việt (Telex/VNI qua IME hệ điều hành):
    //   khi IME đang soạn dấu (composition), KHÔNG được rebuild DOM /
    //   di chuyển input — sẽ làm hỏng quá trình gõ dấu.
    //   Chỉ cập nhật nội dung + cập nhật NHANH text trên SVG tại chỗ
    //   (liveUpdateRowText không đụng input → vẫn an toàn với IME),
    //   chữ hiện ngay trên trang trong lúc đang gõ dở.
    if (e.isComposing || _imeComposing) {
        lines[activeRow] = text;
        liveUpdateRowText(activeRow);
        return;
    }

    processFloatingInput();
});

// ===== KEYBOARD NAVIGATION =====
/**
 * Điều hướng bàn phím trong floating input:
 * - Enter: xuống dòng mới
 * - Backspace ở đầu dòng: ghép với dòng trước
 * - ArrowUp/ArrowDown: chuyển dòng
 * - Escape: ẩn input
 */
floatingInput.addEventListener('keydown', (e) => {
    // ===== BỘ GÕ TELEX TÍCH HỢP (telex.js) =====
    if (telexEnabled) {
        // IME hệ thống (macOS Telex…) đang gõ → ĐỂ IME tự xử lý, không chặn.
        // (Chặn = IME giữ text không commit → gõ không hiện, phải Enter mới ra)
        if (e.isComposing || e.keyCode === 229) return;
        // Chữ cái → xử lý bằng engine Telex ngay trong app
        if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
            const r = telexProcessKey(floatingInput.value, floatingInput.selectionStart, e.key);
            if (r) {
                e.preventDefault();
                floatingInput.value = r.value;
                floatingInput.setSelectionRange(r.cursor, r.cursor);
                processFloatingInput();
                return;
            }
        }
        // Phím khác (space, dấu câu…) → reset trạng thái hủy Telex
        if (e.key.length === 1) telexSuppress = false;
    }

    // ★ Bộ gõ tiếng Việt hệ thống: bỏ qua toàn bộ xử lý phím khi IME đang soạn thảo
    //   (vd: macOS Telex dùng composition để tổ hợp dấu, phím Backspace/
    //   Enter trong lúc này là của IME, không phải của ứng dụng)
    if (e.isComposing || e.keyCode === 229) return;

    if (e.key === 'Enter') {
        e.preventDefault();
        const nextRow = activeRow + 1;
        while (lines.length <= nextRow) lines.push(" ");
        _isRebuilding = true;
        updateGrid();
        _isRebuilding = false;
        focusRow(nextRow);
    } else if (e.key === 'Backspace' && floatingInput.selectionStart === 0 && floatingInput.selectionEnd === 0) {
        if (activeRow > 0) {
            e.preventDefault();
            const prevRow = activeRow - 1;
            const prevText = lines[prevRow] || '';
            const currentText = lines[activeRow] || '';
            const mergePoint = prevText.length;
            lines[prevRow] = prevText + currentText.trim();
            for (let i = activeRow; i < lines.length - 1; i++) lines[i] = lines[i + 1] || ' ';
            lines[lines.length - 1] = ' ';
            _isRebuilding = true;
            updateGrid();
            _isRebuilding = false;
            focusRow(prevRow, mergePoint);
        }
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (activeRow - 1 >= 0) focusRow(activeRow - 1);
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextRow = activeRow + 1;
        while (lines.length <= nextRow) lines.push(" ");
        _isRebuilding = true;
        updateGrid();
        _isRebuilding = false;
        focusRow(nextRow);
    } else if (e.key === 'Escape') {
        floatingInput.blur();
    }
});

// ===== BLUR HANDLERS =====
/**
 * Ẩn input khi click ra ngoài vùng soạn thảo
 */
document.addEventListener('click', (e) => {
    if (e.target.closest('.interactive-row-overlay') || e.target === floatingInput) return;
    floatingInput.blur();
});

/**
 * Khi mất focus: ẩn input và clear activeRow
 * Trừ khi đang trong quá trình tái tạo DOM (_isRebuilding)
 */
floatingInput.addEventListener('blur', () => {
    if (_isRebuilding) return;
    floatingInput.style.display = 'none';
    activeRow = null;
});
