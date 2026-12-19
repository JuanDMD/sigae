import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AccesosModule } from './modules/accesos/accesos.module';
import { AuthModule } from './modules/auth/auth.module';
import { CredencialesModule } from './modules/credenciales/credenciales.module';
import { EventosModule } from './modules/eventos/eventos.module';
import { UsuariosModule } from './modules/usuarios/usuarios.module';
import { DatabaseModule } from './shared/database/database.module';
import { SaludController } from './shared/http/salud.controller';
import { JwtAuthGuard } from './shared/seguridad/jwt-auth.guard';
import { RolesGuard } from './shared/seguridad/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '8h' },
      }),
    }),
    DatabaseModule,
    // Módulos de negocio (cada uno organizado en domain / application / infrastructure / presentation)
    UsuariosModule,
    AuthModule,
    EventosModule,
    CredencialesModule,
    AccesosModule,
  ],
  controllers: [SaludController],
  providers: [
    // Toda ruta exige JWT salvo las marcadas con @Publico(); luego se verifican los roles.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
