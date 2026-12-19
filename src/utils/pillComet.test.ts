import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMET_HALO_PAD,
  computeCanvasBounds,
  computeCometProgress,
  samplePillPerimeter,
} from './pillComet';

test('computeCanvasBounds pads button rect symmetrically for halo clearance', () => {
  const bounds = computeCanvasBounds(280, 54);
  assert.equal(bounds.pad, COMET_HALO_PAD);
  assert.equal(bounds.canvasWidth, 280 + COMET_HALO_PAD * 2);
  assert.equal(bounds.canvasHeight, 54 + COMET_HALO_PAD * 2);
  assert.equal(bounds.pillRect.left, COMET_HALO_PAD);
  assert.equal(bounds.pillRect.top, COMET_HALO_PAD);
  assert.equal(bounds.pillRect.right, COMET_HALO_PAD + 280);
  assert.equal(bounds.pillRect.bottom, COMET_HALO_PAD + 54);
});

test('samplePillPerimeter stays strictly on the stadium boundary and wraps cleanly', () => {
  const { pillRect } = computeCanvasBounds(260, 52, 18);
  const r = pillRect.height / 2;
  const leftCx = pillRect.left + r;
  const rightCx = pillRect.right - r;
  const cy = pillRect.top + r;

  for (let i = 0; i < 64; i++) {
    const t = i / 64;
    const p = samplePillPerimeter(pillRect, t);

    const onTop = Math.abs(p.y - pillRect.top) < 1e-6 && p.x >= leftCx - 1e-6 && p.x <= rightCx + 1e-6;
    const onBottom =
      Math.abs(p.y - pillRect.bottom) < 1e-6 && p.x >= leftCx - 1e-6 && p.x <= rightCx + 1e-6;
    const onRightArc = Math.abs(Math.hypot(p.x - rightCx, p.y - cy) - r) < 1e-6 && p.x >= rightCx - 1e-6;
    const onLeftArc = Math.abs(Math.hypot(p.x - leftCx, p.y - cy) - r) < 1e-6 && p.x <= leftCx + 1e-6;

    assert.equal(
      onTop || onBottom || onRightArc || onLeftArc,
      true,
      `Sampled point (${p.x}, ${p.y}) at t=${t} fell off pill boundary`
    );
  }

  // Wrapping equivalence for negative and >1 values
  const pNeg = samplePillPerimeter(pillRect, -0.25);
  const pPos = samplePillPerimeter(pillRect, 0.75);
  assert.ok(Math.abs(pNeg.x - pPos.x) < 1e-6);
  assert.ok(Math.abs(pNeg.y - pPos.y) < 1e-6);
});

test('computeCometProgress produces normalized monotonic phase across timestamps', () => {
  const p0 = computeCometProgress(0, 0.2);
  const p1 = computeCometProgress(2500, 0.2);
  const pWrap = computeCometProgress(5000, 0.2);

  assert.equal(p0, 0);
  assert.ok(Math.abs(p1 - 0.5) < 1e-6);
  assert.ok(Math.abs(pWrap - 0) < 1e-6);
  assert.ok(computeCometProgress(-1250, 0.2) >= 0 && computeCometProgress(-1250, 0.2) < 1);
});
