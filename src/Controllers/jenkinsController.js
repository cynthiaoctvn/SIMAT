class JenkinsController {
  constructor({ jenkinsService, testRunService, defectService }) {
    this.jenkinsService = jenkinsService;
    this.testRunService = testRunService;
    this.defectService = defectService;

    // bind methods
    this.rerunSpec = this.rerunSpec.bind(this);
    this.resolveQueueBuild = this.resolveQueueBuild.bind(this);
    this.getBuildProgress = this.getBuildProgress.bind(this);
  }

  // RERUN SPEC
  async rerunSpec(req, res) {
    try {
      const { scope, target, testSpecId } = req.body;

      if (!target) {
        return res.status(400).json({ message: "target must be provided" });
      }

      if (!testSpecId) {
        return res.status(400).json({ message: "testSpecId must be provided" });
      }

      const role = req.user?.role;
      if (!role) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const activeDefect =
        await this.defectService.getActiveIssueByTestSpecId(testSpecId);

      if (activeDefect) {
        const status = activeDefect.status;

        if (["To Do", "In Progress"].includes(status) && role !== "dev") {
          return res.status(403).json({
            message: "Rerun disallowed: DEV is still working on the defect.",
          });
        }

        if (status === "Done" && role !== "qa") {
          return res.status(403).json({
            message:
              "Rerun is not allowed: task already Done and handled by QA",
          });
        }
      }
      const { queueUrl } =
        await this.jenkinsService.triggerRerunSpec(target);

      this.testRunService
        .saveLatestTestRun({ scope, target })
        .catch((err) =>
          console.error("saveLatestTestRun failed:", err.message)
        );

      return res.json({
        message: "Successfully triggered Jenkins rerun",
        queueUrl,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to trigger Jenkins" });
    }
  }

  // RESOLVE QUEUE
  async resolveQueueBuild(req, res) {
    try {
      const { queueUrl } = req.query;

      if (!queueUrl) {
        return res.status(400).json({ message: "queueUrl is required" });
      }

      const result =
        await this.jenkinsService.resolveQueue(queueUrl);

      res.json(result);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  }

  // BUILD PROGRESS
  async getBuildProgress(req, res) {
    try {
      const { buildNumber } = req.params;

      const data =
        await this.jenkinsService.getBuildProgress(buildNumber);

      res.json(data);
    } catch (err) {
      console.error(err);
      res.status(500).json({
        message: "Failed to get build progress",
      });
    }
  }
}

module.exports = JenkinsController;