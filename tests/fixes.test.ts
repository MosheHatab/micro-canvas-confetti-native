import { afterEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_PHYSICS, SIMULATION_TIME_SCALE, TICKS_PER_SECOND } from "../src/constants";
import { createBatch, ParticleEngine } from "../src/engine";
import { integrateParticle, spawnParticles } from "../src/physics/spawn";
import { createSequenceRunner } from "../src/sequence";
import type { Particle } from "../src/types";
import { parseConfettiOptions } from "../src/utils/validation";

const BOUNDS = { x: 0, y: 0, width: 400, height: 800 };

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

function pieceWithTicks(ticks: number): Particle {
	const [piece] = spawnParticles(parseConfettiOptions({ particleCount: 1, ticks }, { x: 0, y: 0 }));
	return piece as Particle;
}

/** One real second of simulation at the given refresh rate. */
function runOneSecond(piece: Particle, hz: number): void {
	for (let frame = 0; frame < hz; frame++) {
		integrateParticle(piece, (1 / hz) * SIMULATION_TIME_SCALE, DEFAULT_PHYSICS);
	}
}

describe("lifetime is refresh-rate independent", () => {
	it("uses the same ticks per real second at 60 Hz and 120 Hz", () => {
		const at60 = pieceWithTicks(200);
		const at120 = pieceWithTicks(200);
		runOneSecond(at60, 60);
		runOneSecond(at120, 120);
		expect(at60.ticks).toBeCloseTo(200 - TICKS_PER_SECOND, 5);
		expect(at120.ticks).toBeCloseTo(at60.ticks, 5);
	});
});

describe("sequence cancel", () => {
	it("settles the promise", async () => {
		vi.useFakeTimers();
		const burst = vi.fn();
		const handle = createSequenceRunner(burst)([
			{ delay: 0, options: {} },
			{ delay: 1000, options: {} },
		]);
		vi.advanceTimersByTime(10);
		handle.cancel();
		await expect(handle.promise).resolves.toBeUndefined();
		expect(burst).toHaveBeenCalledTimes(1);
	});
});

describe("per-burst reset", () => {
	it("stops only its own burst", async () => {
		const engine = new ParticleEngine();
		engine.attach(BOUNDS, () => undefined);
		const first = createBatch();
		const second = createBatch();
		engine.burst({ particleCount: 5 }, first.batch);
		engine.burst({ particleCount: 7 }, second.batch);

		engine.resetBatch(first.batch);

		await expect(first.promise).resolves.toBeUndefined();
		expect(engine.activeCount).toBe(7);
		expect(second.batch.remaining).toBe(7);
	});

	it("does not spawn a burst that was reset before the host mounted", () => {
		const engine = new ParticleEngine();
		const { batch } = createBatch();
		engine.burst({ particleCount: 5 }, batch);
		engine.resetBatch(batch);
		engine.attach(BOUNDS, () => undefined);
		expect(engine.activeCount).toBe(0);
	});
});

describe("one drawing host", () => {
	it("ignores a second host and lets it unmount without clearing the first", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
		const engine = new ParticleEngine();
		const firstHost = {};
		const secondHost = {};
		expect(engine.attach(BOUNDS, () => undefined, firstHost)).toBe(true);
		engine.burst({ particleCount: 5 }, createBatch().batch);

		expect(engine.attach(BOUNDS, () => undefined, secondHost)).toBe(false);
		engine.detach(secondHost);

		expect(engine.activeCount).toBe(5);
		expect(engine.isAttached).toBe(true);
		expect(warn).toHaveBeenCalled();
	});
});
