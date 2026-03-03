class TestCaseGroupController {
  constructor(testCaseGroupService) {
    this.testCaseGroupService = testCaseGroupService;

    this.getGroupedTestCases =
      this.getGroupedTestCases.bind(this);
  }

  async getGroupedTestCases(req, res) {
    try {
      const result =
        await this.testCaseGroupService.getGroupedTestCases(
          req.user
        );

      res.json(result);
    } catch (err) {
      console.error(err);

      res.status(500).json({
        message: "Failed to get grouped test cases",
      });
    }
  }
}

module.exports = TestCaseGroupController;