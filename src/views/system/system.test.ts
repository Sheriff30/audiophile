import { describe, expect, it } from 'vite-plus/test';

import { EMPTY_SYSTEM, judge, READY_SYSTEMS, readSystem, type System, writeSystem } from './system';

const system = (change: Partial<System>): System => ({ ...EMPTY_SYSTEM, ...change });
const problems = (change: Partial<System>) => judge(system(change)).problems.map(({ kind }) => kind);

describe('a system', () => {
  it.each(Object.entries(READY_SYSTEMS))('works as offered: %s', (_name, ready) =>
    expect(judge(ready)).toMatchObject({ problems: [], isWhole: true }),
  );

  it('needs an amplifier for speakers with none inside', () => {
    expect(problems({ source: 'sx1-streamer', speakers: 'zx5-bookshelf-speakers' })).toEqual(['noAmplifier']);
    expect(problems({ source: 'sx1-streamer', speakers: 'zx9-speaker' })).toEqual([]);
  });
  it('needs a phono input for the turntable with no preamp', () => {
    expect(problems({ source: 'tt5-turntable', amplifier: 'ax9-valve-amplifier', speakers: 'zx5-bookshelf-speakers' })).toEqual([
      'noPhono',
    ]);
    expect(problems({ source: 'tt1-turntable', speakers: 'zx7-speaker' })).toEqual([]);
  });
  it('hears when the valves are too weak', () =>
    expect(problems({ source: 'sx1-streamer', amplifier: 'ax9-valve-amplifier', speakers: 'zx12-floor-speakers' })).toEqual([
      'tooLittlePower',
    ]));
  it('fixes itself with what it suggests', () => {
    const broken = system({ source: 'tt5-turntable', speakers: 'zx12-floor-speakers' });
    const fixed = judge(broken).problems.reduce<System>((now, { fix }) => ({ ...now, ...fix }), broken);
    expect(judge(fixed).problems).toEqual([]);
  });
  it('says so when the amplifier is not needed, unless the turntable is why it is there', () => {
    const remarks = (source: System['source']) => judge(system({ source, amplifier: 'ax1-amplifier', speakers: 'zx9-speaker' })).remarks;
    expect(remarks('sx1-streamer').map(({ kind }) => kind)).toEqual(['needlessAmplifier']);
    expect(remarks('tt5-turntable')).toEqual([]);
  });
  it('goes to the address and back, without what does not belong', () => {
    expect(readSystem(writeSystem(READY_SYSTEMS.dream))).toEqual(READY_SYSTEMS.dream);
    expect(readSystem(new URLSearchParams('source=zx9-speaker&sub=x'))).toEqual(EMPTY_SYSTEM);
  });
});
