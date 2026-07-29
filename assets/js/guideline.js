/**
 * guideline.js — Nội dung hướng dẫn chiều cao chữ theo cỡ
 * TapViet Studio
 * Trả về nội dung HTML cho sidebar guideline dựa trên chế độ cỡ chữ.
 */

/**
 * Lấy nội dung guideline theo cỡ chữ
 * @param {'small'|'large'} sizeMode
 * @returns {{ badge: string, html: string }}
 */
function getGuidelineContent(sizeMode) {
    if (sizeMode === 'large') {
        return {
            badge: 'Cỡ chữ to (2 ô ly) — HK1 lớp 1',
            html: '• <strong>Nhân đôi tỷ lệ cỡ nhỏ</strong> — font-size ×2 trên cùng lưới 4 ô ly<br>' +
                  '• <strong>Cao 2 ô ly</strong>: a, ă, â, c, e, ê, i, m, n, o, ô, ơ, u, ư, v, x (chữ cơ bản)<br>' +
                  '• <strong>Cao 2.25 ô ly</strong>: r, s<br>' +
                  '• <strong>Cao 3 ô ly</strong>: t<br>' +
                  '• <strong>Cao 4 ô ly</strong>: d, đ, p, q<br>' +
                  '• <strong>Cao 5 ô ly</strong>: b, g, h, k, l, y (nét khuyết)'
        };
    }
    return {
        badge: 'Cỡ chữ nhỏ (1 ô ly) — HK2 lớp 1 → lớp 5',
        html: '• <strong>Cao 1 ô ly</strong>: a, ă, â, o, ô, ơ, e, ê, i, u, ư, c, n, m, v, x<br>' +
              '• <strong>Cao 1.25 ô ly</strong>: r, s<br>' +
              '• <strong>Cao 1.5 ô ly</strong>: t<br>' +
              '• <strong>Cao 2 ô ly</strong>: d, đ, p, q (và chữ số 0-9)<br>' +
              '• <strong>Cao 2.5 ô ly</strong>: b, g, h, k, l, y (nét khuyết)<br>' +
              '• <strong>Chữ hoa</strong>: Cao 2.5 ô ly (Y, G hoa cao 4 ô ly)'
    };
}

/**
 * Cập nhật sidebar guideline theo sizeMode
 * @param {'small'|'large'} sizeMode
 */
function applyGuideline(sizeMode) {
    const { badge, html } = getGuidelineContent(sizeMode);
    document.getElementById('guideline-badge-size').textContent = badge;
    document.getElementById('guideline-size-detail').innerHTML = html;
}
