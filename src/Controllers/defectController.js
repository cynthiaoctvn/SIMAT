class DefectController {
  constructor(defectService) {
    this.defectService = defectService;

    this.createIssueController = this.createIssueController.bind(this);
    this.getActiveIssueController = this.getActiveIssueController.bind(this);
  }

  async createIssueController(req, res) {
    try {
      const result = await this.defectService.createIssue(req.body);

      return res.status(201).json({
        message: "Defect successfully created",
        data: result,
      });
    } catch (err) {
      console.error("CREATE DEFECT ERROR:", err);

      return res.status(400).json({ 
        message: err.message,
      });
    }
  }

  async getActiveIssueController(req, res) {
    try {
      const { testSpecId } = req.query;

      if (!testSpecId) {
        return res.status(400).json({ message: "testSpecId must be sent" });
      }

      const data = await this.defectService.getActiveIssue(testSpecId);

      return res.status(200).json({ data }); 
    } catch (err) {
      console.error("GET ACTIVE ISSUE ERROR:", err.message);
      return res.status(400).json({ message: err.message });
    }
  };

}

module.exports = DefectController;