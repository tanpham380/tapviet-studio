/**
 * grid.js — Render ô ly và văn bản lên SVG
 * TapViet Studio
 * Phụ thuộc: state.js, fonts-config.js, utils.js, guideline.js, zoom.js, font.js
 */

// ===== MÀU & HELPERS CHUNG CHO VIỆC RENDER TEXT =====
const textColor = '#1e293b';  // Màu chữ mẫu
const traceColor = '#cbd5e1'; // Màu chữ tập đồ (xám nhạt slate-300)

/**
 * Tạo text attributes — nét đứt hoặc nét liền mờ cho chữ tập đồ
 */
function getTraceTextAttrs(modelColor, isTrace, traceIsDashed) {
    if (!isTrace) return `fill="${modelColor}"`;
    if (traceIsDashed) {
        return `fill="none" stroke="${traceColor}" stroke-dasharray="3,4" stroke-linecap="round"`;
    }
    return `fill="${traceColor}"`;
}

/**
 * Phân tích rowStyle → { isTrace, traceIsDashed, copiesAreTrace, copiesAreDashed }
 */
function parseRowStyle(rs) {
    if (rs === 'model-trace') return { isTrace: false, traceIsDashed: false, copiesAreTrace: true, copiesAreDashed: true };
    if (rs === 'model-trace-solid') return { isTrace: false, traceIsDashed: false, copiesAreTrace: true, copiesAreDashed: false };
    if (rs === 'model-empty') return { isTrace: false, traceIsDashed: false, copiesAreTrace: false, copiesAreDashed: false };
    if (rs === 'trace-all') return { isTrace: true, traceIsDashed: true, copiesAreTrace: true, copiesAreDashed: true };
    if (rs === 'trace-all-solid') return { isTrace: true, traceIsDashed: false, copiesAreTrace: true, copiesAreDashed: false };
    // solid-all
    return { isTrace: false, traceIsDashed: false, copiesAreTrace: false, copiesAreDashed: false };
}

/**
 * Tạo HTML text cho MỘT dòng (theo chế độ câu / chữ cái + rowStyle)
 * Dùng chung bởi updateGrid (build toàn trang) và liveUpdateRowText
 * (cập nhật tại chỗ trong lúc IME composition — không rebuild DOM)
 * @param {number} globalLineIdx — chỉ số dòng toàn cục
 * @param {object} geo — { cellSize, gridType, fontSelect, fontSize, xPadding,
 *   pageWidth, marginLeft, marginRight, marginTop, marginBottom, blockSize,
 *   rowHeight, linesPerPage, hOffset }
 * @returns {string} chuỗi HTML các <text> của dòng
 */
