import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHostessPose,
  dampPointer,
  poseToTransformCss,
} from './hostessMotion';

test('reducedMotion zeros out sway, parallax, and rotation cleanly', () => {
  const pose = computeHostessPose({
    timeSec: 3.1,
    pointer: { x: 0.9, y: -0.8 },
    audioLevel: 0.85,
    isSpeaking: true,
    reducedMotion: true,
  });
  assert.equal(pose.translateX, 0);
  assert.equal(pose.translateY, 0);
  assert.equal(pose.rotateZ, 0);
  assert.equal(pose.rotateY, 0);
  assert.ok(pose.auraOpacity > 0);
});

test('breathing and sway produce subtle natural motion within safe bounds', () => {
  const poseA = computeHostessPose({
    timeSec: 0,
    pointer: { x: 0, y: 0 },
    audioLevel: 0,
    isSpeaking: false,
    reducedMotion: false,
  });
  const poseB = computeHostessPose({
    timeSec: 1.05, // quarter respiratory cycle
    pointer: { x: 0, y: 0 },
    audioLevel: 0,
    isSpeaking: false,
    reducedMotion: false,
  });
  assert.notEqual(poseA.translateY, poseB.translateY);
  assert.ok(poseB.scaleY > poseA.scaleY);
  assert.equal(poseA.auraOpacity, 0);
});

test('speaking energy increases attentive scale and vocal presence aura', () => {
  const silent = computeHostessPose({
    timeSec: 2,
    pointer: { x: 0, y: 0 },
    audioLevel: 0,
    isSpeaking: false,
    reducedMotion: false,
  });
  const speaking = computeHostessPose({
    timeSec: 2,
    pointer: { x: 0, y: 0 },
    audioLevel: 0.75,
    isSpeaking: true,
    reducedMotion: false,
  });
  assert.ok(speaking.scaleY > silent.scaleY);
  assert.ok(speaking.auraOpacity > 0.5);
  assert.ok(speaking.auraScale > 1);
});

test('dampPointer smoothly moves toward clamped target and CSS formatter outputs 3D transform', () => {
  const next = dampPointer({ x: 0, y: 0 }, { x: 5, y: -5 }, 0.25);
  assert.ok(next.x > 0 && next.x <= 1);
  assert.ok(next.y < 0 && next.y >= -1);

  const css = poseToTransformCss(
    computeHostessPose({
      timeSec: 1,
      pointer: next,
      audioLevel: 0.4,
      isSpeaking: true,
      reducedMotion: false,
    })
  );
  assert.ok(css.includes('perspective(1400px)'));
  assert.ok(css.includes('scale3d('));
});
