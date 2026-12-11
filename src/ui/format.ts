export function formatTime(seconds: number | null) {
  if (seconds === null) return '—:——.——';
  const ms = Math.floor(seconds * 100);
  return `${Math.floor(ms / 6000)
    .toString()
    .padStart(
      2,
      '0',
    )}:${(Math.floor(ms / 100) % 60).toString().padStart(2, '0')}.${(ms % 100).toString().padStart(2, '0')}`;
}
