import { Controller, Get, Post, Body, HttpCode, HttpStatus, UseGuards, Req, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import express from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // --- LOGIN TRADICIONAL ---
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async signIn(@Body() signInDto: any, @Req() req: express.Request) {
    // Captura de IP para trazabilidad (Requisito WARN)
    const clientIp = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    
    return await this.authService.signIn(
      signInDto.email, 
      signInDto.password, 
      clientIp as string
    );
  }

  // --- LOGIN CON GOOGLE ---
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth(@Req() _req) {}

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req, @Res() res: express.Response) {
    const googleUser = req.user;
    
    // El login de Google también genera un evento INFO
    const loginResult = await this.authService.signInGoogle(googleUser); 
    const token = loginResult.access_token;

    return res.redirect(`http://localhost:4200/auth-callback?token=${token}`);
  }
}