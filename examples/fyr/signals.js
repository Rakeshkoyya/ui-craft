// Real light characteristics, as printed on nautical charts. Beats are [state, seconds].
export const SIGNALS = [
  { code: 'Fl 5s', name: 'One flash, then a long dark', beats: [[1, 0.6], [0, 4.4]] },
  { code: 'Fl(2) 8s', name: 'Two flashes, like a knock', beats: [[1, 0.6], [0, 1.4], [1, 0.6], [0, 5.4]] },
  { code: 'Iso 4s', name: 'Light and dark in equal parts', beats: [[1, 2], [0, 2]] },
  { code: 'Oc 6s', name: 'Mostly light, with a blink', beats: [[1, 4.5], [0, 1.5]] },
  { code: 'Mo(A) 8s', name: 'The letter A in Morse', beats: [[1, 0.5], [0, 0.7], [1, 1.8], [0, 5]] },
];

export const DEFAULT_SIGNAL = 3;

/** Is the light on, `seconds` into this signal? */
export function isLit({ beats }, seconds) {
  const period = beats.reduce((sum, [, length]) => sum + length, 0);
  const at = seconds % period;
  const ends = beats.map((_, i) => beats.slice(0, i + 1).reduce((sum, [, length]) => sum + length, 0));
  return Boolean(beats[ends.findIndex((end) => at < end)][0]);
}

export function renderSignals(list, onPick) {
  const rows = SIGNALS.map(({ code, name, beats }, i) => `
    <label class="signal">
      <input type="radio" name="signal" value="${i}" ${i === DEFAULT_SIGNAL ? 'checked' : ''}>
      <span class="signal__code">${code}</span><span class="signal__name">${name}</span>
      <span class="signal__track" aria-hidden="true">${beats.map(([on, seconds]) => `<i class="${on ? 'on' : ''}" style="--seconds:${seconds}"></i>`).join('')}</span>
    </label>`);
  list.innerHTML = rows.join('');
  list.addEventListener('change', (event) => onPick(SIGNALS[Number(event.target.value)]));
}