function buildRowTextHtml(globalLineIdx, geo) {
    const lineText = lines[globalLineIdx];
    const rowTop = geo.marginTop + (globalLineIdx % geo.linesPerPage) * geo.rowHeight;
    const rowBottom = rowTop + geo.blockSize;
    const baselineY = rowBottom;
    const textX = geo.marginLeft + geo.hOffset;
    let html = '';

    if (lineText !== undefined && lineText !== '') {
        const practiceMode = document.getElementById('practice-mode-select').value;
        const rowStyle = document.getElementById('row-style-select').value;
        const rowInfo = parseRowStyle(rowStyle);

        if (practiceMode === 'letter') {
            const firstNonSpaceIdx = lineText.search(/\S/);
            if (firstNonSpaceIdx !== -1) {
                const char = lineText.charAt(firstNonSpaceIdx);
                const leadingSpaces = firstNonSpaceIdx;
                const interval = parseInt(document.getElementById('letter-interval-select').value) || 5;
                const startCol = (geo.marginLeft > 0 ? 5 : 0) + leadingSpaces;
                const charWidth = getTextWidth(char, `'${geo.fontSelect}', cursive`, geo.fontSize);
                let col = startCol, count = 0;
                while (true) {
                    const x = col * geo.cellSize + geo.hOffset + geo.xPadding;
                    if (x + charWidth > geo.pageWidth - geo.marginRight) break;
                    const isFirst = (count === 0);
                    if (rowStyle === 'model-empty') { if (!isFirst) continue; }
                    const isTrace = rowInfo.isTrace || (!isFirst && rowInfo.copiesAreTrace);
                    const isDashed = rowInfo.isTrace ? rowInfo.traceIsDashed : (!isFirst && rowInfo.copiesAreDashed);
                    const textAttrs = getTraceTextAttrs(textColor, isTrace, isDashed);
                    html += `<text x="${x}" y="${baselineY}" xml:space="preserve" font-family="'${geo.fontSelect}', cursive" font-size="${geo.fontSize}" dominant-baseline="alphabetic" ${textAttrs}>${char}</text>`;
                    count++;
                    col += interval;
                }
            }
        } else {
            const fullWidth = getTextWidth(lineText || '', `'${geo.fontSelect}', cursive`, geo.fontSize);
            if (fullWidth === 0) return '';
            const modelX = textX + geo.xPadding;
            if (rowInfo.copiesAreTrace) {
                const firstAttrs = rowInfo.isTrace
                    ? getTraceTextAttrs(textColor, true, rowInfo.traceIsDashed)
                    : getTraceTextAttrs(textColor, false, false);
                const traceAttrs = getTraceTextAttrs(textColor, true, rowInfo.copiesAreDashed);
                const copyStep = Math.ceil(fullWidth / geo.cellSize) * geo.cellSize + (2 * geo.cellSize);
                html += `<text x="${modelX}" y="${baselineY}" xml:space="preserve" font-family="'${geo.fontSelect}', cursive" font-size="${geo.fontSize}" dominant-baseline="alphabetic" ${firstAttrs}>${lineText}</text>`;
                let copyIndex = 1;
                while (true) {
                    const x = textX + (copyStep * copyIndex) + geo.xPadding;
                    if (x + fullWidth > geo.pageWidth - geo.marginRight) break;
                    html += `<text x="${x}" y="${baselineY}" xml:space="preserve" font-family="'${geo.fontSelect}', cursive" font-size="${geo.fontSize}" dominant-baseline="alphabetic" ${traceAttrs}>${lineText}</text>`;
                    copyIndex++;
                }
            } else {
                const textAttrs = getTraceTextAttrs(textColor, rowInfo.isTrace, rowInfo.traceIsDashed);
                html += `<text x="${modelX}" y="${baselineY}" xml:space="preserve" font-family="'${geo.fontSelect}', cursive" font-size="${geo.fontSize}" dominant-baseline="alphabetic" ${textAttrs}>${lineText}</text>`;
            }
        }
    }
    return html;
}

/**
 * Cập nhật NHANH text của một dòng trên SVG tại chỗ — KHÔNG rebuild DOM,
 * KHÔNG di chuyển floating input.
 * Dùng trong lúc IME composition (macOS Telex…) để chữ hiện ngay khi gõ dở
 * mà vẫn không phá composition (input là thẻ HTML nằm ngoài <svg>).
 * @param {number} globalLineIdx
 */
function liveUpdateRowText(globalLineIdx) {
    if (globalLineIdx === null || globalLineIdx === undefined || globalLineIdx < 0) return;
    const cellSize = parseInt(sliderCellSize.value);
    const gridType = parseInt(document.getElementById('grid-type-select').value);
    const fontSelect = document.getElementById('font-family-select').value;
    const fontSize = Math.round(cellSize * getFontMultiplier(fontSelect) * fontSizeScale);
    const xPadding = cellSize * 0.15;
    const isLandscape = document.getElementById('orientation-select').value === 'landscape';
    const pageWidth = isLandscape ? 1123 : 794;
    const pageHeight = isLandscape ? 794 : 1123;
    const showRedLine = document.getElementById('check-show-red-line').checked;
    const marginLeft = showRedLine ? (cellSize * 5) : 0;
    const marginRight = showRedLine ? (cellSize * 3) : (cellSize * 1);
    const blockSize = cellSize * gridType;
    let rowHeight = blockSize;
    if (rowHeight === 0) rowHeight = fontSize * 1.6;
    const effectiveCells = gridType !== 0 ? gridType : 5;
    const marginTop = cellSize * effectiveCells;
    const marginBottom = cellSize * effectiveCells;
    const gridHeight = pageHeight - marginTop - marginBottom;
    const linesPerPage = Math.floor(gridHeight / rowHeight);
    const geo = { cellSize, gridType, fontSelect, fontSize, xPadding, pageWidth, marginLeft, marginRight, marginTop, marginBottom, blockSize, rowHeight, linesPerPage, hOffset: 0 };

    const pageIndex = Math.floor(globalLineIdx / geo.linesPerPage);
    const pageEl = document.querySelectorAll('.a4-page')[pageIndex];
    if (!pageEl) return;
    const svg = pageEl.querySelector('svg');
    if (!svg) return;

    let g = svg.querySelector(`g[data-row="${globalLineIdx}"]`);
    if (!g) {
        g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('data-row', globalLineIdx);
        svg.appendChild(g); // text nằm trên lưới (z-order tự nhiên)
    }
    g.innerHTML = buildRowTextHtml(globalLineIdx, geo);
}

