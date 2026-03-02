import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './user/user.module'; // Importamos el módulo de usuarios
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [UsersModule,PrismaModule,AuthModule,
   ConfigModule.forRoot({
      isGlobal: true, // Esto hace que puedas usar variables en todo el proyecto
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
