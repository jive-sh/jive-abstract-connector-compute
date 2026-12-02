import { describe, expect, test } from "bun:test";
import { compute } from "../src/index";

const { worker, volume } = compute.resourceTypes;

describe("worker and volume ids", () => {
  test.each([
    { name: "a pool and a name", text: "decomp/run-12-compile", parsed: { id: "decomp/run-12-compile", reach: "decomp" } },
    { name: "one character each", text: "a/b", parsed: { id: "a/b", reach: "a" } },
  ])("$name parse into the pool the reach names", ({ text, parsed }) => {
    expect(worker.id.parse(text)).toMatchObject(parsed);
    expect(volume.id.parse(text)).toMatchObject(parsed);
  });

  test.each([
    { name: "no pool", text: "run-12" },
    { name: "a third part", text: "decomp/run/12" },
    { name: "capitals, which machine names would fold", text: "Decomp/run" },
    { name: "a leading dash", text: "decomp/-run" },
    { name: "a trailing dash", text: "decomp/run-" },
    { name: "a dot", text: "decomp/run.1" },
    { name: "41 characters", text: `decomp/${"a".repeat(41)}` },
    { name: "every resource", text: "decomp/*" },
  ])("$name is refused", ({ text }) => {
    expect(worker.id.parse(text)).toBeNull();
  });
});

describe("where a worker is made", () => {
  test("is its pool: a grant of run on a pool lets a holder start workers there", () => {
    const spec = {
      pool: "decomp", name: "run-1", image: "ghcr.io/acme/step:1", command: [], environment: {}, cpus: 4, memoryGib: 8,
      volumes: [], network: { kind: "none" as const }, timeoutSeconds: 600,
    };
    const place = worker.createdIn.read(spec);
    expect(place).toMatchObject({ id: "decomp", reach: "decomp" });
    expect(worker.createdIn.write(spec, place!)).toEqual(spec);
  });

  test("a volume is made at its own id", () => {
    const spec = { pool: "decomp", name: "compiler-cache", sizeGib: 50, region: "atl1" };
    expect(volume.createdIn.read(spec)).toMatchObject({ id: "decomp/compiler-cache", reach: "decomp" });
  });
});

describe("permissions", () => {
  test.each([{ type: worker, name: "worker" }, { type: volume, name: "volume" }])("every function of a $name needs a permission it declares", ({ type }) => {
    for (const permission of Object.values(type.requires)) expect(type.permissions).toContain(permission);
  });

  test("running a worker never needs administering the pool, and listing does", () => {
    expect([worker.requires.create, worker.requires.get, worker.requires.remove]).toEqual(["run", "run", "run"]);
    expect(worker.requires.list).toBe("administer");
  });
});