/**
 * Hàm render TRUNG TÂM — vẽ lại toàn bộ các trang A4 dưới dạng SVG
 * Tính toán: kích thước ô, số dòng/trang, số trang, màu sắc, kiểu nét,
 * vẽ lưới ô ly + text + overlays tương tác
 * Được gọi lại mỗi khi thông số thay đổi
 */
function updateGrid() {
    const cellSize = parseInt(sliderCellSize.value);
    const gridType = parseInt(document.getElementById('grid-type-select').value);
    const colorName = document.getElementById('grid-color-select').value;
    const style = document.getElementById('grid-style-select').value;
    const fontSelect = document.getElementById('font-family-select').value;

    // ★ Áp dụng fontSizeScale để chữ to/nhỏ theo đúng tỷ lệ
    //   Dùng hệ số nhân RIÊNG của từng font (fonts-config.js) —
    //   font nối nét có thể cần multiplier khác để vừa ô ly
    const fontSize = Math.round(cellSize * getFontMultiplier(fontSelect) * fontSizeScale);
    const xPadding = cellSize * 0.15;

    // Màu chữ tập đồ dùng cho chữ mẫu + tập đồ và tập đồ toàn bộ
    const traceColor = '#cbd5e1';  // Xám nhạt (slate-300)

    const hOffset = 0;
    const textColor = '#1e293b';

    valCellSize.textContent = `${cellSize}px`;

    // Colors
    let majorColor = '#0066cc', minorColor = '#0066cc';
    let majorOpacity = 0.5, minorOpacity = 0.3;
    if (colorName === 'green') {
        majorColor = '#107c41'; minorColor = '#107c41'; majorOpacity = 0.55; minorOpacity = 0.3;
    } else if (colorName === 'purple') {
        majorColor = '#800080'; minorColor = '#800080'; majorOpacity = 0.5; minorOpacity = 0.28;
    } else if (colorName === 'gray') {
        majorColor = '#64748b'; minorColor = '#64748b'; majorOpacity = 0.5; minorOpacity = 0.25;
    } else if (colorName === 'black') {
        majorColor = '#1a1a1a'; minorColor = '#1a1a1a'; majorOpacity = 0.6; minorOpacity = 0.35;
    }

    let dashAttr = '1,2';
    if (style === 'dashed') dashAttr = '3,3';
    else if (style === 'solid') dashAttr = '';

    // ★ Grid cố định như vở thật — không tự dãn hàng
    //   font size ×2 → chữ "a" cao đúng 2 ô ly, grid giữ nguyên
    const blockSize = cellSize * gridType;
    let rowHeight = blockSize;
    // Khi không có ô ly (gridType=0): dùng mặc định theo font
    if (rowHeight === 0) {
        const fallbackFontSize = Math.round(cellSize * getFontMultiplier(fontSelect) * fontSizeScale);
        rowHeight = fallbackFontSize * 1.6;
    }

    const isLandscape = document.getElementById('orientation-select').value === 'landscape';
    const pageWidth = isLandscape ? 1123 : 794;
    const pageHeight = isLandscape ? 794 : 1123;

    // gridType = 0 (không ô ly): fallback margin 5 ô ly
    const effectiveCells = gridType !== 0 ? gridType : 5;
    const marginTop = cellSize * effectiveCells;
    const marginBottom = cellSize * effectiveCells;

    const showRedLine = document.getElementById('check-show-red-line').checked;
    const marginLeft = showRedLine ? (cellSize * 5) : 0;
    const marginRight = showRedLine ? (cellSize * 3) : (cellSize * 1);

    const gridHeight = pageHeight - marginTop - marginBottom;
    totalRowsCount = Math.floor(gridHeight / rowHeight);
    const linesPerPage = totalRowsCount;

    // Page count
    let lastNonEmptyLine = -1;
    for (let i = lines.length - 1; i >= 0; i--) {
        if (lines[i] !== undefined && lines[i] !== "" && lines[i] !== " ") {
            lastNonEmptyLine = i; break;
        }
    }
    const linesNeeded = lastNonEmptyLine + 1;
    let pageCount = Math.max(1, Math.ceil(linesNeeded / linesPerPage));
    const requiredLinesCount = pageCount * linesPerPage;
    while (lines.length < requiredLinesCount) lines.push(" ");
    if (lines[requiredLinesCount - 1] !== undefined && lines[requiredLinesCount - 1] !== "" && lines[requiredLinesCount - 1] !== " ") {
        pageCount++;
        while (lines.length < pageCount * linesPerPage) lines.push(" ");
    }
    while (pageCount > 1) {
        const startIdx = (pageCount - 1) * linesPerPage;
        let pageHasContent = false;
        for (let i = startIdx; i < startIdx + linesPerPage; i++) {
            if (lines[i] !== undefined && lines[i].trim() !== '') { pageHasContent = true; break; }
        }
        if (!pageHasContent) pageCount--;
        else break;
    }

    // Row positions
    calculatedRowPositions = [];
    for (let r = 0; r < linesPerPage; r++) {
        const rowTop = marginTop + r * rowHeight;
        calculatedRowPositions.push({ top: rowTop, height: rowHeight, rowHeight: rowHeight });
    }

    // Generate pages HTML
    let pagesHtml = '';
    const orientation = document.getElementById('orientation-select').value;

    for (let p = 0; p < pageCount; p++) {
        let svgHtml = '';
        if (showRedLine) {
            svgHtml += `<line x1="${marginLeft}" y1="${marginTop}" x2="${marginLeft}" y2="${pageHeight - marginBottom}" stroke="#ef4444" stroke-opacity="0.8" stroke-width="0.35mm" />`;
        }

        for (let r = 0; r < linesPerPage; r++) {
            const rowTop = marginTop + r * rowHeight;
            const rowBottom = rowTop + blockSize;

            if (gridType > 0) {
                for (let i = 0; i <= gridType; i++) {
                    const y = rowTop + i * cellSize;
                    const isMajor = (i === 0 || i === gridType);
                    svgHtml += `<line x1="0" y1="${y}" x2="${pageWidth}" y2="${y}" stroke="${isMajor ? majorColor : minorColor}" stroke-opacity="${isMajor ? majorOpacity : minorOpacity}" stroke-width="${isMajor ? "0.22mm" : "0.12mm"}" ${isMajor ? '' : `stroke-dasharray="${dashAttr}"`} />`;
                }
                const totalCols = Math.ceil(pageWidth / cellSize);
                for (let j = 0; j <= totalCols; j++) {
                    const x = j * cellSize;
                    const isMajor = (j % gridType === 0);
                    svgHtml += `<line x1="${x}" y1="${rowTop}" x2="${x}" y2="${rowBottom}" stroke="${isMajor ? majorColor : minorColor}" stroke-opacity="${isMajor ? majorOpacity : minorOpacity}" stroke-width="${isMajor ? "0.22mm" : "0.12mm"}" ${isMajor ? '' : `stroke-dasharray="${dashAttr}"`} />`;
                }
            }

            const globalLineIdx = p * linesPerPage + r;
            // Bọc text mỗi dòng trong <g data-row> để liveUpdateRowText
            // có thể cập nhật tại chỗ khi IME composition (không đụng input)
            svgHtml += `<g data-row="${globalLineIdx}">` + buildRowTextHtml(globalLineIdx, {
                cellSize, gridType, fontSelect, fontSize, xPadding,
                pageWidth, marginLeft, marginRight, marginTop, marginBottom,
                blockSize, rowHeight, linesPerPage, hOffset
            }) + `</g>`;
        }

        let overlaysHtml = '';
        const inputLeft = marginLeft;
        calculatedRowPositions.forEach((pos, idx) => {
            const globalIdx = p * linesPerPage + idx;
            overlaysHtml += `<div class="interactive-row-overlay" style="top: ${pos.top}px; left: ${inputLeft}px; width: ${pageWidth - inputLeft}px; height: ${pos.height}px;" data-global-index="${globalIdx}"></div>`;
        });

        pagesHtml += `<div class="a4-page ${orientation}" data-page-index="${p}" style="position: relative;"><div style="width: 100%; height: 100%;"><svg width="100%" height="100%" viewBox="0 0 ${pageWidth} ${pageHeight}" xmlns="http://www.w3.org/2000/svg" style="display: block;">${svgHtml}</svg></div>${overlaysHtml}</div>`;
    }

    if (floatingInput.parentElement && pagesContainer.contains(floatingInput)) {
        document.getElementById('preview-area-container').appendChild(floatingInput);
    }
    pagesContainer.innerHTML = pagesHtml;
    recalcAutoFit();

    document.querySelectorAll('.interactive-row-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            e.stopPropagation();
            focusRow(parseInt(overlay.dataset.globalIndex));
        });
    });
}

