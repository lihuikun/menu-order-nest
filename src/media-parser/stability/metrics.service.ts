import { Injectable } from '@nestjs/common';

export interface MetricSnapshot {
  total: number;
  success: number;
  failed: number;
  averageLatencyMs: number;
}

@Injectable()
export class ParseMetricsService {
  private total = 0;
  private success = 0;
  private failed = 0;
  private totalLatency = 0;

  recordSuccess(latencyMs: number): void {
    this.total += 1;
    this.success += 1;
    this.totalLatency += latencyMs;
  }

  recordFailure(latencyMs: number): void {
    this.total += 1;
    this.failed += 1;
    this.totalLatency += latencyMs;
  }

  snapshot(): MetricSnapshot {
    return {
      total: this.total,
      success: this.success,
      failed: this.failed,
      averageLatencyMs: this.total === 0 ? 0 : Math.round(this.totalLatency / this.total),
    };
  }
}
