import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleMapsDirectionsUrl,
  formatCoords,
  formatDriveDuration,
  formatWhatsAppItinerary,
  generateCuratedItinerary,
  getSeasonAssessment,
  haversineRoadKm,
  swapDayStops,
} from './routeBuilder';
import { GUJARAT_PLACES } from '../data/gujaratPlacesDB';

test('knowledge graph contains 50+ verified places with valid Gujarat bounds', () => {
  assert.ok(GUJARAT_PLACES.length >= 50, `Expected 50+ places, found ${GUJARAT_PLACES.length}`);
  for (const place of GUJARAT_PLACES) {
    assert.ok(place.lat >= 20.0 && place.lat <= 24.8, `Invalid lat for ${place.id}: ${place.lat}`);
    assert.ok(place.lng >= 68.0 && place.lng <= 74.6, `Invalid lng for ${place.id}: ${place.lng}`);
  }
});

test('distance and coordinate formatting return readable metrics', () => {
  const km = haversineRoadKm({ lat: 23.0225, lng: 72.5714 }, { lat: 20.7145, lng: 70.9968 });
  assert.ok(km > 300 && km < 450, `Unexpected Ahm-Diu road estimate: ${km}`);
  assert.equal(formatCoords(21.6417, 69.6293), '21.64° N, 69.63° E');
  assert.match(formatDriveDuration(185), /^185 KM · \d+H/);
});

test('monsoon Gir closure triggers warning and Saputara/Polo alternative', () => {
  const monsoon = getSeasonAssessment(8, 'Gir & Somnath', ['Wildlife & Safaris']);
  assert.equal(monsoon.status, 'Off-Season');
  assert.ok(monsoon.warnings.some((w) => w.includes('Jun 16') && w.includes('Oct 15')));
  assert.ok(monsoon.monsoonAlternativeNote?.includes('Saputara'));

  const winter = getSeasonAssessment(12, 'Gir & Somnath', ['Wildlife & Safaris']);
  assert.equal(winter.status, 'Peak');
  assert.equal(winter.warnings.length, 0);
});

test('Ahmedabad to Diu 7D itinerary generates 7 ordered days with Google Maps URLs', () => {
  const itinerary = generateCuratedItinerary({
    startCity: 'Ahmedabad',
    destination: 'Diu (Coastal Loop)',
    durationDays: 7,
    vibes: ['Coastal & Beaches', 'Untouched Ancient & Caves'],
    travelMonth: 11,
    includeHiddenGems: true,
  });

  assert.equal(itinerary.days.length, 7);
  assert.ok(itinerary.totalDistanceKm > 200);
  assert.equal(itinerary.days[0].stops[0].place.id, 'ahmedabad-walled-city');
  assert.ok(itinerary.days.every((d) => d.stops.length >= 1));
  assert.ok(itinerary.days.every((d) => d.googleMapsUrl.startsWith('https://www.google.com/maps/')));
});

test('Bhuj to White Rann 3D itinerary includes Kutch highlights', () => {
  const itinerary = generateCuratedItinerary({
    startCity: 'Bhuj',
    destination: 'White Rann (Kutch)',
    durationDays: 3,
    vibes: ['Living Crafts & Food', 'UNESCO & Heritage'],
    travelMonth: 12,
    includeHiddenGems: true,
  });

  assert.equal(itinerary.days.length, 3);
  const allIds = itinerary.days.flatMap((d) => d.stops.map((s) => s.place.id));
  assert.ok(allIds.includes('bhuj-heritage'));
  assert.ok(allIds.includes('white-rann-dhordo'));
});

test('swapDayStops replaces target day stops and keeps route valid', () => {
  const original = generateCuratedItinerary({
    startCity: 'Ahmedabad',
    destination: 'Diu (Coastal Loop)',
    durationDays: 5,
    vibes: ['Coastal & Beaches'],
    travelMonth: 11,
    includeHiddenGems: true,
  });

  const beforeIds = original.days[2].stops.map((s) => s.place.id).join(',');
  const swapped = swapDayStops(original, 3);
  const afterIds = swapped.days[2].stops.map((s) => s.place.id).join(',');

  assert.notEqual(beforeIds, afterIds);
  assert.equal(swapped.days.length, 5);
  assert.ok(swapped.days[2].stops.length >= 1);
});

test('WhatsApp formatter includes itinerary days and saved permit checklist', () => {
  const itinerary = generateCuratedItinerary({
    startCity: 'Bhuj',
    destination: 'White Rann (Kutch)',
    durationDays: 2,
    vibes: ['Adventure & Road Trips'],
    travelMonth: 1,
    includeHiddenGems: false,
  });

  const text = formatWhatsAppItinerary(itinerary, [
    {
      id: 'permit-white-rann',
      kind: 'permit',
      title: 'White Rann (Dhordo) Permit',
      subtitle: '₹100 Adult · ₹50 Child',
      savedAt: 1,
      checked: false,
    },
  ]);

  assert.ok(text.includes('GUJARAT ROAD TRIP PLAN'));
  assert.ok(text.includes('Day 1:'));
  assert.ok(text.includes('PERMIT CHECKLIST'));
  assert.ok(text.includes('White Rann (Dhordo) Permit'));

  const url = buildGoogleMapsDirectionsUrl(itinerary.days[0].stops);
  assert.ok(url.startsWith('https://www.google.com/maps/'));
});
