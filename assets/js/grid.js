/**
 * grid.js — Render ô ly và văn bản lên SVG
 * TapViet Studio
 * Phụ thuộc: state.js, utils.js, guideline.js, zoom.js, font.js (mapFontBetweenSizes)
 */

/**
 * Hàm render TRUNG TÂM — vẽ lại toàn bộ các trang A4 dưới dạng SVG
 * Tính toán: kích thước ô, số dòng/trang, số trang, màu sắc, kiểu nét,
 * vẽ lưới ô ly + text + overlays tương tác
 * Được gọi lại mỗi khi thông số thay đổi
 */
function updateGrid() {
    const cellSize = parseInt(sliderCellSize.value);
    const gridType = parseInt(document.getElementById('grid-type-select').value);
    const lineGapCells = parseInt(sliderLineGap.value);
    const colorName = document.getElementById('grid-color-select').value;
    const style = document.getElementById('grid-style-select').value;
    const fontSelect = document.getElementById('font-family-select').value;

    // ★ Áp dụng fontSizeScale để chữ to/nhỏ theo đúng tỷ lệ
    const fontSize = Math.round(cellSize * fontMultiplier * fontSizeScale);
    const xPadding = cellSize * 0.15;

    // Màu chữ tập đồ (nét liền mờ) dùng cho chữ mẫu + tập đồ và tập đồ toàn bộ
    const traceColor = '#cbd5e1';  // Xám nhạt (slate-300) — thay thế stroke-dasharray vốn gây vỡ nét trên font outline

    const hOffset = 0;
    const textColor = '#1e293b';

    valCellSize.textContent = `${cellSize}px`;
    valLineGap.textContent = `${lineGapCells} ô ly`;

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

    // ★ Scale factor: 1.0 cho cỡ nhỏ, 2.0 cho cỡ to — nhân vào blockSize và grid line spacing
    const scaleFactor = fontSizeScale;

    // Geometry
    const blockSize = cellSize * gridType * scaleFactor;
    // ★ Chặn gap tối thiểu để nét khuyết không chồng lên nhau
    const minGap = getMinLineGapCells();
    const effectiveGap = Math.max(lineGapCells, minGap);
    const gapSize = cellSize * effectiveGap;
    let rowHeight = blockSize + gapSize;
    // Khi không có ô ly (gridType=0) và không có gap: dùng mặc định theo font
    if (rowHeight === 0) {
        const fallbackFontSize = Math.round(cellSize * fontMultiplier * fontSizeScale);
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
                    const y = rowTop + i * cellSize * scaleFactor;
                    const isMajor = (i === 0 || i === gridType);
                    svgHtml += `<line x1="0" y1="${y}" x2="${pageWidth}" y2="${y}" stroke="${isMajor ? majorColor : minorColor}" stroke-opacity="${isMajor ? majorOpacity : minorOpacity}" stroke-width="${isMajor ? "0.22mm" : "0.12mm"}" ${isMajor ? '' : `stroke-dasharray="${dashAttr}"`} />`;
                }
                const totalCols = Math.ceil(pageWidth / (cellSize * scaleFactor));
                for (let j = 0; j <= totalCols; j++) {
                    // Cột dọc scale theo scaleFactor để ô ly vuông
                    const x = j * cellSize * scaleFactor;
                    const isMajor = (j % gridType === 0);
                    svgHtml += `<line x1="${x}" y1="${rowTop}" x2="${x}" y2="${rowBottom}" stroke="${isMajor ? majorColor : minorColor}" stroke-opacity="${isMajor ? majorOpacity : minorOpacity}" stroke-width="${isMajor ? "0.22mm" : "0.12mm"}" ${isMajor ? '' : `stroke-dasharray="${dashAttr}"`} />`;
                }
            }

            const globalLineIdx = p * linesPerPage + r;
            const lineText = lines[globalLineIdx];
            const baselineY = rowBottom;
            const textX = marginLeft + hOffset;

            if (lineText !== undefined && lineText !== '') {
                const practiceMode = document.getElementById('practice-mode-select').value;
                const rowStyle = document.getElementById('row-style-select').value;

                if (practiceMode === 'letter') {
                    const firstNonSpaceIdx = lineText.search(/\S/);
                    if (firstNonSpaceIdx !== -1) {
                        const char = lineText.charAt(firstNonSpaceIdx);
                        const leadingSpaces = firstNonSpaceIdx;
                        const interval = parseInt(document.getElementById('letter-interval-select').value) || 5;
                        const startCol = (showRedLine ? 5 : 0) + leadingSpaces;
                        const charWidth = getTextWidth(char, `'${fontSelect}', cursive`, fontSize);
                        let col = startCol, count = 0;
                        while (true) {
                            const x = col * cellSize + hOffset + xPadding;
                            if (x + charWidth > pageWidth - marginRight) break;
                            const isFirst = (count === 0);
                            let textAttrs = `fill="${textColor}"`;
                            if (rowStyle === 'model-empty') { if (!isFirst) continue; }
                            else if (rowStyle === 'model-trace') {
                                // Bản sao tập đồ: dùng nét liền mờ (không stroke-dasharray — font outline bị vỡ)
                                if (!isFirst) textAttrs = `fill="${traceColor}"`;
                            } else if (rowStyle === 'trace-all') {
                                // Toàn bộ dòng tập đồ: nét liền mờ
                                textAttrs = `fill="${traceColor}"`;
                            }
                            svgHtml += `<text x="${x}" y="${baselineY}" xml:space="preserve" font-family="'${fontSelect}', cursive" font-size="${fontSize}" dominant-baseline="alphabetic" ${textAttrs}>${char}</text>`;
                            count++;
                            col += interval;
                        }
                    }
                } else {
                    const fullWidth = getTextWidth(lineText || '', `'${fontSelect}', cursive`, fontSize);
                    if (fullWidth === 0) continue;
                    const modelX = textX + xPadding;
                    if (rowStyle === 'model-trace') {
                        const modelAttrs = `fill="${textColor}"`;
                        const traceAttrs = `fill="${traceColor}"`;  // Nét liền mờ cho bản sao tập đồ
                        const copyStep = Math.ceil(fullWidth / cellSize) * cellSize + (2 * cellSize);
                        svgHtml += `<text x="${modelX}" y="${baselineY}" xml:space="preserve" font-family="'${fontSelect}', cursive" font-size="${fontSize}" dominant-baseline="alphabetic" ${modelAttrs}>${lineText}</text>`;
                        let copyIndex = 1;
                        while (true) {
                            const x = textX + (copyStep * copyIndex) + xPadding;
                            if (x + fullWidth > pageWidth - marginRight) break;
                            svgHtml += `<text x="${x}" y="${baselineY}" xml:space="preserve" font-family="'${fontSelect}', cursive" font-size="${fontSize}" dominant-baseline="alphabetic" ${traceAttrs}>${lineText}</text>`;
                            copyIndex++;
                        }
                    } else {
                        let textAttrs = `fill="${textColor}"`;
                        if (rowStyle === 'trace-all') textAttrs = `fill="${traceColor}"`;  // Nét liền mờ
                        svgHtml += `<text x="${modelX}" y="${baselineY}" xml:space="preserve" font-family="'${fontSelect}', cursive" font-size="${fontSize}" dominant-baseline="alphabetic" ${textAttrs}>${lineText}</text>`;
                    }
                }
            }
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

    const is4LineFont = currentFont.includes('4 hàng') || currentFont.includes('4 hang') ||
                        currentFont.includes('HP001 TD');

    // Khi đổi loại lưới, chỉ map font giữa 4-hàng ↔ 5-hàng
    // KHÔNG thay đổi fontSizeScale hay font-size-mode (người dùng tự chọn cỡ chữ)
    if (gridType === "5") {
        if (is4LineFont) fontSelect.value = mapFontBetweenSizes(currentFont, 'large');
    } else if (gridType === "4") {
        if (!is4LineFont) fontSelect.value = mapFontBetweenSizes(currentFont, 'small');
    }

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
 * Cập nhật slider cellSize + slider lineGap + render lại
 * Khác với updateSlidersAndCalibrate — cập nhật cả label dòng cách
 */
function updateSliders() {
    valCellSize.textContent = `${sliderCellSize.value}px`;
    valLineGap.textContent = `${sliderLineGap.value} ô ly`;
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
