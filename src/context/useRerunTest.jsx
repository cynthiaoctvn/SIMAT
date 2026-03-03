import { useState } from "react";
import API_BASE_URL from "../config/api";

export function useRerunTest() {
  const [isRerunning, setIsRerunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rerunTestName, setRerunTestName] = useState("");
  const [status, setStatus] = useState("idle"); 

  // =========================
  // TRIGGER RERUN TESTCASE
  // =========================
  const rerun = async (testCase) => {
    console.log("RERUN INPUT:", testCase);

    const resolveTestName = (tc = {}) =>
      tc.name ?? tc.testName ?? tc.suiteName ?? "-";

    try {
      setIsRerunning(true);
      setProgress(0);
      setRerunTestName(resolveTestName(testCase));
      setStatus("running");

      const testSpecId = testCase?.id ?? testCase?.testSpecId;
      if (!testSpecId) {
        throw new Error("testSpecId was not found in the test case.");
      }
      if (!testCase?.specPath) {
        throw new Error("specPath was not found in the test case.");
      }

      const res = await fetch(`${API_BASE_URL}/api/jenkins/rerun/spec`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", 
        body: JSON.stringify({
          scope: "SPEC", 
          target: testCase.specPath, 
          testSpecId, 
        }),
      });

      // handle respon trigger
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = payload?.message || "Rerun was rejected by the system.";
        throw new Error(msg);
      }

      const { queueUrl } = payload;
      if (!queueUrl) throw new Error("queueUrl was not found on the server.");

      // resolve queue -> build number
      let buildNumber = null;
      while (!buildNumber) {
        const q = await fetch(
          `${API_BASE_URL}/api/jenkins/queue/resolve?queueUrl=${encodeURIComponent(queueUrl)}`,
          { credentials: "include" }
        );
        const data = await q.json().catch(() => ({}));
        buildNumber = data.buildNumber;
        await new Promise((r) => setTimeout(r, 2000));
      }

      // polling progress build sampai finished
      let finished = false;
      while (!finished) {
        const p = await fetch(
          `${API_BASE_URL}/api/jenkins/build/${buildNumber}/progress`,
          { credentials: "include" }
        );
        const data = await p.json().catch(() => ({}));

        setProgress(data.progress ?? 0);
        finished = Boolean(data.finished);

        await new Promise((r) => setTimeout(r, 2000));
      }

      setProgress(100);
      setStatus("success");
      return true; 
    } catch (err) {
      console.error(err);
      setStatus("error");
      throw err;
    } finally {
      setIsRerunning(false);
    }
  };

  return {
    rerun,
    isRerunning,
    progress,
    rerunTestName,
    status,
  };
}
