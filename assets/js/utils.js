/**
 * utils.js — Hàm tiện ích dùng chung
 * TapViet Studio
 */

/**
 * Đo độ rộng của text với font cụ thể bằng SVG
 * @param {string} text
 * @param {string} font — giá trị font-family
 * @param {number} size — cỡ chữ (px)
 * @returns {number} độ rộng tính bằng pixel
 */
function getTextWidth(text, font, size) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const textNode = document.createElementNS("http://www.w3.org/2000/svg", "text");
    textNode.style.fontFamily = font;
    textNode.style.fontSize = size + "px";
    textNode.textContent = text;
    svg.appendChild(textNode);
    document.body.appendChild(svg);
    const width = textNode.getComputedTextLength();
    document.body.removeChild(svg);
    return width;
}
