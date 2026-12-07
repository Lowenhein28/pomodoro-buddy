const test = require('node:test');
const assert = require('node:assert/strict');

test('there is a face for every mood', () => {
  const { MOODS } = require('../lines.js');
  const { FACE_MOODS } = require('../face.js');
  assert.deepEqual(Object.keys(FACE_MOODS).sort(), [...MOODS].sort());
});
