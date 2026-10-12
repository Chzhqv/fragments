const {
  writeFragment,
  readFragment,
  readFragmentData,
  writeFragmentData,
  listFragments,
  deleteFragment,
} = require('../../src/model/data/memory');

describe('memory', () => {
  test('readFragment() returns what writeFragment() wrote', async () => {
    const fragment = { ownerId: 'user1', id: 'frag1', type: 'text/plain' };

    await writeFragment(fragment);
    const result = await readFragment('user1', 'frag1');

    expect(result).toEqual(fragment);
  });

  test('readFragmentData() returns what writeFragmentData() wrote', async () => {
    const buffer = Buffer.from('hello');
    await writeFragmentData('user1', 'frag1', buffer);
    const result = await readFragmentData('user1', 'frag1');

    expect(result).toEqual(buffer);
  });

  test('readFragment() returns nothing for a fragment that was never written', async () => {
    const result = await readFragment('user1', 'nope');

    expect(result).toBe(undefined);
  });

  test('readFragmentData() returns nothing for data that was never written', async () => {
    const result = await readFragmentData('user1', 'nope');

    expect(result).toBe(undefined);
  });

  test("listFragments() returns only the ids of an owner's fragments", async () => {
    await writeFragment({ ownerId: 'user2', id: 'a', type: 'text/plain' });
    await writeFragment({ ownerId: 'user2', id: 'b', type: 'text/plain' });
    const result = await listFragments('user2');

    expect(result).toEqual(['a', 'b']);
  });

  test('deleteFragment() removes both metadata and data', async () => {
    await writeFragment({ ownerId: 'user3', id: 'frag1', type: 'text/plain' });
    await writeFragmentData('user3', 'frag1', Buffer.from('hello'));
    await deleteFragment('user3', 'frag1');

    expect(await readFragment('user3', 'frag1')).toBe(undefined);
    expect(await readFragmentData('user3', 'frag1')).toBe(undefined);
  });
});
