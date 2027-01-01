// WEI bookmark control. Built on Hang Time UI's MIT-licensed core.
// One move: the bookmark lifts, flips, and lands in its new state.
(() => {
  window.HangTime.wear({ hero: '#DB850A', body: '#FBF8F2', line: '#241F1A', core: '#A65308' });
  const { Hang, KIND, define, slab, face, clamp, ss } = window.HangTime.core;
  const { PI, sin } = Math;

  class Bookmark extends Hang {
    static BOX = [1, 1];
    static S = 0.92;
    static AT = 0.26;
    static CAM = { ext: 2.25, f: [0, 0, 0.42], az: -0.38, el: -0.4 };
    static LIVE = { checked: Boolean };
    static html = `<button type="button" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z"/></svg></button><style>button{background:transparent;border:0;color:var(--amber-dark);border-radius:10px}svg{width:16px;height:16px}:host(.is-saved) button{color:white}:host(.is-saved) svg{fill:currentColor}</style>`;

    make() {
      const outline = [[-0.31, 0.43], [0.31, 0.43], [0.31, -0.43], [0, -0.19], [-0.31, -0.43]];
      const inset = [[-0.23, 0.35], [0.23, 0.35], [0.23, -0.28], [0, -0.08], [-0.23, -0.28]];
      this.bookmark = this.group();
      this.outer = this.mesh(slab(outline, 0.18), {
        map: face(outline, 'orange', { edge: 0.08 }),
        map2: face(outline, 'cream', { edge: 0.08 }),
        wipe: -9,
        wdir: [0, 1],
        parent: this.bookmark,
      });
      const middle = this.mesh(slab(inset, 0.012, { front: KIND.cream, side: KIND.cream, back: KIND.cream }), { parent: this.bookmark });
      middle.position.z = 0.18;
      this.arm(this.el);
    }

    hit() {
      if (document.documentElement.classList.contains('reduce-motion')) this.put(!this.yes);
      else super.hit();
    }

    pose(s) {
      const p = clamp(s / this.S);
      const lift = 4 * p * (1 - p);
      this.bookmark.position.set(0, 0, 0.12 + lift * 0.85);
      this.bookmark.rotation.set(0.16 * sin(PI * p), 2 * PI * p * p, 0);
      this.bookmark.scale.set(1, 1, 1 + 0.08 * lift);
      this.outer.wipe = s <= 0 ? -9 : s >= this.S ? 9 : -9 + 18 * ss(0.38, 0.62, s);
    }

    spell() {
      const name = this.getAttribute('data-name') || '';
      const action = this.yes ? 'ដកចេញពីបញ្ជីរក្សាទុក' : 'រក្សាទុក';
      this.el.setAttribute('aria-label', `${action} ${name}`.trim());
      this.el.setAttribute('aria-pressed', String(this.yes));
      this.classList.toggle('is-saved', this.yes);
    }

    commit(direction) {
      this.yes = direction > 0;
      this.spell();
      this.emit('change', this.yes);
    }

    ended() {
      this.emit('settled', this.yes);
    }
  }

  define('hang-bookmark', Bookmark);
})();
