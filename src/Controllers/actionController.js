class ActionController {
  constructor(actionServices) {
    this.actionServices = actionServices;

    this.reopenTaskController = this.reopenTaskController.bind(this);
    this.completeTaskController = this.completeTaskController.bind(this);
  }

  // PATCH /api/issues/:id/reopen
  async reopenTaskController(req, res) {
    try {
      const taskId = Number(req.params.id);

      const updated = await this.actionServices.reopenTask(taskId, req.user.id);
      return res.json({ data: updated });
    } catch (e) {
      const msg = e.message || "Failed to reopen issue";

      if (msg.toLowerCase().includes("not found")) {
        return res.status(404).json({ message: msg });
      }
      if (msg.toLowerCase().includes("has not been marked as done")) {
        return res.status(400).json({ message: msg });
      }

      return res.status(500).json({ message: "Failed to reopen issue" });
    }
  };

  // PATCH /api/issues/:id/complete
  async completeTaskController(req, res) {
    try {
      const taskId = Number(req.params.id);

      const updated = await this.actionServices.completeTask(taskId);
      return res.json({ data: updated });
    } catch (e) {
      const msg = e.message || "Failed to complete issue";

      if (msg.toLowerCase().includes("not found")) {
        return res.status(404).json({ message: msg });
      }
      if (msg.toLowerCase().includes("has not been marked as done")) {
        return res.status(400).json({ message: msg });
      }

      return res.status(500).json({ message: "Failed to complete issue" });
    }
  }
}

module.exports = ActionController;