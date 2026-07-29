/**
 * zoom.js — Thu phóng và tự động co khung nhìn
 * TapViet Studio
 * Phụ thuộc: state.js
 */

/**
 * Phóng to — tăng zoomLevel lên 0.1, tối đa 2.0
 */
function zoomIn() {
    zoomLevel = Math.min(2.0, +(zoomLevel + 0.1).toFixed(1));
    recalcAutoFit();
}

/**
 * Thu nhỏ — giảm zoomLevel xuống 0.1, tối thiểu 0.5
 */
function zoomOut() {
    zoomLevel = Math.max(0.5, +(zoomLevel - 0.1).toFixed(1));
    recalcAutoFit();
}

/**
 * Reset zoomLevel về 1.0 (100%)
 */
function resetZoom() {
    zoomLevel = 1.0;
    recalcAutoFit();
}

/**
 * Áp dụng tỷ lệ zoom hiện tại (kết hợp autoFitScale × zoomLevel) lên container
 * Cập nhật kích thước wrapper và hiển thị % zoom
 */
function applyZoom() {
    const container = document.getElementById('pages-container');
    const wrapper = document.getElementById('zoom-wrapper');
    const display = document.getElementById('zoom-level-display');
    if (!container || !wrapper) return;

    display.textContent = Math.round(zoomLevel * 100) + '%';
    const effectiveScale = +(autoFitScale * zoomLevel).toFixed(3);

    const firstPage = container.querySelector('.a4-page');
    if (firstPage) {
        const pageW = firstPage.offsetWidth;
        const pageH = firstPage.offsetHeight;
        const pageCount = container.querySelectorAll('.a4-page').length;
        const totalGap = (pageCount - 1) * 30;
        const totalH = pageCount * pageH + totalGap;

        container.style.transform = 'scale(' + effectiveScale + ')';
        container.style.transformOrigin = 'top center';

        wrapper.style.width = Math.ceil(pageW * effectiveScale) + 'px';
        wrapper.style.height = Math.ceil(totalH * effectiveScale) + 'px';
    } else {
        container.style.transform = 'scale(' + effectiveScale + ')';
        container.style.transformOrigin = 'top center';
        wrapper.style.width = '';
        wrapper.style.height = '';
    }
}

/**
 * Tính toán autoFitScale để vừa khung preview
 * Tự động thu nhỏ nếu trang A4 rộng hơn vùng hiển thị
 */
function recalcAutoFit() {
    const previewArea = document.getElementById('preview-area-container');
    const firstPage = document.querySelector('.a4-page');
    if (!previewArea || !firstPage) {
        autoFitScale = 1.0;
        applyZoom();
        return;
    }

    const wrapper = document.getElementById('preview-wrapper');
    const wrapperStyle = wrapper ? window.getComputedStyle(wrapper) : null;
    const padLeft = wrapperStyle ? parseFloat(wrapperStyle.paddingLeft) : 24;
    const padRight = wrapperStyle ? parseFloat(wrapperStyle.paddingRight) : 24;
    const availableWidth = previewArea.clientWidth - padLeft - padRight;

    const naturalWidth = firstPage.offsetWidth;

    if (naturalWidth > availableWidth && naturalWidth > 0) {
        autoFitScale = +(availableWidth / naturalWidth).toFixed(3);
    } else {
        autoFitScale = 1.0;
    }

    applyZoom();
}

// ===== AUTO-FIT KHI THAY ĐỔI KÍCH THƯỚC =====
window.addEventListener('resize', recalcAutoFit);

let _fitRecalcPending = false;
const previewAreaObserver = new ResizeObserver(() => {
    if (!_fitRecalcPending) {
        _fitRecalcPending = true;
        requestAnimationFrame(() => {
            _fitRecalcPending = false;
            recalcAutoFit();
        });
    }
});
const previewAreaEl = document.getElementById('preview-area-container');
if (previewAreaEl) previewAreaObserver.observe(previewAreaEl);
