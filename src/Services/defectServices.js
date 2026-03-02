class DefectService {
  constructor(prisma) {
    this.prisma = prisma;
    this.ACTIVE_STATUSES = ["To Do", "In Progress", "Done"];
  }

  // normalisasi input priority
  normalizePriority(priority) {
    const v = (priority || "").toLowerCase().trim();
    if (v === "high") return "High";
    if (v === "medium") return "Medium";
    if (v === "low") return "Low";
    throw new Error("Invalid priority");
  }

  // service untuk create defect 
  async createIssue(payload) {
    const {
      testSpecId,
      testCaseId,
      title,
      assignDevId,
      priority,
      notes,
    } = payload;

    // validasi wajib isi: title, assignDevId, priority
    if (!title || !assignDevId || !priority) {
      throw new Error("Title, assigned developer, and priority are required");
    }
    // validasi panjang karakter notes
    if (notes && notes.length > 255) {
      throw new Error("Notes must not exceed 255 characters");
    }

    if (!testSpecId && !testCaseId) {
      throw new Error("Either testSpecId or testCaseId is required");
    }

    // cari test_spec untuk ambil suiteName
    const testSpec = await this.prisma.test_specs.findFirst({
      where: testSpecId
        ? { id: Number(testSpecId) } // kalau testSpecId ada, request string -> jadi number
        : { testCaseId }, // kalau tidak ada, tidak di-number
      select: { id: true, suiteName: true },
    });

    if (!testSpec) {
      throw new Error("test specs not found");
    }

    // create defect
    const newTask = await this.prisma.task_management.create({
      data: {
        testSpecId: testSpec.id,
        suiteName: testSpec.suiteName,
        title,
        assignDevId: Number(assignDevId),
        priority: this.normalizePriority(priority),
        status: "To Do",
        notes: notes?.trim(),
        task_code: "TEMP",
      },
    });

    // generate format IS-001
    const formattedCode = `IS-${String(newTask.id).padStart(3, "0")}`;

    // update task_code dengan format final
    const updatedTask = await this.prisma.task_management.update({
      where: { id: newTask.id },
      data: { task_code: formattedCode },
    });

    return updatedTask;

  }

  // service ambil defect aktif based on testspecid
  async getActiveIssueByTestSpecId(testSpecId) {
    if (!testSpecId) throw new Error("testSpecId must be sent");

    // cari defect aktif berdasarkan spec id (fk)
    const activeDefect = await this.prisma.task_management.findFirst({
      where: {
        testSpecId: Number(testSpecId),
        status: { in: this.ACTIVE_STATUSES },
        is_hidden: false,  
      },
      select: {
        id: true, 
        assignDev: { select: { id: true, username: true } },
        priority: true,
        status: true,
        created_at: true, 
        updated_at: true, 

        reopenedAt: true,
        reopenedBy: true,
        reopened_by: { select: { id: true, username: true } },
      },
      orderBy: { id: "desc" }, // descending, ambil yg terbaru (paling besar)
    });

    return activeDefect;
  }
}

module.exports = DefectService;