import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../user/user.module'; // Importante importar el módulo de usuario
import { jwtConstants } from './constants';
import { GoogleStrategy } from './strategies/google.strategy';
import { SecurityLogger } from './services/security-logger.service';
@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      global: true,
      secret: jwtConstants.secret, // En producción usa process.env.JWT_SECRET
      signOptions: { expiresIn: '1h' },
    }),
  ],
  providers: [AuthService,GoogleStrategy,SecurityLogger],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}