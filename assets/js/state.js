/**
 * state.js — Biến toàn cục và tham chiếu DOM
 * TapViet Studio
 */

// ===== DOM REFERENCES =====
const pagesContainer = document.getElementById('pages-container');
const floatingInput = document.getElementById('floating-input');

const sliderCellSize = document.getElementById('slider-cell-size');
const sliderLineGap = document.getElementById('slider-line-gap');
const valCellSize = document.getElementById('val-cell-size');
const valLineGap = document.getElementById('val-line-gap');

// ===== GLOBAL STATE =====
/** Hệ số nhân giữa kích thước ô ly và cỡ chữ (font-size) — giữ nguyên 2.9 để font không quá to, tránh chèn ép khoảng cách dòng */
const fontMultiplier = 2.9;

/** Tỷ lệ phóng to chữ: 1.0 = cỡ nhỏ (1 ô ly), 2.0 = cỡ to (2 ô ly) */
let fontSizeScale = 1.0;

/** Mức zoom người dùng chọn (0.5 – 2.0) */
let zoomLevel = 1.0;

/** Tự động co để vừa khung preview */
let autoFitScale = 1.0;

/** Mảng nội dung từng dòng — mỗi phần tử là một chuỗi ký tự */
let lines = [
    " ", " ", " ", " ", " ", " ", " ", " ", " ", " ",
    " ", " ", " ", " ", " ", " ", " ", " ", " ", " ", " "
];

/** Chỉ số dòng đang active (được focus) */
let activeRow = null;

/** Tổng số dòng trên một trang — tính lại mỗi lần render */
let totalRowsCount = 0;

/** Vị trí (top, height, rowHeight) của từng dòng trong trang hiện tại */
let calculatedRowPositions = [];

/** Cờ chặn sự kiện blur khi đang tái tạo DOM */
let _isRebuilding = false;

/**
 * Khoảng cách dòng tối thiểu (ô ly) để tránh nét khuyết chồng lên nhau
 * - Cỡ nhỏ (fontSizeScale=1.0): min 1 ô ly
 * - Cỡ to   (fontSizeScale=2.0): min 4 ô ly (nét khuyết dài 8-10 ô ly)
 */
function getMinLineGapCells() {
    return fontSizeScale >= 2.0 ? 4 : 1;
}
