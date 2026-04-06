/*
 * presenter-sync.js
 * ------------------
 * Shared BroadcastChannel sync logic used by both the slides window
 * and the presenter window.  Any slide-change event fired in one
 * window is instantly reflected in the other.
 *
 * Usage:
 *   import { PresenterSync } from './presenter-sync.js';
 *   const sync = new PresenterSync(totalSlides, onSlideChange);
 *   sync.goTo(3);   // navigate both windows to slide 3
 *   sync.next();
 *   sync.prev();
 */

export class PresenterSync {
  constructor(totalSlides, onChange) {
    this.total = totalSlides;
    this.current = 1;
    this.onChange = onChange;
    this.channel = new BroadcastChannel('presenter-sync');

    this.channel.onmessage = (e) => {
      if (e.data.type === 'slide-change') {
        this.current = e.data.slide;
        this.onChange(this.current);
      } else if (e.data.type === 'request-sync') {
        // A newly opened window is asking for the current slide
        this._broadcast('slide-change', false);
      }
    };
  }

  /** Request the current slide from any already-open window */
  requestSync() {
    this.channel.postMessage({ type: 'request-sync' });
  }

  goTo(n) {
    if (n < 1 || n > this.total) return;
    this.current = n;
    this.onChange(this.current);
    this._broadcast('slide-change', true);
  }

  next() { this.goTo(this.current + 1); }
  prev() { this.goTo(this.current - 1); }
  first() { this.goTo(1); }

  _broadcast(type) {
    this.channel.postMessage({ type, slide: this.current });
  }

  destroy() {
    this.channel.close();
  }
}
