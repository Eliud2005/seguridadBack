import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import mysql from 'mysql2/promise';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy {

  constructor() {
    super({
    });
  }

  async onModuleInit() {
    await this.$connect();
    console.log('✅ Prisma 7 conectado con mysql2');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}