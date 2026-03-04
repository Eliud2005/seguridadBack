import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const { password, ...userData } = createUserDto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email: userData.email },
    });
    if (existingUser) throw new ConflictException('El correo ya está registrado');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    return this.prisma.user.create({
      data: {
        ...userData,
        password: hashedPassword,
      },
    });
  }

  // --- MÉTODOS DE SEGURIDAD PARA LA PRÁCTICA DE BITÁCORAS ---

  async incrementFailedAttempts(email: string): Promise<number> {
    const user = await this.prisma.user.update({
      where: { email },
      data: { failedAttempts: { increment: 1 } },
    });
    return user.failedAttempts;
  }

  async lockUser(email: string): Promise<void> {
    await this.prisma.user.update({
      where: { email },
      data: { isLocked: true },
    });
  }

  async resetFailedAttempts(email: string): Promise<void> {
    await this.prisma.user.update({
      where: { email },
      data: { failedAttempts: 0, isLocked: false },
    });
  }

  // --- MÉTODOS DE BÚSQUEDA ---

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        failedAttempts: true, // Útil para auditar desde el panel
        isLocked: true,
        createdAt: true,
      },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    const { password, ...result } = user;
    return result;
  }

  async findOneByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async remove(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}