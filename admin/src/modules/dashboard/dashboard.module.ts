import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../categories/category.entity';
import { Client } from '../clients/client.entity';
import { Message } from '../messages/message.entity';
import { Project } from '../projects/project.entity';
import { Service } from '../services/service.entity';
import { TeamMember } from '../team/team-member.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [TypeOrmModule.forFeature([Project, Category, Service, TeamMember, Client, Message])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
