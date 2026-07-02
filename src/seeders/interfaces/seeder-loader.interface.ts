export interface SeederLoader {
  name: string;
  shouldRun(): Promise<boolean>;
  run(): Promise<void>;
}
