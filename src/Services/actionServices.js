const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function reopenTask(taskId, userId) {
  const oldTask = await prisma.task_management.findUnique({
    where: { id: Number(taskId) },
  });

  if (!oldTask) {
    throw new Error("Issue not found");
  }

  // hanya boleh reopen kalau status Done
  if (oldTask.status !== "Done") {
    throw new Error("Issue has not been marked as Done");
  }

  // Create issue baru
  const newTask = await prisma.task_management.create({
    data: {
      testSpecId: oldTask.testSpecId,
      suiteName: oldTask.suiteName,
      title: oldTask.title,
      assignDevId: oldTask.assignDevId,
      priority: oldTask.priority,
      status: "To Do",
      notes: oldTask.notes,

      task_code: "TEMP",
      relatedTaskId: oldTask.task_code, 

      reopenedAt: new Date(),
      reopenedBy: userId,
    },
  });

  // Generate task_code baru berdasarkan id
  const formattedCode = `IS-${String(newTask.id).padStart(3, "0")}`;

  const updatedTask = await prisma.task_management.update({
    where: { id: newTask.id },
    data: { task_code: formattedCode },
    include: {
      reopened_by: { select: { id: true, username: true } },
    },
  });

  return updatedTask;
}


async function completeTask(taskId) {
  const task = await prisma.task_management.findUnique({
    where: { id: Number(taskId) },
  });

  if (!task) {
    throw new Error("Issue not found");
  }

  if (task.status !== "Done") {
    throw new Error("Issue has not been marked as Done");
  }

  // soft hide
  return prisma.task_management.update({
    where: { id: task.id },
    data: {
      is_hidden: true,
      updated_at: new Date(),
    },
  });
}

module.exports = {
  reopenTask,
  completeTask,
};
