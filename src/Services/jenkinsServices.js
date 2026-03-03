const axios = require("axios");

class JenkinsService {
  constructor() {
    this.baseUrl = process.env.JENKINS_URL;
    this.jobName = "eksekusi-ulang";

    this.auth = {
      username: process.env.JENKINS_USER,
      password: process.env.JENKINS_TOKEN,
    };

    if (!this.baseUrl) {
      throw new Error("JENKINS_URL not configured");
    }
  }

  // Helper
  normalizeSpecPath(specPath) {
    if (!specPath) return null;
    return specPath.split("#")[0];
  }

  // Trigger Rerun
  async triggerRerunSpec(specPath) {
    const cleanSpec = this.normalizeSpecPath(specPath);

    const url = `${this.baseUrl}/job/${this.jobName}/buildWithParameters`;

    const response = await axios.post(
      url,
      null,
      {
        params: { SPEC: cleanSpec },
        auth: this.auth,
      }
    );

    const queueUrl = response.headers.location;

    return {
      queueUrl,
      spec: cleanSpec,
    };
  }

  // Resolve Queue → Build
  async resolveQueue(queueUrl, retry = 20, delay = 1000) {
    if (!queueUrl || !queueUrl.startsWith("http")) {
      throw new Error(`queueUrl not valid: ${queueUrl}`);
    }

    for (let i = 0; i < retry; i++) {
      const res = await axios.get(`${queueUrl}api/json`, {
        auth: this.auth,
      });

      const executable = res.data.executable;

      if (executable) {
        return {
          buildNumber: executable.number,
          buildUrl: executable.url,
        };
      }

      await new Promise((r) => setTimeout(r, delay));
    }

    throw new Error("Queue timed out.");
  }

  // Build Progress
  async getBuildProgress(buildNumber) {
    const url = `${this.baseUrl}/job/${this.jobName}/${buildNumber}/api/json`;

    const { data } = await axios.get(url, {
      auth: this.auth,
    });

    const building = data.building;
    const result = data.result;

    let progress = building ? 50 : 100;

    return {
      progress,
      building,
      finished: !building,
      status: result || "RUNNING",
    };
  }

 
}

module.exports = JenkinsService;