import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  // --- LOGIN TRADICIONAL ---
  async signIn(email: string, pass: string) {
    const user = await this.usersService.findOneByEmail(email);

    if (!user) {
      console.error(`[Auth] Login fallido: El email ${email} no existe.`);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const isMatch = await bcrypt.compare(pass, user.password);
    if (!isMatch) {
      console.error(`[Auth] Login fallido: Contraseña incorrecta para ${email}.`);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    return this.generateToken(user);
  }

  // --- NUEVO: LOGIN CON GOOGLE (SIN CONTRASEÑA) ---
  async signInGoogle(googleUser: any) {
    // 1. Buscamos si el usuario ya existe en MySQL
    let user = await this.usersService.findOneByEmail(googleUser.email);

    // 2. Si NO existe, lo creamos automáticamente
    if (!user) {
      console.log(`[Auth] Registrando nuevo usuario de Google: ${googleUser.email}`);
      // Asegúrate de que tu usersService tenga un método create o similar
      user = await this.usersService.create({
        email: googleUser.email,
        name: googleUser.firstName,
        password: '', // O un hash vacío, ya que entrará por Google
        role: 'MEDICO',  // Rol por defecto
      });
    }

    // 3. Generamos el token directamente
    return this.generateToken(user);
  }

  // --- MÉTODO PRIVADO PARA GENERAR EL TOKEN (Para no repetir código) ---
  private async generateToken(user: any) {
    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role 
    };
    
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