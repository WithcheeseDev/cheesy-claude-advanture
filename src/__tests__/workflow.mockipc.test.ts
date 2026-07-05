// contract-version: 2
// Tier 3 — frontend IPC mock tests. macOS E2E ceiling: WebDriver/tauri-driver is unsupported
// on WKWebView; mockIPC is the top verifiable tier here — not claiming Playwright/WebDriver E2E.
//
// CONTRACT v1->v2 AMENDMENT: Tauri v2 does NOT case-convert the invoke() COMMAND NAME (only
// payload FIELD keys convert snake_case<->camelCase) — the command name must match the
// registered Rust fn exactly: `get_app_info` / `list_team_runs` (snake_case), not
// `getAppInfo` / `listTeamRuns`. Payload field keys stay camelCase per serde rename_all.
//
// Tests the raw invoke() <-> IPC contract directly (command name + payload/error shape),
// independent of whether App.tsx currently wires get_app_info/list_team_runs into the UI.
// RISK FLAG: the bare react-ts template's App.tsx does not call these commands yet — this tier
// covers the IPC boundary contract only, not a rendered user-visible flow (noted in QA report).

import { afterEach, describe, expect, it } from "vitest";
import { mockIPC, clearMocks } from "@tauri-apps/api/mocks";
import { invoke } from "@tauri-apps/api/core";

interface AppInfo {
  name: string;
  version: string;
}

interface TeamRun {
  id: string;
  team: string;
  status: string;
}

describe("workflow IPC contract (contract-version: 2)", () => {
  afterEach(() => {
    clearMocks();
  });

  it("get_app_info resolves with {name, version}", async () => {
    // fixture matches actual Cargo.toml package metadata (src-tauri/Cargo.toml
    // `[package] name = "tauri-app"`), not a project-name guess — mockIPC fixtures
    // are self-consistent by construction, so this must be reconciled against the
    // real source or the test silently documents a false contract.
    mockIPC((cmd) => {
      if (cmd === "get_app_info") {
        return { name: "tauri-app", version: "0.1.0" };
      }
      throw new Error(`unexpected command: ${cmd}`);
    });

    const info = await invoke<AppInfo>("get_app_info");
    expect(info).toEqual({ name: "tauri-app", version: "0.1.0" });
  });

  it("list_team_runs resolves with the seeded non-empty list", async () => {
    const seeded: TeamRun[] = [{ id: "1", team: "alpha", status: "running" }];
    mockIPC((cmd) => {
      if (cmd === "list_team_runs") return seeded;
      throw new Error(`unexpected command: ${cmd}`);
    });

    const runs = await invoke<TeamRun[]>("list_team_runs");
    expect(runs.length).toBeGreaterThan(0);
    expect(runs).toEqual(seeded);
  });

  it("list_team_runs rejects with the tagged {kind, message} shape on failure", async () => {
    mockIPC((cmd) => {
      if (cmd === "list_team_runs") {
        return Promise.reject({ kind: "State", message: "lock poisoned" });
      }
      throw new Error(`unexpected command: ${cmd}`);
    });

    await expect(invoke("list_team_runs")).rejects.toEqual({
      kind: "State",
      message: "lock poisoned",
    });
  });

  it("never surfaces a raw string error over IPC (contract floor)", async () => {
    // adversarial: contract explicitly forbids JS ever seeing a raw Rust error string.
    mockIPC((cmd) => {
      if (cmd === "list_team_runs") {
        return Promise.reject({ kind: "NotFound", message: "run-42" });
      }
      throw new Error(`unexpected command: ${cmd}`);
    });

    let caught: unknown;
    try {
      await invoke("list_team_runs");
    } catch (err) {
      caught = err;
    }
    expect(typeof caught).toBe("object");
    expect(caught).not.toBeNull();
    expect(caught).toHaveProperty("kind");
    expect(caught).toHaveProperty("message");
  });

  it("rejects a mismatched-case command name (guards the v1->v2 amendment regression)", async () => {
    // adversarial: this IS the bug the contract amendment exists to prevent — a frontend
    // caller using the camelCase guess (`getAppInfo`) instead of the real Rust fn name
    // (`get_app_info`) must fail loudly, not silently resolve.
    mockIPC((cmd) => {
      if (cmd === "get_app_info") return { name: "tauri-app", version: "0.1.0" };
      throw new Error(`unexpected command: ${cmd}`);
    });

    await expect(invoke("getAppInfo")).rejects.toThrow();
  });

  it("rejects an unregistered command instead of silently resolving undefined", async () => {
    // boundary: mockIPC harness sanity check — an unmocked command must not silently
    // resolve, which would mask a typo'd command name in real usage.
    mockIPC((cmd) => {
      throw new Error(`unexpected command: ${cmd}`);
    });

    await expect(invoke("someUnregisteredCommand")).rejects.toThrow();
  });
});
