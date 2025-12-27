export interface BaseRepository<TModel> {
  findById(id: string): Promise<TModel | null>;
  list(params?: Record<string, unknown>): Promise<TModel[]>;
}
