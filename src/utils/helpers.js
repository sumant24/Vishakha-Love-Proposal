export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function getPersonalization() {
  if (typeof window === 'undefined') {
    return { name: 'Vishakha', marathiName: 'विशाखा', from: '' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawName = params.get('name')?.trim();
  const rawFrom = params.get('from')?.trim();

  const name = rawName && rawName.length <= 28 ? rawName : 'Vishakha';
  const isDefaultVishakha = name.toLowerCase() === 'vishakha';

  return {
    name,
    marathiName: isDefaultVishakha ? 'विशाखा' : name,
    from: rawFrom && rawFrom.length <= 28 ? rawFrom : '',
  };
}

/**
 * Computes a safe random viewport coordinate for the runaway NO button.
 * Avoids edges, current position, pointer location, and the YES button rect.
 */
export function getRandomDodgePosition({
  btnWidth = 110,
  btnHeight = 48,
  currentX = null,
  currentY = null,
  pointerX = null,
  pointerY = null,
  yesRect = null,
  padding = 20,
}) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const minX = padding;
  const maxX = Math.max(padding, vw - btnWidth - padding);
  const minY = padding + 24; // keep clear of top progress bar
  const maxY = Math.max(padding + 24, vh - btnHeight - padding - 20);

  const minPointerDist = vw < 640 ? 110 : 150;
  const minSelfDist = vw < 640 ? 75 : 110;

  let bestCandidate = null;
  let bestScore = -Infinity;

  for (let i = 0; i < 36; i++) {
    const x = minX + Math.random() * Math.max(1, maxX - minX);
    const y = minY + Math.random() * Math.max(1, maxY - minY);
    const cx = x + btnWidth / 2;
    const cy = y + btnHeight / 2;

    // Avoid overlapping YES button with an extra 22px buffer
    if (yesRect) {
      const buffer = 22;
      const overlapsYes =
        x < yesRect.right + buffer &&
        x + btnWidth > yesRect.left - buffer &&
        y < yesRect.bottom + buffer &&
        y + btnHeight > yesRect.top - buffer;
      if (overlapsYes) continue;
    }

    let score = 0;
    if (pointerX !== null && pointerY !== null) {
      const distP = Math.hypot(cx - pointerX, cy - pointerY);
      if (distP < minPointerDist) score -= 500;
      score += Math.min(distP, 320);
    }

    if (currentX !== null && currentY !== null) {
      const distSelf = Math.hypot(x - currentX, y - currentY);
      if (distSelf < minSelfDist) score -= 350;
      score += Math.min(distSelf, 260) * 0.6;
    }

    if (score > bestScore) {
      bestScore = score;
      bestCandidate = { x: Math.round(x), y: Math.round(y) };
    }
  }

  if (bestCandidate) return bestCandidate;

  return {
    x: Math.round(clamp(vw * 0.15 + Math.random() * (vw * 0.55), minX, maxX)),
    y: Math.round(clamp(vh * 0.18 + Math.random() * (vh * 0.55), minY, maxY)),
  };
}

export function formatDurationParts(sinceIso) {
  const start = new Date(sinceIso).getTime();
  const now = Date.now();
  const diff = Math.max(0, now - start);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds };
}

