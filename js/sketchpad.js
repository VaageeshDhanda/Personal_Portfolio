/* ==========================================================================
   Graphite Cursor Trail & Page 6 Interactive Mini-Sketchpad
   ========================================================================== */

(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. Subtle Graphite Cursor Trail (Desktop fine pointer, respects motion)
     ------------------------------------------------------------------------ */
  const trailCanvas = document.getElementById('trail-canvas');
  if (trailCanvas && isFinePointer && !prefersReducedMotion) {
    const ctx = trailCanvas.getContext('2d');
    const points = [];
    let width = (trailCanvas.width = window.innerWidth);
    let height = (trailCanvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = trailCanvas.width = window.innerWidth;
      height = trailCanvas.height = window.innerHeight;
    });

    window.addEventListener(
      'mousemove',
      (e) => {
        points.push({
          x: e.clientX,
          y: e.clientY,
          life: 1,
        });
        if (points.length > 22) points.shift();
      },
      { passive: true }
    );

    function renderTrail() {
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const strokeRgb = isDark ? '208, 207, 207' : '86, 82, 84';

      for (let i = 1; i < points.length; i++) {
        const p0 = points[i - 1];
        const p1 = points[i];
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = `rgba(${strokeRgb}, ${p1.life * 0.16})`;
        ctx.lineWidth = Math.max(0.8, p1.life * 2.1);
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      for (let i = points.length - 1; i >= 0; i--) {
        points[i].life -= 0.055;
        if (points[i].life <= 0) points.splice(i, 1);
      }

      requestAnimationFrame(renderTrail);
    }

    requestAnimationFrame(renderTrail);
  }

  /* ------------------------------------------------------------------------
     2. Interactive Mini-Sketchpad on Page 6
     ------------------------------------------------------------------------ */
  const pad = document.getElementById('mini-sketchpad');
  const clearBtn = document.getElementById('clear-sketchpad');

  if (pad) {
    const pCtx = pad.getContext('2d');
    let drawing = false;
    let lastX = 0;
    let lastY = 0;
    let hasUserDrawn = false;

    function drawPlaceholderHint() {
      pCtx.clearRect(0, 0, pad.width, pad.height);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      pCtx.save();
      pCtx.font = '18px Caveat, cursive';
      pCtx.fillStyle = isDark ? 'rgba(208, 207, 207, 0.45)' : 'rgba(122, 125, 125, 0.55)';
      pCtx.textAlign = 'center';
      pCtx.fillText('draw something here with your pencil ✎', pad.width / 2, pad.height / 2 + 6);
      pCtx.restore();
    }

    function getPos(evt) {
      const rect = pad.getBoundingClientRect();
      const scaleX = pad.width / rect.width;
      const scaleY = pad.height / rect.height;
      return {
        x: (evt.clientX - rect.left) * scaleX,
        y: (evt.clientY - rect.top) * scaleY,
      };
    }

    function startDraw(evt) {
      if (!hasUserDrawn) {
        pCtx.clearRect(0, 0, pad.width, pad.height);
        hasUserDrawn = true;
      }
      drawing = true;
      const pos = getPos(evt);
      lastX = pos.x;
      lastY = pos.y;
    }

    function moveDraw(evt) {
      if (!drawing) return;
      const pos = getPos(evt);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      pCtx.beginPath();
      pCtx.moveTo(lastX, lastY);
      pCtx.lineTo(pos.x, pos.y);
      pCtx.strokeStyle = isDark ? '#fffbfe' : '#565254';
      pCtx.lineWidth = 2.2;
      pCtx.lineCap = 'round';
      pCtx.lineJoin = 'round';
      pCtx.stroke();

      lastX = pos.x;
      lastY = pos.y;
    }

    function stopDraw() {
      drawing = false;
    }

    drawPlaceholderHint();

    pad.addEventListener('pointerdown', (e) => {
      pad.setPointerCapture(e.pointerId);
      startDraw(e);
    });
    pad.addEventListener('pointermove', moveDraw);
    pad.addEventListener('pointerup', stopDraw);
    pad.addEventListener('pointercancel', stopDraw);

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        hasUserDrawn = false;
        drawPlaceholderHint();
      });
    }

    // Refresh placeholder tint when theme switches if empty
    const observer = new MutationObserver(() => {
      if (!hasUserDrawn) drawPlaceholderHint();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
})();
