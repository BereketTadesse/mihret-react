import { Module } from '@nestjs/common';
import { ContentStoreModule } from '../content-store/content-store.module';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';

@Module({
  imports: [ContentStoreModule],
  controllers: [ContactController],
  providers: [ContactService],
})
export class ContactModule {}
