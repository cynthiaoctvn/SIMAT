class AllureController {
  constructor(allureSyncServices) {
    this.allureSyncServices = allureSyncServices;

    this.syncAllure = this.syncAllure.bind(this);
  }

  async syncAllure(req, res) {
    try {
      // Menjalankan proses sinkronisasi Allure ke database
      const result = await this.allureSyncServices.syncAllureToDatabase();

      res.json({
        message: "Allure synced to database",
        result,
      });
    } catch (err) {

      console.error(err);

      res.status(500).json({
        message: "Failed to sync allure",
      });
    }
  }

}

module.exports = AllureController;