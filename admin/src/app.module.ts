import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import configuration from './config/configuration';
import { validateEnv } from './config/env.validation';
import { DatabaseModule } from './database/database.module';
import { AdminsModule } from './modules/admins/admins.module';
import { AuthModule } from './modules/auth/auth.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { ClientsModule } from './modules/clients/clients.module';
import { ContactModule } from './modules/contact/contact.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { HomeContentModule } from './modules/home-content/home-content.module';
import { MessagesModule } from './modules/messages/messages.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ServicesModule } from './modules/services/services.module';
import { SettingsModule } from './modules/settings/settings.module';
import { TeamModule } from './modules/team/team.module';
import { UploadsModule } from './modules/uploads/uploads.module';

@Module({
  imports: [
    // ── Infrastructure ──
    ConfigModule.forRoot({ isGlobal: true, load: [configuration], validate: validateEnv }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    DatabaseModule,
    AuthModule,
    UploadsModule,

    // ── One module per admin sidebar item ──
    DashboardModule, //    Dashboard
    ProjectsModule, //     Projects
    CategoriesModule, //   Categories
    ServicesModule, //     Services
    TeamModule, //         Team
    ClientsModule, //      Clients
    HomeContentModule, //  Home Page
    ContactModule, //      Contact & Social
    MessagesModule, //     Messages
    SettingsModule, //     Settings
    AdminsModule, //       Admins (super admin only)
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
