import { useState, useRef, useEffect } from 'react'
import { Calendar as CalendarIcon } from 'lucide-react'
import ThaiCalendar from './ThaiCalendar'

/**
 * ThaiDateInput — ช่องกรอกวันที่แบบ พ.ศ.
 * แสดงผลเป็น dd/mm/yyyy (พ.ศ.) แต่เก็บค่าเป็น ISO date (ค.ศ.)
 * ใช้ custom calendar แทน browser native pick
 */
function ThaiDateInput({ value, onChange, placeholder, className }) {
    const [isOpen, setIsOpen] = useState(false)
    const containerRef = useRef(null)

    // แปลง ISO date (ค.ศ.) → แสดงผลเป็น dd/mm/yyyy (พ.ศ.) สำหรับช่อง Input
    const displayValue = (() => {
        if (!value) return ''
        const d = new Date(value)
        if (isNaN(d)) return ''
        const day = String(d.getDate()).padStart(2, '0')
        const month = String(d.getMonth() + 1).padStart(2, '0')
        const yearBE = d.getFullYear() + 543
        return `${day}/${month}/${yearBE}`
    })()

    // ปิดปฏิทินเมื่อคลิกนอกพื้นที่
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <div className={`thai-date-input-wrapper ${className || ''}`} ref={containerRef}>
            <div className="thai-date-input" onClick={() => setIsOpen(!isOpen)}>
                <input
                    type="text"
                    className="form-control thai-date-display"
                    value={displayValue}
                    placeholder={placeholder || 'วว/ดด/ปปปป (พ.ศ.)'}
                    readOnly
                />
                <button type="button" className="thai-date-btn">
                    <CalendarIcon size={14} />
                </button>
            </div>

            {isOpen && (
                <div className="thai-calendar-popup">
                    <ThaiCalendar
                        selectedDate={value}
                        onSelect={onChange}
                        onClose={() => setIsOpen(false)}
                    />
                </div>
            )}
        </div>
    )
}

export default ThaiDateInput
