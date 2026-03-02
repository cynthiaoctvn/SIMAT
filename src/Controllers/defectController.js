class DefectController {
  constructor(defectService) {
    this.defectService = defectService;

    // Bind method supaya "this" tidak hilang saat dipakai di route
    this.createIssueController = this.createIssueController.bind(this);
    this.getActiveIssueController = this.getActiveIssueController.bind(this);
  }

  async createIssueController(req, res) {
    try {
      // ambil payload dari req.body (data dari user)
      const result = await this.defectService.createIssue(req.body);

      // kalau sukses, kirim response 201 created + data hasil create
      return res.status(201).json({
        message: "Defect successfully created",
        data: result,
      });
    } catch (err) {
      // gagal
      console.error("CREATE DEFECT ERROR:", err);

      // kirim response error ke user 
      return res.status(400).json({ // 400, error input/request (bad request)
        message: err.message,
      });
    }
  }


  async getActiveIssueController(req, res) {
    try {
      // ambil testSpecId dari query string
      const { testSpecId } = req.query;
      // validasi if !testspecid return error 400
      if (!testSpecId) {
        return res.status(400).json({ message: "testSpecId must be sent" });
      }

      // services (get data)
      const data = await this.defectService.getActiveIssueByTestSpecId(testSpecId);

      return res.status(200).json({ data }); // data bisa null
    } catch (err) {
      console.error("GET ACTIVE ISSUE ERROR:", err.message);
      return res.status(400).json({ message: err.message });
    }
  };

}

module.exports = DefectController;