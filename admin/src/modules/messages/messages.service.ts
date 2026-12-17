import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { CollectionService } from '../../common/services/collection.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { Message } from './message.entity';

@Injectable()
export class MessagesService extends CollectionService<Message> {
  protected readonly label = 'Message';
  private readonly logger = new Logger(MessagesService.name);

  constructor(@InjectRepository(Message) repo: Repository<Message>) {
    super(repo);
  }

  /** Public contact form. New messages go to the top of the inbox (order 0). */
  async submit(dto: CreateMessageDto): Promise<Message> {
    const record: Message = this.repo.create({
      id: randomUUID(),
      name: dto.name.trim(),
      email: dto.email.trim(),
      message: dto.message.trim(),
      createdAt: new Date().toISOString(),
      read: false,
    });

    if (dto.website) {
      // Honeypot filled: pretend it worked, store nothing.
      this.logger.warn(`Dropped spam message from ${dto.email}`);
      return { ...record, order: 0 };
    }

    await this.repo.manager.transaction(async (em) => {
      // Shift everything down so the newest message is first.
      await em
        .createQueryBuilder()
        .update(Message)
        .set({ order: () => 'sort_order + 1' })
        .execute();
      await em.save(Message, { ...record, order: 0 });
    });
    return this.findOne(record.id);
  }

  countUnread() {
    return this.repo.countBy({ read: false });
  }
}
