import { Controller, Get, Post, Body, HttpCode, HttpStatus, UseGuards, Req, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express'; // <--- Si esto falla, asegúrate de tener instalado @types/express

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // --- LOGIN TRADICIONAL ---
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async signIn(@Body() signInDto: any) {
    return await this.authService.signIn(signInDto.email, signInDto.password);
  }

  // --- LOGIN CON GOOGLE ---
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth(@Req() _req) {
    // El Guard maneja la redirección a Google automáticamente
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req, @Res() res: Response) {
    // 1. Datos del perfil de Google (inyectados por Passport)
    const googleUser = req.user;
    
    // 2. Procesamos el login/registro en nuestro AuthService
    const loginResult = await this.authService.signInGoogle(googleUser); 
    
    const token = loginResult.access_token;

    // 3. Redirección final al frontend (Angular)
    // El token se pasa por la URL para que el componente auth-callback lo capture
    return res.redirect(`http://localhost:4200/auth-callback?token=${token}`);
  }
}