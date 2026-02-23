/**
 * Date Utilities — ใช้ปี พ.ศ. ทั่วทั้งระบบ
 * ทุกฟังก์ชันแสดงผลเป็นปี พ.ศ. (ค.ศ. + 543)
 * แต่เก็บข้อมูลในฐานข้อมูลเป็น ค.ศ. (ISO standard)
 */

/**
 * แปลงวันที่เป็นรูปแบบ dd/mm/yyyy (พ.ศ.)
 * @param {string|Date} dateStr - วันที่ (ISO string หรือ Date object)
 * @returns {string} เช่น "23/02/2569"
 */
export function formatDateBE(dateStr) {
    if (!dateStr) return '-'
    const d = new Date(dateStr)
    if (isNaN(d)) return '-'
    const day = String(d.getDate()).padStart(2, '0')
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const yearBE = d.getFullYear() + 543
    return `${day}/${month}/${yearBE}`
}

/**
 * แปลงวันที่เป็นรูปแบบ dd เดือน yyyy (พ.ศ.) — ภาษาไทย
 * @param {string|Date} dateStr
 * @returns {string} เช่น "23 ก.พ. 2569"
 */
export function formatDateLongBE(dateStr) {
    if (!dateStr) return '-'
    const d = new Date(dateStr)
    if (isNaN(d)) return '-'
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
    const day = d.getDate()
    const month = months[d.getMonth()]
    const yearBE = d.getFullYear() + 543
    return `${day} ${month} ${yearBE}`
}

/**
 * ดึงปี พ.ศ. ปัจจุบัน
 * @returns {number} เช่น 2569
 */
export function getCurrentYearBE() {
    return new Date().getFullYear() + 543
}

/**
 * ดึงปี พ.ศ. จาก Date
 * @param {Date} date
 * @returns {number}
 */
export function getYearBE(date) {
    return (date || new Date()).getFullYear() + 543
}

/**
 * สร้าง prefix สำหรับเลขเอกสาร เช่น "PO256902"
 * @param {string} prefix - เช่น "PO", "GR"
 * @param {Date} date
 * @returns {string}
 */
export function generateDocPrefix(prefix, date) {
    const d = date || new Date()
    const yearBE = d.getFullYear() + 543
    const month = String(d.getMonth() + 1).padStart(2, '0')
    return `${prefix}${yearBE}${month}`
}

/**
 * Format ตัวเลขเป็นสกุลเงินไทย
 * @param {number} amount
 * @returns {string} เช่น "12,840.00"
 */
export function formatCurrency(amount) {
    return new Intl.NumberFormat('th-TH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount || 0)
}
