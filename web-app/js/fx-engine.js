/**
 * 声动星河 · 儿童向动画特效与柔和交互音效引擎 (FX Engine)
 * 专为 ASD 儿童设计：Q 弹、清晰、吸引注意力，同时保持柔和低感官过载
 */

(function (global) {
  class PECSFXEngine {
    constructor() {
      this.enabled = true;
      this.audioCtx = null;
    }

    getAudioContext() {
      if (!this.enabled) return null;
      if (!this.audioCtx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          try {
            this.audioCtx = new AudioCtx();
          } catch (e) {
            return null;
          }
        }
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      return this.audioCtx;
    }

    playTone(type = 'pop') {
      if (!this.enabled) return;
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const playNote = (freq, startOffset, duration, vol = 0.08, wave = 'sine', endFreq = null) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + startOffset);
        if (endFreq) {
          osc.frequency.exponentialRampToValueAtTime(endFreq, now + startOffset + duration);
        }
        gain.gain.setValueAtTime(0.001, now + startOffset);
        gain.gain.linearRampToValueAtTime(vol, now + startOffset + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + duration + 0.02);
      };

      try {
        if (type === 'pop') {
          playNote(440, 0, 0.11, 0.07, 'sine', 660);
        } else if (type === 'snap') {
          playNote(523.25, 0, 0.08, 0.07, 'triangle', 784);
          playNote(784, 0.06, 0.10, 0.06, 'sine');
        } else if (type === 'attention') {
          playNote(587.33, 0, 0.10, 0.07, 'sine');
          playNote(783.99, 0.10, 0.14, 0.07, 'sine');
        } else if (type === 'success') {
          playNote(523.25, 0, 0.14, 0.08, 'sine');
          playNote(659.25, 0.10, 0.14, 0.08, 'sine');
          playNote(783.99, 0.20, 0.24, 0.09, 'sine');
          playNote(1046.5, 0.30, 0.28, 0.07, 'triangle');
        } else if (type === 'gentle') {
          playNote(260, 0, 0.15, 0.04, 'sine', 220);
        }
      } catch (e) {}
    }

    spawnSparkles(x, y, colors = ['#FBBF24', '#38BDF8', '#34D399', '#FB7185', '#A78BFA'], count = 10) {
      if (!this.enabled || typeof document === 'undefined') return;
      const symbols = ['★', '✦', '●', '♪'];

      for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        el.className = 'fx-sparkle-particle';
        el.textContent = symbols[i % symbols.length];
        const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4 - 0.2);
        const dist = 34 + Math.random() * 44;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 10;

        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.color = colors[i % colors.length];
        el.style.setProperty('--fx-dx', `${dx}px`);
        el.style.setProperty('--fx-dy', `${dy}px`);
        el.style.fontSize = `${12 + Math.floor(Math.random() * 8)}px`;
        document.body.appendChild(el);

        setTimeout(() => el.remove(), 680);
      }
    }

    spawnSparklesAtElement(el, count = 10) {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      this.spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, undefined, count);
    }

    triggerRipple(el) {
      if (!this.enabled || !el) return;
      const rect = el.getBoundingClientRect();
      const ring = document.createElement('div');
      ring.className = 'fx-ripple-ring';
      ring.style.left = `${rect.left + rect.width / 2}px`;
      ring.style.top = `${rect.top + rect.height / 2}px`;
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 650);
    }

    flyCard(sourceEl, targetEl, onArrive) {
      if (!this.enabled || !sourceEl || !targetEl) {
        if (onArrive) onArrive();
        return;
      }

      const srcRect = sourceEl.getBoundingClientRect();
      const dstRect = targetEl.getBoundingClientRect();
      if (srcRect.width === 0 || dstRect.width === 0) {
        if (onArrive) onArrive();
        return;
      }

      const clone = sourceEl.cloneNode(true);
      clone.className = `${sourceEl.className} fx-flying-card`;
      clone.style.position = 'fixed';
      clone.style.left = `${srcRect.left}px`;
      clone.style.top = `${srcRect.top}px`;
      clone.style.width = `${srcRect.width}px`;
      clone.style.height = `${srcRect.height}px`;
      clone.style.margin = '0';
      clone.style.zIndex = '9999';
      clone.style.pointerEvents = 'none';
      document.body.appendChild(clone);

      const dx = (dstRect.left + dstRect.width / 2) - (srcRect.left + srcRect.width / 2);
      const dy = (dstRect.top + dstRect.height / 2) - (srcRect.top + srcRect.height / 2);

      requestAnimationFrame(() => {
        clone.style.transition = 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.42s ease';
        clone.style.transform = `translate(${dx}px, ${dy}px) scale(0.58) rotate(${dx >= 0 ? 6 : -6}deg)`;
        clone.style.opacity = '0.88';
      });

      setTimeout(() => {
        clone.remove();
        this.spawnSparkles(dstRect.left + dstRect.width / 2, dstRect.top + dstRect.height / 2, undefined, 10);
        targetEl.classList.remove('fx-target-bounce');
        void targetEl.offsetWidth;
        targetEl.classList.add('fx-target-bounce');
        if (onArrive) onArrive();
      }, 400);
    }

    launchConfetti(count = 26) {
      if (!this.enabled || typeof document === 'undefined') return;
      const colors = ['#FBBF24', '#38BDF8', '#34D399', '#FB7185', '#A78BFA', '#FB923C'];
      const wrap = document.createElement('div');
      wrap.className = 'fx-confetti-layer';

      for (let i = 0; i < count; i++) {
        const piece = document.createElement('span');
        piece.className = 'fx-confetti-piece';
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.backgroundColor = colors[i % colors.length];
        piece.style.animationDelay = `${(Math.random() * 0.35).toFixed(2)}s`;
        piece.style.animationDuration = `${(1.1 + Math.random() * 0.7).toFixed(2)}s`;
        piece.style.setProperty('--fx-rot', `${Math.floor(Math.random() * 360)}deg`);
        wrap.appendChild(piece);
      }

      document.body.appendChild(wrap);
      setTimeout(() => wrap.remove(), 1900);
    }
  }

  global.PECSFX = new PECSFXEngine();
})(window);
