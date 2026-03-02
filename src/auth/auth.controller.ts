import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
@Post('login')
@HttpCode(HttpStatus.OK)
signIn(@Body() signInDto: any) {
  // 🔍 Mira tu terminal de NestJS cuando des clic en login:
  console.log('Datos recibidos del Front:', signInDto); 
  
  // Si en la consola ves { email: '...', password: '...' }, usa:
  return this.authService.signIn(signInDto.email, signInDto.password);
  
  // Si en la consola ves { email: '...', pass: '...' }, usa:
  // return this.authService.signIn(signInDto.email, signInDto.pass);
}
}