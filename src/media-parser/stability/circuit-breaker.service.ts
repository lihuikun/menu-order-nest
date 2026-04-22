import { Injectable } from '@nestjs/common';

interface CircuitState {
  failures: number;
  openUntil: number;
}

@Injectable()
export class CircuitBreakerService {
  private readonly states = new Map<string, CircuitState>();
  private readonly failThreshold = 5;
  private readonly openMs = 30 * 1000;

  canPass(key: string): boolean {
    const state = this.states.get(key);
    if (!state) {
      return true;
    }
    if (state.openUntil > Date.now()) {
      return false;
    }
    if (state.openUntil !== 0) {
      this.states.set(key, { failures: 0, openUntil: 0 });
    }
    return true;
  }

  recordSuccess(key: string): void {
    this.states.set(key, { failures: 0, openUntil: 0 });
  }

  recordFailure(key: string): void {
    const current = this.states.get(key) ?? { failures: 0, openUntil: 0 };
    const failures = current.failures + 1;
    if (failures >= this.failThreshold) {
      this.states.set(key, { failures, openUntil: Date.now() + this.openMs });
      return;
    }
    this.states.set(key, { failures, openUntil: 0 });
  }
}
