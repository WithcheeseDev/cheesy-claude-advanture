<!-- AUTO-GENERATED: Project Direction (project-director-collab-team) -->

# ทิศทางโปรเจกต์ — cheesy-claude-advanture

## Vision
แอป desktop บน Mac (native app จริง ไม่ใช่หน้า HTML) สำหรับ **visualize working flow ของ collab teams** (เช่น lazy-business-team-collab และทีมอื่นๆ) — แทนที่ dashboard HTML แบบเดิมที่แต่ละ skill เปิดใน browser ด้วยแอปเดียวที่ดู flow ของทุกทีมได้ ในสไตล์เกม 2D

## Target Users
นักพัฒนาที่ใช้ Claude Code (เริ่มจากผู้ใช้ collab-team skills เป็นหลัก)

## Scope
**In-scope (ปัจจุบัน → step 2):**
- โครง Tauri v2 clean architecture รันขึ้นหน้าต่าง (เสร็จแล้ว)
- visualization loop: อ่าน `activity.jsonl` จาก run folders จริง **ทั้ง 3 แหล่ง** — `~/.claude/team-runs/`, `~/.claude/business-plans/`, `~/.claude/project-directions/` — แล้ว render live feed ในแอป

**Out-of-scope:** multiplayer · save-cloud · mobile

## Tech Direction
- Tauri v2.11 + React 19 + Vite 7 + TS (ลงแล้ว) — package manager = **bun** (lockfile `bun.lock`)
- Two-layer clean architecture (ลงแล้ว): `main.rs` shim → `lib.rs` (composition root, single `invoke_handler`, `.manage()`) → `commands/<domain>.rs` → `core/<domain>_service.rs` + `error.rs` — `core/` ห้าม `import tauri::` เด็ดขาด
- IPC: `Result<T, Error>` (thiserror + Serialize, tagged `{kind, message}`), ชื่อ command = snake_case ตรงตาม Rust fn (Tauri ไม่แปลงชื่อ command — แปลงแค่ arg keys), payload fields camelCase
- **Step-2 guideline:** requirement คือ live latency ≤2s จาก event ลงไฟล์ → เห็นในแอป; mechanism (polling vs file watcher/notify + `app.emit()`) **ให้ architect ของทีม step 2 ตัดสิน** — direction ไม่ล็อค; event emission อยู่ที่ boundary (commands layer) เท่านั้น เพื่อคง `core/` pure; ถ้า lock ถูกถือข้าม `.await` เมื่อไร เปลี่ยน `std::sync::Mutex` → `tokio::sync::Mutex` ตามที่ architecture doc flag ไว้

## Roadmap Priorities
1. ~~init โครง Tauri v2 clean architecture~~ ✅ (6a4f6c6, 823ea8e, ab083cc)
2. **visualization loop** — อ่าน `activity.jsonl` ทั้ง 3 แหล่ง → render live feed (≤2s)
3. ตกแต่ง UI/assets สไตล์ 2D game

## Conventions
- Commit message format: `[<Prefix 2 ตัว>-<TaskNo ≥3 หลัก>][Summarize Feature Name] <Task summary>` — prefix โปรเจกต์นี้ = `CA`, TaskNo เริ่ม `001` นับต่อเนื่องต่อ task (เช่น `[CA-001][Visualization Loop] add activity reader service`); commits เดิมก่อนกติกานี้ไม่ต้อง retroactive
- Version control: ใช้ **gitflow** เสมอ — `main` (production) / `develop` (integration) / `feature/CA-<NNN>-<slug>` / `release/*` / `hotfix/*`; งาน feature ทุกชิ้นแตก `feature/...` จาก `develop` แล้ว merge กลับ `develop`, **ห้าม commit ตรงเข้า `main`**; จัดการผ่าน gitflow-manager agent หรือ `/gitflow` skill
- Clean arch guard: `core/` ห้าม `import tauri::` — บังคับผ่าน review ทุกครั้ง
- Tests 3 ชั้นต่อ feature: core unit (`cargo test`) / command (`tauri::test`) / frontend (`mockIPC` + vitest) — macOS E2E ceiling = mockIPC
- ใช้ **bun** แทน npm เสมอ: `bun install` / `bun run tauri dev` / `bun run build` — frontend tests ต้องใช้ `bun run test` (vitest) **ห้าม `bun test`** (นั่นคือ test runner ของ bun เอง คนละตัว)
- **ห้ามใช้ `create-tauri-app -f` หรือ scaffold force ใดๆ ใน repo ที่มีไฟล์แล้ว** (เหตุการณ์จริง: ลบ CLAUDE.md + docs/ ทิ้ง) — ใช้ temp-dir + move-in เสมอ

<!-- /AUTO-GENERATED: Project Direction -->
