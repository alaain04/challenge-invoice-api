export abstract class PaginatedResponse<T> {
  constructor(
    private readonly data: T[],
    private readonly page: number,
    private readonly total: number,
  ) { }
}
