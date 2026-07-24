/**
 * Helper to determine if a task's due date is in the past (yesterday or earlier).
 * It resets the hours/minutes/seconds of both dates to perform a day-only check.
 */
export function isOverdue(dateString: string): boolean {
  if (!dateString) return false;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(dateString);
  due.setHours(0, 0, 0, 0);

  return due.getTime() < today.getTime();
}

/**
 * Helper to format a due date string into a readable representation.
 * Returns "Today", "Tomorrow", "Yesterday", or standard format like "Jul 24, 2026".
 */
export function formatDueDate(dateString: string): string {
  if (!dateString) return '';

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const resetTime = (d: Date) => {
    const copy = new Date(d);
    copy.setHours(0, 0, 0, 0);
    return copy.getTime();
  };

  const dateTime = resetTime(date);
  const todayTime = resetTime(today);
  const tomorrowTime = resetTime(tomorrow);
  const yesterdayTime = resetTime(yesterday);

  if (dateTime === todayTime) {
    return 'Today';
  } else if (dateTime === tomorrowTime) {
    return 'Tomorrow';
  } else if (dateTime === yesterdayTime) {
    return 'Yesterday';
  }

  // Format as "Mmm DD, YYYY"
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  
  const m = months[date.getMonth()];
  const d = date.getDate();
  const y = date.getFullYear();

  return `${m} ${d}, ${y}`;
}
