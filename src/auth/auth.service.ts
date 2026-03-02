import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt'; // <--- 1. Importar bcrypt

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  async signIn(email: string, pass: string) {
    // Buscamos al usuario
    const user = await this.usersService.findOneByEmail(email);

    // 1. Validar si el usuario existe
    if (!user) {
      console.error(`[Auth] Login fallido: El email ${email} no existe.`);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 2. Validar la contraseña usando bcrypt
    // bcrypt.compare toma (texto_plano, hash_de_db)
    const isMatch = await bcrypt.compare(pass, user.password);

    if (!isMatch) {
      console.error(`[Auth] Login fallido: Contraseña incorrecta para ${email}.`);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 3. Generar el Payload
    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role 
    };
    
    // 4. Retornar Token y datos del usuario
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