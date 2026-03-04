import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import { SecurityLogger } from './services/security-logger.service'; // Asegúrate de crear este archivo
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private securityLogger: SecurityLogger, // Inyectamos el logger físico
  ) {}

  // --- LOGIN TRADICIONAL ---
  async signIn(email: string, pass: string, ip: string) {
    const user = await this.usersService.findOneByEmail(email);

    // 1. Verificar si el usuario existe
    if (!user) {
      this.securityLogger.warn(`FALLO: Intento con email inexistente: ${email} - IP: ${ip}`);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 2. PUNTO CRÍTICO: Verificar si la cuenta está bloqueada (CRITICAL)
    if (user.isLocked) {
      this.securityLogger.error(`CRITICAL: Intento de acceso en CUENTA BLOQUEADA: ${email} - IP: ${ip}`);
      throw new UnauthorizedException('Cuenta bloqueada temporalmente por seguridad.');
    }

    const isMatch = await bcrypt.compare(pass, user.password);

    if (!isMatch) {
      // Incrementamos intentos en la base de datos
      const attempts = await this.usersService.incrementFailedAttempts(email);

      if (attempts >= 5) {
        // 3. PUNTO CRÍTICO: Bloqueo de cuenta tras 5 intentos (CRITICAL)
        await this.usersService.lockUser(email);
        this.securityLogger.error(`CRITICAL: Cuenta BLOQUEADA tras 5 fallos: ${email} - IP: ${ip}`);
      } else {
        // 4. ADVERTENCIA: Intento fallido (WARN)
        this.securityLogger.warn(`FALLO: Credenciales incorrectas para ${email} (Intento ${attempts}/5) - IP: ${ip}`);
      }
      
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 5. ÉXITO: Usuario autenticado (INFO)
    // REGLA DE ORO: Solo registramos el email, nunca el "pass"
    this.securityLogger.log(`INFO: Inicio de sesión exitoso - Usuario: ${email}`);
    
    // Limpiamos intentos fallidos al tener éxito
    await this.usersService.resetFailedAttempts(email);

    return this.generateToken(user);
  }

  // --- LOGIN CON GOOGLE ---
  async signInGoogle(googleUser: any) {
    let user = await this.usersService.findOneByEmail(googleUser.email);

    if (!user) {
      this.securityLogger.log(`INFO: Nuevo registro via Google: ${googleUser.email}`);
      user = await this.usersService.create({
        email: googleUser.email,
        name: googleUser.firstName,
        password: '', 
        role: 'MEDICO',
      });
    }

    this.securityLogger.log(`INFO: Login Google exitoso - Usuario: ${googleUser.email}`);
    return this.generateToken(user);
  }

  private async generateToken(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: await this.jwtService.signAsync(payload),
      user: {
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  }
}