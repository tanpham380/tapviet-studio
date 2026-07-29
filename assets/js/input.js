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
    const lineGapCells = parseInt(sliderLineGap.value);

    // ★ Scale factor cho cỡ to: blockSize = cellSize × gridType × 2
    const blockSize = cellSize * gridType * fontSizeScale;
    // ★ Chặn gap tối thiểu
    const minGap = getMinLineGapCells();
    const effectiveGap = Math.max(lineGapCells, minGap);
    const gapSize = cellSize * effectiveGap;
    const rowHeight = blockSize + gapSize;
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
    const lineGapCells = parseInt(sliderLineGap.value);

    // ★ Scale factor cho cỡ to: blockSize = cellSize × gridType × 2
    const blockSize = cellSize * gridType * fontSizeScale;
    // ★ Chặn gap tối thiểu
    const minGap = getMinLineGapCells();
    const effectiveGap = Math.max(lineGapCells, minGap);
    const gapSize = cellSize * effectiveGap;
    const rowHeight = blockSize + gapSize;
    const effectiveCells = gridType !== 0 ? gridType : 5;
    const marginTop = cellSize * effectiveCells;
    const isLandscape = document.getElementById('orientation-select').value === 'landscape';
    const pageHeight = isLandscape ? 794 : 1123;
    const gridHeight = pageHeight - marginTop - (cellSize * effectiveCells);
    const linesPerPage = Math.floor(gridHeight / rowHeight);
    const lineIndexWithinPage = rowIndex % linesPerPage;
    const pos = calculatedRowPositions[lineIndexWithinPage];
    if (!pos) return;

    // ★ Dùng fontSizeScale cho input overlay
    const fontSize = Math.round(cellSize * fontMultiplier * fontSizeScale);
    // Baseline = đỉnh dòng + blockSize đã scale
    const baselineY = pos.top + (cellSize * gridType * fontSizeScale);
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

// ===== INPUT EVENT — REAL-TIME TYPING =====
/**
 * Xử lý gõ phím real-time:
 * - Cập nhật lines[activeRow] với nội dung hiện tại
 * - Trong chế độ "câu": auto-wrap khi text vượt quá độ rộng trang
 * - Tái render grid + tái định vị input sau mỗi lần gõ
 */
floatingInput.addEventListener('input', () => {
    if (activeRow === null) return;
    const text = floatingInput.value;
    const fontSelect = document.getElementById('font-family-select').value;
    const cellSize = parseInt(sliderCellSize.value);

    // ★ Dùng fontSizeScale cho text width measurement
    const fontSize = Math.round(cellSize * fontMultiplier * fontSizeScale);

    const isLandscape = document.getElementById('orientation-select').value === 'landscape';
    const pageWidth = isLandscape ? 1123 : 794;
    const pageHeight = isLandscape ? 794 : 1123;
    const gridType = parseInt(document.getElementById('grid-type-select').value);
    const lineGapCells = parseInt(sliderLineGap.value);
    // ★ Scale factor cho cỡ to: blockSize = cellSize × gridType × 2
    const blockSize = cellSize * gridType * fontSizeScale;
    // ★ Chặn gap tối thiểu
    const minGap = getMinLineGapCells();
    const effectiveGap = Math.max(lineGapCells, minGap);
    const gapSize = cellSize * effectiveGap;
    const rowHeight = blockSize + gapSize;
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
