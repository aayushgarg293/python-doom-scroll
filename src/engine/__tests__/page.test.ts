import { actionsText, isBrowserCard } from '../page';
import type { Card } from '../types';

const card = (files?: Record<string, string>): Card =>
  ({ id: 'c', type: 'syntax', topic: 't', level: 1, hook: 'h', code: 'x', files }) as Card;

describe('browser cards', () => {
  it('are the cards whose files hold a page', () => {
    expect(isBrowserCard(card({ 'index.html': '<h1>Menu</h1>' }))).toBe(true);
    expect(isBrowserCard(card({ 'menu.json': '{}' }))).toBe(false);
    expect(isBrowserCard(card())).toBe(false);
  });

  it('say their actions in order', () => {
    expect(actionsText([{ click: '#add' }])).toBe('click #add');
    expect(actionsText([{ type: 'Riya', into: '#name' }, { click: '#add' }])).toBe('type Riya into #name, then click #add');
  });
});
