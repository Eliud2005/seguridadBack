import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Esto hace que no tengas que importar el módulo en cada carpeta
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // ¡Esto es lo más importante!
})
export class PrismaModule {}