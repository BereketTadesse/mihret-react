import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../categories/category.entity';
import { Client } from '../clients/client.entity';
import { Message } from '../messages/message.entity';
import { Project } from '../projects/project.entity';
import { Service } from '../services/service.entity';
import { TeamMember } from '../team/team-member.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Project) private readonly projects: Repository<Project>,
    @InjectRepository(Category) private readonly categories: Repository<Category>,
    @InjectRepository(Service) private readonly services: Repository<Service>,
    @InjectRepository(TeamMember) private readonly team: Repository<TeamMember>,
    @InjectRepository(Client) private readonly clients: Repository<Client>,
    @InjectRepository(Message) private readonly messages: Repository<Message>,
  ) {}

  async stats() {
    const [projects, published, featured, categories, services, team, clients, messages, unread, recentMessages] =
      await Promise.all([
        this.projects.count(),
        this.projects.countBy({ published: true }),
        this.projects.countBy({ featured: true }),
        this.categories.count(),
        this.services.count(),
        this.team.count(),
        this.clients.count(),
        this.messages.count(),
        this.messages.countBy({ read: false }),
        this.messages.find({ order: { createdAt: 'DESC' }, take: 5 }),
      ]);
    return {
      projects: { total: projects, published, drafts: projects - published, featured },
      categories,
      services,
      team,
      clients,
      messages: { total: messages, unread },
      recentMessages,
    };
  }
}
