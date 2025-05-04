export class Page<T> {
  constructor(
    private readonly page: number,
    private readonly size: number,
    private readonly total: number,
    private readonly data: T[],
  ) {}

  getPage(): number {
    return this.page;
  }

  getSize(): number {
    return this.size;
  }

  getTotal(): number {
    return this.total;
  }

  getData(): T[] {
    return this.data;
  }
}
