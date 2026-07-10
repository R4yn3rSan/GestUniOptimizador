import { ref, computed } from 'vue';

export function useCalendar() {
  const currentDate = ref(new Date());

  const currentYear = computed(() => currentDate.value.getFullYear());
  const currentMonth = computed(() => currentDate.value.getMonth());

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const currentMonthName = computed(() => monthNames[currentMonth.value]);

  const getLocalDateString = (d: Date) => {
    const yr = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    const da = String(d.getDate()).padStart(2, '0');
    return `${yr}-${mo}-${da}`;
  };

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  const calendarDays = computed(() => {
    const year = currentYear.value;
    const month = currentMonth.value;

    const firstDayOfMonth = new Date(year, month, 1);
    const startDayOfWeek = firstDayOfMonth.getDay();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const days = [];

    // Previous month days to fill start of grid
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const prevDate = new Date(year, month - 1, d);
      days.push({
        dayNumber: d,
        date: prevDate,
        dateString: getLocalDateString(prevDate),
        isCurrentMonth: false,
        isToday: isSameDay(prevDate, new Date())
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const currDate = new Date(year, month, d);
      days.push({
        dayNumber: d,
        date: currDate,
        dateString: getLocalDateString(currDate),
        isCurrentMonth: true,
        isToday: isSameDay(currDate, new Date())
      });
    }

    // Next month days to fill end of grid
    const totalCells = days.length <= 35 ? 35 : 42;
    const remainingCells = totalCells - days.length;
    for (let d = 1; d <= remainingCells; d++) {
      const nextDate = new Date(year, month + 1, d);
      days.push({
        dayNumber: d,
        date: nextDate,
        dateString: getLocalDateString(nextDate),
        isCurrentMonth: false,
        isToday: isSameDay(nextDate, new Date())
      });
    }

    return days;
  });

  const prevMonth = () => {
    currentDate.value = new Date(currentYear.value, currentMonth.value - 1, 1);
  };

  const nextMonth = () => {
    currentDate.value = new Date(currentYear.value, currentMonth.value + 1, 1);
  };

  const goToToday = () => {
    currentDate.value = new Date();
  };

  return {
    currentDate,
    currentYear,
    currentMonth,
    currentMonthName,
    calendarDays,
    prevMonth,
    nextMonth,
    goToToday,
  };
}
