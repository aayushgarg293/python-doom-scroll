import { describeMemory, isKeyed, memoryCell, memoryHeight, namesByObject, type MemoryPicture } from '../memory';

const shared: MemoryPicture = {
  names: { menu: 1, same: 1 },
  objects: [
    { type: 'dict', items: ["'chai': 20", "'extras': #2", "'a: b': 3"] },
    { type: 'list', items: ["'elaichi'"] },
  ],
};

describe('memory pictures', () => {
  it('reads arrows, keys and plain values from a box', () => {
    expect(memoryCell('#2', false)).toEqual({ ref: 2 });
    expect(memoryCell("'extras': #2", true)).toEqual({ key: "'extras'", ref: 2 });
    expect(memoryCell("'chai': 20", true)).toEqual({ key: "'chai'", text: '20' });
    expect(memoryCell("'a: b': 3", true)).toEqual({ key: "'a: b'", text: '3' });
    expect(memoryCell("'#2'", false)).toEqual({ text: "'#2'" });
    expect(memoryCell('n: 3', true)).toEqual({ key: 'n', text: '3' });
  });

  it('lays dicts and objects out as rows, lists side by side', () => {
    expect(isKeyed({ type: 'dict', items: [] })).toBe(true);
    expect(isKeyed({ type: 'Seat', items: ['n: 3'] })).toBe(true);
    expect(isKeyed({ type: 'list', items: ['1'] })).toBe(false);
    expect(isKeyed({ type: 'int', value: '300' })).toBe(false);
  });

  it('groups names by the object they point at, and says so in words', () => {
    expect(namesByObject(shared).get(1)).toEqual(['menu', 'same']);
    expect(describeMemory(shared)).toBe('In memory: menu and same point at object 1, a dict of 3; object 2, a list of 1.');
    expect(memoryHeight(shared, 390, false)).toBeGreaterThan(100);
  });
});
