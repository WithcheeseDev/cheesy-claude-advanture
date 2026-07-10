import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import SplashScreen from "./components/splash/SplashScreen";
import "./App.css";

interface AppInfo {
  name: string;
  version: string;
}

interface TeamRun {
  id: string;
  team: string;
  status: string;
}

/** Mirrors the Rust `Error` enum tagged as `{ kind, message }` across IPC. */
interface IpcError {
  kind: "NotFound" | "State";
  message: string;
}

function isIpcError(value: unknown): value is IpcError {
  return (
    typeof value === "object" &&
    value !== null &&
    "kind" in value &&
    "message" in value
  );
}

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [teamRuns, setTeamRuns] = useState<TeamRun[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        const [info, runs] = await Promise.all([
          invoke<AppInfo>("get_app_info"),
          invoke<TeamRun[]>("list_team_runs"),
        ]);

        if (!isMounted) return;
        setAppInfo(info);
        setTeamRuns(runs);
        setError(null);
      } catch (err) {
        if (!isMounted) return;
        setError(isIpcError(err) ? err.message : "Failed to load dashboard.");
      }
    }

    void loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  if (showSplash) {
    return <SplashScreen onDone={() => setShowSplash(false)} />;
  }

  return (
    <main className="container">
      <h1>{appInfo ? `${appInfo.name} v${appInfo.version}` : "Loading..."}</h1>

      {error && <p role="alert">{error}</p>}

      <section>
        <h2>Team Runs</h2>
        <ul>
          {teamRuns.map((run) => (
            <li key={run.id}>
              {run.team} — {run.id} — {run.status}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export default App;
