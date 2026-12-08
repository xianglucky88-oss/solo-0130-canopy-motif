import { decode } from '../domain/samples.js';
import { reviewRecording, listeningSample } from '../domain/listening-desk.js';
import assert from 'node:assert/strict';
import { run } from '../domain/run.js';
import { example, waveFile } from '../domain/example.js';

function scan(alter = () => {}) {
  const input = example();
  alter(input);
  return run(input);
}

export const scenarios = {
  review_mask() {
    const input = listeningSample();
    const cue = reviewRecording(input).pending[0];
    input.review.exclude = [{ from:cue.fromSample, to:cue.toSample }];
    assert(reviewRecording(input).maskedCount > 0);
    assert(reviewRecording(input).pending.every(row => row.fromSample >= cue.toSample || row.toSample <= cue.fromSample));
    input.review.votes = [{ cue:cue.cue, action:'accept' }];
    assert.throws(() => reviewRecording(input), /落入屏蔽区/);
  },
  review_montage() {
    const input = listeningSample();
    const original = decode(input.wave);
    const pending = reviewRecording(input).pending;
    assert(pending.length >= 2);
    input.review.votes = [...pending].reverse().map(item => ({ cue:item.cue, action:'accept' }));
    const result = reviewRecording(input);
    const output = decode(result.montage.wave);
    assert.equal(output.rate,result.rate);
    const [first,second] = result.montage.map;
    assert.equal(second.clipFrom - first.clipTo, Math.round(result.rate * .15));
    assert.deepEqual(output.samples.slice(first.clipTo,second.clipFrom),new Float64Array(second.clipFrom - first.clipTo));
    assert.deepEqual(output.samples.slice(second.clipFrom,second.clipTo),original.samples.slice(second.sourceFrom,second.sourceTo));
    input.review.votes[0].cue = 'stale';
    assert.throws(() => reviewRecording(input), /候选号已失效/);
  },
  wave() {
    assert.equal(scan().rate,8000);
    assert.equal(scan().sampleCount,24000);
    assert.throws(() => scan(input => { input.wave = Buffer.alloc(50).toString('base64'); }),/RIFF/);
  },
  window() {
    const output = scan();
    assert.equal(output.frameCount,372);
    assert.ok(output.analyzedSamples <= output.sampleCount);
    assert.throws(() => scan(input => { input.wave = waveFile(220,8000,() => 0); }),/完整分析窗/);
  },
  ridge() {
    assert.ok(scan().events[0].evidence.every(row => Math.abs(row.target - row.observed) < 24 && row.ratio >= 9));
    assert.equal(scan(input => { input.wave = waveFile(8000,8000,i => .3 * Math.sin(i / 8000 * 2 * Math.PI * 243)); }).events.length,0);
  },
  motif() {
    assert.throws(() => scan(input => { input.motif.knots[0].ms = 10; }),/从 0 毫秒/);
    assert.throws(() => scan(input => { input.motif.knots[2].hz = 5000; }),/模板频率/);
    assert.ok(scan().events.some(row => row.evidence.length === 5));
  },
  search() {
    const {events} = scan();
    assert.equal(events.length,2);
    assert.ok(events[0].fromSeconds > .4 && events[0].fromSeconds < .55);
    assert.ok(events[1].fromSeconds > 1.7 && events[1].fromSeconds < 1.85);
    assert.deepEqual(scan(input => { input.motif.knots[2].hz = 2400; }).events,[]);
  },
  suppression() {
    const result = scan();
    assert.ok(result.candidateCount > 2);
    assert.ok(result.events[0].toSample < result.events[1].fromSample);
    assert.throws(() => scan(input => { input.settings.speeds = [1,1]; }),/不同数值/);
  },
  boundary() {
    const result = scan();
    for (const row of result.events) {
      assert.equal(row.fromSample,row.evidence[0].sample);
      assert.equal(row.toSample,row.evidence.at(-1).sample + 256);
      assert.ok(row.toSample <= result.analyzedSamples);
    }
    assert.throws(() => scan(input => { input.settings.frame = 2048; input.settings.hop = 2048; }),/落在同一帧/);
  },
  preview() {
    const result = scan();
    assert.equal(result.wave.length,160);
    assert.equal(result.spectrum.values.length,140 * 64);
    assert.ok(result.spectrum.values.some(value => value > 90));
    assert.equal(result.spectrum.upperHz,4000);
  },
  report() {
    const input = example();
    const report = run(input);
    assert.deepEqual(run(JSON.parse(JSON.stringify(input))),report);
    assert.deepEqual(report.events.map(event => event.id),[1,2]);
  },
  budget() {
    assert.throws(() => scan(input => { input.wave = waveFile(8000 * 13,8000,() => 0); }),/12 秒/);
    assert.throws(() => scan(input => { input.settings.hop = 10; }),/帧移/);
  },
};