/**
 * Xử lý khi người dùng thay đổi loại ô ly (4 ô ly / 5 ô ly / 0)
 * 5 ô ly tạm ẩn — giữ logic để sau này bỏ ẩn là dùng được ngay
 */
function updateGridType() {
    const gridType = document.getElementById('grid-type-select').value;
    const fontSelect = document.getElementById('font-family-select');
    const currentFont = fontSelect.value;

    // ★ Map font theo lưới qua registry (fonts-config.js):
    //   - HP001: 4-hàng ↔ 5-hàng tự map, giữ nguyên kiểu chữ
    //   - Font nối nét chỉ có 1 bản → mapFontForGrid trả về chính nó
    //   KHÔNG thay đổi fontSizeScale hay font-size-mode (người dùng tự chọn cỡ chữ)
    const mapped = mapFontForGrid(currentFont, gridType);
    if (mapped !== currentFont) fontSelect.value = mapped;

    applyMinLineGap();
    autoCalibrate();
}

/**
 * Xử lý chuyển đổi chế độ luyện chữ (chữ rời / câu)
 */
/**
 * Xử lý chuyển đổi chế độ luyện chữ (chữ rời / câu)
 * Ở chế độ "chữ cái", hiển thị thêm dropdown khoảng cách lặp lại
 */
