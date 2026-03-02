import { Module } from '@nestjs/common';
import { UsersService } from '../user/user.service';
import { UsersController } from '../user/user.controller';
import { PrismaService } from '../prisma/prisma.service'; // Importamos el puente a MariaDB
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [UsersController],
  providers: [UsersService, PrismaService], // Registramos ambos servicios
  exports: [UsersService], // Exportamos el servicio para que AuthModule pueda usarlo después
})
export class UsersModule {}