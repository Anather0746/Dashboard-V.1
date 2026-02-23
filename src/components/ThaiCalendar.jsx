import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * ThaiCalendar — ปฏิทินภาษาไทย ปี พ.ศ.
 */
function ThaiCalendar({ selectedDate, onSelect, onClose }) {
    const months = [
        'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
        'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ]
    const days = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']

    const current = useMemo(() => {
        const d = selectedDate ? new Date(selectedDate) : new Date()
        return isNaN(d) ? new Date() : d
    }, [selectedDate])

    const [viewDate, setViewDate] = useState(new Date(current.getFullYear(), current.getMonth(), 1))

    const viewMonth = viewDate.getMonth()
    const viewYear = viewDate.getFullYear()

    // สร้างตารางวันที่
    const calendarDays = useMemo(() => {
        const firstDay = new Date(viewYear, viewMonth, 1).getDay()
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
        const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate()

        const calendar = []

        // วันที่จากเดือนก่อนหน้า
        for (let i = firstDay - 1; i >= 0; i--) {
            calendar.push({
                day: daysInPrevMonth - i,
                month: viewMonth - 1,
                year: viewYear,
                isCurrentMonth: false
            })
        }

        // วันที่ในเดือนปัจจุบัน
        for (let i = 1; i <= daysInMonth; i++) {
            calendar.push({
                day: i,
                month: viewMonth,
                year: viewYear,
                isCurrentMonth: true
            })
        }

        // วันที่จากเดือนถัดไป (ให้ครบ 42 ช่อง/6 สัปดาห์)
        const totalSlots = 42
        const remaining = totalSlots - calendar.length
        for (let i = 1; i <= remaining; i++) {
            calendar.push({
                day: i,
                month: viewMonth + 1,
                year: viewYear,
                isCurrentMonth: false
            })
        }

        return calendar
    }, [viewMonth, viewYear])

    const changeMonth = (offset) => {
        setViewDate(new Date(viewYear, viewMonth + offset, 1))
    }

    const isToday = (d, m, y) => {
        const today = new Date()
        return d === today.getDate() && m === today.getMonth() && y === today.getFullYear()
    }

    const isSelected = (d, m, y) => {
        if (!selectedDate) return false
        const sel = new Date(selectedDate)
        return d === sel.getDate() && m === sel.getMonth() && y === sel.getFullYear()
    }

    const handleSelectDay = (dayObj) => {
        const date = new Date(dayObj.year, dayObj.month, dayObj.day)
        // Format ISO date structure YYYY-MM-DD (ค.ศ. เสมอเพื่อเข้า Database)
        const monthStr = String(date.getMonth() + 1).padStart(2, '0')
        const dayStr = String(date.getDate()).padStart(2, '0')
        const isoValue = `${date.getFullYear()}-${monthStr}-${dayStr}`
        onSelect(isoValue)
        onClose()
    }

    return (
        <div className="thai-calendar">
            <div className="thai-calendar-header">
                <button className="calendar-nav-btn" onClick={() => changeMonth(-1)}>
                    <ChevronLeft size={18} />
                </button>
                <div className="calendar-title">
                    {months[viewMonth]} {viewYear + 543}
                </div>
                <button className="calendar-nav-btn" onClick={() => changeMonth(1)}>
                    <ChevronRight size={18} />
                </button>
            </div>

            <div className="thai-calendar-grid">
                {days.map(d => (
                    <div key={d} className="calendar-weekday">{d}</div>
                ))}
                {calendarDays.map((dateObj, idx) => (
                    <div
                        key={idx}
                        className={`calendar-day 
                            ${!dateObj.isCurrentMonth ? 'other-month' : ''} 
                            ${isToday(dateObj.day, dateObj.month, dateObj.year) ? 'today' : ''}
                            ${isSelected(dateObj.day, dateObj.month, dateObj.year) ? 'selected' : ''}
                        `}
                        onClick={() => handleSelectDay(dateObj)}
                    >
                        {dateObj.day}
                    </div>
                ))}
            </div>

            <div className="thai-calendar-footer">
                <button className="btn-today" onClick={() => {
                    const today = new Date()
                    const monthStr = String(today.getMonth() + 1).padStart(2, '0')
                    const dayStr = String(today.getDate()).padStart(2, '0')
                    onSelect(`${today.getFullYear()}-${monthStr}-${dayStr}`)
                    onClose()
                }}>
                    วันนี้
                </button>
                <button className="btn-clear" onClick={() => {
                    onSelect('')
                    onClose()
                }}>
                    ล้างค่า
                </button>
            </div>
        </div>
    )
}

export default ThaiCalendar
