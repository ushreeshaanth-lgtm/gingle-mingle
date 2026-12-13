import { EVENT_CONFIG } from './config';

type CountdownMode = 'counting' | 'live' | 'ended';

export function mountCountdown(container: HTMLElement): () => void {
  const startMs = new Date(EVENT_CONFIG.eventStartISO).getTime();
  const endMs = new Date(EVENT_CONFIG.eventEndISO).getTime();

  let currentMode: CountdownMode | null = null;
  let lastValues = { days: '', hours: '', minutes: '', seconds: '' };
  let numberEls: Record<'days' | 'hours' | 'minutes' | 'seconds', HTMLElement> | null = null;

  function pad2(n: number): string {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function renderTiles() {
    container.innerHTML = `
      <div class="countdown-grid" role="timer" aria-live="off" aria-label="Countdown to Jingle and Mingle">
        <div class="countdown-tile">
          <span class="countdown-number" data-unit="days">00</span>
          <span class="countdown-unit">Days</span>
        </div>
        <div class="countdown-tile">
          <span class="countdown-number" data-unit="hours">00</span>
          <span class="countdown-unit">Hours</span>
        </div>
        <div class="countdown-tile">
          <span class="countdown-number" data-unit="minutes">00</span>
          <span class="countdown-unit">Minutes</span>
        </div>
        <div class="countdown-tile">
          <span class="countdown-number" data-unit="seconds">00</span>
          <span class="countdown-unit">Seconds</span>
        </div>
      </div>
    `;
    numberEls = {
      days: container.querySelector('[data-unit="days"]') as HTMLElement,
      hours: container.querySelector('[data-unit="hours"]') as HTMLElement,
      minutes: container.querySelector('[data-unit="minutes"]') as HTMLElement,
      seconds: container.querySelector('[data-unit="seconds"]') as HTMLElement,
    };
  }

  function renderStatusBanner(message: string) {
    numberEls = null;
    container.innerHTML = `
      <div class="countdown-status-banner" role="status">
        ${message}
      </div>
    `;
  }

  function triggerDigitAnimation(el: HTMLElement) {
    el.classList.remove('is-ticking');
    // Force reflow to restart animation cleanly when digit changes
    void el.offsetWidth;
    el.classList.add('is-ticking');
  }

  function update() {
    const now = Date.now();

    if (now >= endMs) {
      if (currentMode !== 'ended') {
        currentMode = 'ended';
        renderStatusBanner(EVENT_CONFIG.countdownMessages.ended);
      }
      return;
    }

    if (now >= startMs) {
      if (currentMode !== 'live') {
        currentMode = 'live';
        renderStatusBanner(EVENT_CONFIG.countdownMessages.live);
      }
      return;
    }

    if (currentMode !== 'counting') {
      currentMode = 'counting';
      lastValues = { days: '', hours: '', minutes: '', seconds: '' };
      renderTiles();
    }

    if (!numberEls) return;

    const diffSec = Math.max(0, Math.floor((startMs - now) / 1000));
    const days = pad2(diffSec / 86400);
    const hours = pad2((diffSec % 86400) / 3600);
    const minutes = pad2((diffSec % 3600) / 60);
    const seconds = pad2(diffSec % 60);

    const next = { days, hours, minutes, seconds };
    (['days', 'hours', 'minutes', 'seconds'] as const).forEach((key) => {
      if (next[key] !== lastValues[key]) {
        const el = numberEls![key];
        el.textContent = next[key];
        if (lastValues[key] !== '') {
          triggerDigitAnimation(el);
        }
        lastValues[key] = next[key];
      }
    });
  }

  update();
  const intervalId = window.setInterval(update, 1000);

  return () => {
    window.clearInterval(intervalId);
  };
}
