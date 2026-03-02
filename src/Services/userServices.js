class UserService {
  constructor(prisma) {
    this.prisma = prisma;
  }

  // Mengambil daftar user berdasarkan role tertentu
  async getUsersByRole(role) {
    return this.prisma.user.findMany({
      where: { role },
      select: { id: true, username: true },
    });
  }

  // Mencari user berdasarkan username untuk login
  async findUserByUsername(username) {
    return this.prisma.user.findUnique({
      where: { username },
    });
  }

  // Mengambil data user tanpa field sensitif
  async getSafeUserById(userId) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        role: true,
      },
    });
  }

  // Mengambil data user lengkap
  async findUserById(userId) {
    return this.prisma.user.findUnique({
      where: { id: userId },
    });
  }

  // Memeriksa apakah username sudah dipakai
  async isUsernameTaken(username, userIdToExclude) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        username,
        NOT: { id: userIdToExclude },
      },
    });

    return !!existingUser;
  }

  // Memperbarui data user
  async updateUserById(userId, updateData) {
    return this.prisma.user.update({
      where: { id: userId },
      data: updateData,
    });
  }
}

module.exports = UserService;