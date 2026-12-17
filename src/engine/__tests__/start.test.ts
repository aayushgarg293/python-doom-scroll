import { showsMask, startingPoint } from '../start';
import type { Card, PackManifest } from '../types';

const manifest: PackManifest = {
  id: 'p',
  name: 'Pack',
  topics: [],
  cardFiles: [],
  setups: [{ id: 'two-commits', says: 'A repo with two commits on main' }],
};
const card = (extra: Partial<Card> = {}): Card => ({ id: 'c', type: 'syntax', topic: 't', level: 1, hook: 'h', ...extra });

describe('startingPoint', () => {
  it("says the shared setup's words, or the card's own scene", () => {
    expect(startingPoint(card({ start: 'two-commits' }), manifest)).toBe('A repo with two commits on main');
    expect(startingPoint(card({ setup: 'mkdir shop', scene: 'There is a shop folder.' }), manifest)).toBe('There is a shop folder.');
    expect(startingPoint(card({ start: 'two-commits', scene: 'Own words' }), manifest)).toBe('Own words');
  });

  it('is nothing for a card that starts from scratch, or an unknown setup', () => {
    expect(startingPoint(card(), manifest)).toBeUndefined();
    expect(startingPoint(card({ start: 'nope' }), manifest)).toBeUndefined();
  });
});

describe('showsMask', () => {
  it('spots masked text in the output and the options', () => {
    expect(showsMask(card({ output: '[main ●●●●●●●] Add menu' }))).toBe(true);
    expect(showsMask(card({ type: 'predict', options: ['●●●●●●● Add menu', 'Add menu'], answer: 'Add menu' }))).toBe(true);
    expect(showsMask(card({ output: 'Add menu' }))).toBe(false);
  });
});