function updatePracticeMode() {
    const isLetter = document.getElementById('practice-mode-select').value === 'letter';
    document.getElementById('letter-interval-group').style.display = isLetter ? 'flex' : 'none';
    updateGrid();
}

/**
 * Tự động căn chỉnh: render lại grid + cập nhật input nếu đang active
 */
/**
 * Tự động căn chỉnh sau khi thay đổi thông số
 * Render lại grid + cập nhật vị trí input nếu đang active
 */
function autoCalibrate() {
    updateGrid();
    if (activeRow !== null) positionInputAtRow(activeRow);
}

/**
 * Cập nhật slider cellSize + tự động render lại (không cập nhật label lineGap)
 */
function updateSlidersAndCalibrate() {
    autoCalibrate();
}

/**
 * Cập nhật slider cellSize + render lại
 */
function updateSliders() {
    valCellSize.textContent = `${sliderCellSize.value}px`;
    updateGrid();
    if (activeRow !== null) positionInputAtRow(activeRow);
}

/**
 * Xử lý khi người dùng đổi khổ giấy (dọc/ngang)
 * Render lại grid + điều chỉnh auto-fit sau một frame
 */
function updateOrientation() {
    updateGrid();
    if (activeRow !== null) positionInputAtRow(activeRow);
    requestAnimationFrame(recalcAutoFit);
}
