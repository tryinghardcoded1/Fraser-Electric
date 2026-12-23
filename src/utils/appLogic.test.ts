import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SERVICES,
  PROJECTS,
  filterServices,
  filterProjects,
} from './portfolioData';
import {
  normalizePhoneE164,
  validateContactForm,
  validateCareerApplication,
  createReferenceId,
} from './validation';
import {
  clamp01,
  dampValue,
  computeScrollPose,
  computeExplosionOffsets,
  getLightingConfig,
} from './sceneMath';
import {
  generateParticlePositions,
  computeParticleScrollShift,
} from './particleField';

test('filterServices returns all 8 services or filters accurately by category', () => {
  assert.equal(filterServices(SERVICES, 'all').length, 8);
  const emergency = filterServices(SERVICES, 'emergency');
  assert.ok(emergency.length >= 2);
  assert.ok(emergency.some((s) => s.id === 'emergency'));
  assert.ok(emergency.some((s) => s.id === 'generator'));
});

test('filterProjects filters accurately across categories', () => {
  assert.equal(filterProjects(PROJECTS, 'all').length, PROJECTS.length);
  const transit = filterProjects(PROJECTS, 'transit');
  assert.equal(transit.length, 1);
  assert.equal(transit[0].id, 'transit-platform');
  const infra = filterProjects(PROJECTS, 'infrastructure');
  assert.equal(infra.length, 2);
});

test('normalizePhoneE164 formats valid US and international numbers and rejects garbage', () => {
  assert.equal(normalizePhoneE164('929-549-5475'), '+19295495475');
  assert.equal(normalizePhoneE164('(929) 549 5475'), '+19295495475');
  assert.equal(normalizePhoneE164('1-929-549-5475'), '+19295495475');
  assert.equal(normalizePhoneE164('+44 20 7946 0958'), '+442079460958');
  assert.equal(normalizePhoneE164('12345'), null);
  assert.equal(normalizePhoneE164(''), null);
});

test('validateContactForm catches missing and malformed fields and accepts valid input', () => {
  const invalid = validateContactForm({
    firstName: '',
    lastName: 'Smith',
    email: 'not-an-email',
    phone: '99',
    subject: '',
    message: 'short',
  });
  assert.ok(invalid.firstName);
  assert.ok(invalid.email);
  assert.ok(invalid.phone);
  assert.ok(invalid.message);

  const valid = validateContactForm({
    firstName: 'Jordan',
    lastName: 'Lee',
    email: 'jordan@example.com',
    phone: '929-549-5475',
    subject: '200A Panel Upgrade',
    message: 'Looking to schedule an upgrade assessment next week in Ridgewood.',
  });
  assert.deepEqual(valid, {});
});

test('validateCareerApplication enforces required fields and phone format', () => {
  const bad = validateCareerApplication({
    fullName: 'A',
    email: 'bad',
    phone: '',
    roleTitle: '',
    experienceYears: '',
    note: '',
  });
  assert.ok(bad.fullName);
  assert.ok(bad.email);
  assert.ok(bad.phone);
  assert.ok(bad.roleTitle);
  assert.ok(bad.experienceYears);

  const good = validateCareerApplication({
    fullName: 'Marcus Diaz',
    email: 'marcus.diaz@example.com',
    phone: '(718) 555-0199',
    roleTitle: 'Electrical Installation Technician',
    experienceYears: '3-5 years',
    note: 'Experienced in commercial conduit and panel terminations.',
  });
  assert.deepEqual(good, {});
});

test('createReferenceId returns prefixed uppercase identifier', () => {
  const id = createReferenceId('INQ');
  assert.match(id, /^INQ-[A-Z0-9]{5}$/);
});

test('sceneMath clamping, damping, scroll pose, and explosion offsets behave deterministically', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.5), 1);
  assert.equal(clamp01(Number.NaN), 0);

  const stepped = dampValue(0, 10, 8, 0.016);
  assert.ok(stepped > 0 && stepped < 10);
  assert.equal(dampValue(5, 10, 8, 0), 5);

  const pose0 = computeScrollPose(0);
  const pose1 = computeScrollPose(1);
  assert.equal(pose0.rotationOffsetY, 0);
  assert.ok(pose1.rotationOffsetY > pose0.rotationOffsetY);
  assert.ok(pose1.cameraPullback > 0);

  const closed = computeExplosionOffsets(0);
  const open = computeExplosionOffsets(1);
  assert.equal(closed.insulatorLift, 0);
  assert.ok(open.capLift > open.insulatorLift);
  assert.ok(open.insulatorLift > open.busbarLift);
  assert.ok(open.busbarLift > open.coilLift);

  const darkStudio = getLightingConfig(true, 'studio');
  const lightStudio = getLightingConfig(false, 'studio');
  assert.notEqual(darkStudio.bgHex, lightStudio.bgHex);
  assert.ok(darkStudio.cursorLightIntensity > lightStudio.cursorLightIntensity);
});

test('particleField generates deterministic coordinates and shifts dynamically on scroll', () => {
  const fieldA = generateParticlePositions(120);
  const fieldB = generateParticlePositions(120);
  assert.equal(fieldA.basePositions.length, 360);
  assert.equal(fieldA.phases.length, 120);
  assert.equal(fieldA.basePositions[0], fieldB.basePositions[0]);

  const s0 = computeParticleScrollShift(3, 1, 2, 0.5, 0);
  const s1 = computeParticleScrollShift(3, 1, 2, 0.5, 1);
  assert.notEqual(s0.y, s1.y);
  assert.notEqual(s0.x, s1.x);
  assert.ok(s1.y > s0.y);
});
