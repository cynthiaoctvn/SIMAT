class TaskManagementService {
  constructor(prisma) {
    this.prisma = prisma;
    this.ALLOWED_STATUSES = ["To Do", "In Progress", "Done"];
  }

  // NORMALIZE PRIORITY
  normalizePriority(priority) {
    const v = (priority || "").toLowerCase().trim();
    if (v === "high") return "High";
    if (v === "medium") return "Medium";
    if (v === "low") return "Low";
    return priority; // fallback
  }

  // GET TASKS (WITH FILTER)
  async getTasks({ user, query }) {
    const {
      status = "all",
      priority = "all",
      assignee = "all",
      showHidden = "0",
    } = query;

    const where = {};

    // default: hidden tidak ditampilkan
    if (showHidden !== "1") {
      where.is_hidden = false;
    }

    // filter status
    if (status !== "all") {
      where.status = status;
    }

    // filter priority
    if (priority !== "all") {
      where.priority = this.normalizePriority(priority);
    }

    // authorization logic
    if (user.role === "dev") {
      where.assignDevId = user.id;
    } else if (assignee !== "all") {
      where.assignDevId = Number(assignee);
    }

    return this.prisma.task_management.findMany({
      where,
      include: {
        assignDev: {
          select: { id: true, username: true },
        },
      },
      orderBy: { created_at: "desc" },
    });
  }

  // UPDATE TASK STATUS
  async updateTaskStatus({ taskId, userId, newStatus }) {
    if (!this.ALLOWED_STATUSES.includes(newStatus)) {
      const err = new Error("Invalid status");
      err.code = 400;
      throw err;
    }

    const task = await this.prisma.task_management.findFirst({
      where: {
        id: Number(taskId),
        assignDevId: userId,
      },
    });

    if (!task) {
      const err = new Error("Task not found");
      err.code = 404;
      throw err;
    }

    if (task.status === "Done" && newStatus !== "Done") {
      const err = new Error(
        "Completed assignments cannot be returned."
      );
      err.code = 400;
      throw err;
    }

    return this.prisma.task_management.update({
      where: { id: Number(taskId) },
      data: { status: newStatus },
    });
  }
}

module.exports = TaskManagementService;