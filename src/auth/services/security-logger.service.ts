import { Injectable, LoggerService } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SecurityLogger implements LoggerService {
  // Define la ruta del archivo en la raíz del proyecto
  private logPath = path.join(process.cwd(), 'security_audit.log');

  // Nivel INFO: Éxitos
  log(message: string) {
    this.writeToFile('INFO', message);
  }

  // Nivel WARN: Fallos de credenciales
  warn(message: string) {
    this.writeToFile('WARN', message);
  }

  // Nivel CRITICAL (usamos error de Nest): Bloqueos
  error(message: string) {
    this.writeToFile('CRITICAL', message);
  }

  private writeToFile(level: string, message: string) {
    const timestamp = new Date().toLocaleString(); // Fecha y hora local
    const logEntry = `[${timestamp}] [${level}] ${message}\n`;

    // appendFile añade contenido sin borrar lo anterior
    fs.appendFile(this.logPath, logEntry, (err) => {
      if (err) {
        console.error('Error fatal: No se pudo escribir en el log de seguridad', err);
      }
    });
  }
}