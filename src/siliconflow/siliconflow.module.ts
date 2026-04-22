import { Module } from '@nestjs/common';
import { SiliconFlowService } from './siliconflow.service';

@Module({
  controllers: [],
  providers: [SiliconFlowService],
  exports: [SiliconFlowService],
})
export class SiliconflowModule { }
