export interface OutputBoundary<TOutput> {
  present(output: TOutput): void;
}
