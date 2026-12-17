import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContentEntry } from './content-entry.entity';
import { ContentStoreService } from './content-store.service';

@Module({
  imports: [TypeOrmModule.forFeature([ContentEntry])],
  providers: [ContentStoreService],
  exports: [ContentStoreService],
})
export class ContentStoreModule {}
