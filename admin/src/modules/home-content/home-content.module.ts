import { Module } from '@nestjs/common';
import { ContentStoreModule } from '../content-store/content-store.module';
import { HomeContentController } from './home-content.controller';
import { HomeContentService } from './home-content.service';

@Module({
  imports: [ContentStoreModule],
  controllers: [HomeContentController],
  providers: [HomeContentService],
})
export class HomeContentModule {}
