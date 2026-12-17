import { Message } from '../../messages/message.entity';

export class ProjectStatsDto {
  total: number;
  published: number;
  drafts: number;
  featured: number;
}

export class MessageStatsDto {
  total: number;
  unread: number;
}

export class DashboardStatsDto {
  projects: ProjectStatsDto;
  categories: number;
  services: number;
  team: number;
  clients: number;
  messages: MessageStatsDto;
  /** The 5 newest messages. */
  recentMessages: Message[];
}
