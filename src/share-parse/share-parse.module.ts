import { Module } from '@nestjs/common';
import { MediaParserModule } from '../media-parser/media-parser.module';
import { ShareParseController } from './share-parse.controller';
import { ShareParseService } from './share-parse.service';

@Module({
  imports: [MediaParserModule],
  controllers: [ShareParseController],
  providers: [ShareParseService],
})
export class ShareParseModule {}
