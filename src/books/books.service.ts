import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { subject } from '@casl/ability';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { CaslAbilityFactory } from '../casl/casl-ability.factory.js';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book) private readonly bookRepository: Repository<Book>,
    private readonly abilityFactory: CaslAbilityFactory,
  ) {}

  async create(dto: CreateBookDto, userId: string): Promise<Book> {
    const book = this.bookRepository.create({ ...dto, createdById: userId });
    return this.bookRepository.save(book);
  }

  async findAll(userId: string): Promise<Book[]> {
    const ability = await this.abilityFactory.createForUser(userId);
    if (ability.can('read', 'Book')) return this.bookRepository.find();
    const owned = await this.bookRepository.findBy({ createdById: userId });
    return owned.filter((book) => ability.can('read', subject('Book', book)));
  }

  async findOne(id: string, userId: string): Promise<Book> {
    const book = await this.bookRepository.findOneBy({ id });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    const ability = await this.abilityFactory.createForUser(userId);
    if (!ability.can('read', subject('Book', book)))
      throw new ForbiddenException('Anda tidak memiliki akses ke buku ini');
    return book;
  }

  async update(id: string, dto: UpdateBookDto, userId: string): Promise<Book> {
    const book = await this.bookRepository.findOneBy({ id });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    const ability = await this.abilityFactory.createForUser(userId);
    if (!ability.can('update', subject('Book', book)))
      throw new ForbiddenException(
        'Anda hanya boleh mengubah buku yang menjadi milik Anda',
      );
    return this.bookRepository.save(this.bookRepository.merge(book, dto));
  }

  async remove(
    id: string,
    userId: string,
  ): Promise<{ message: string; deletedId: string }> {
    const book = await this.bookRepository.findOneBy({ id });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    const ability = await this.abilityFactory.createForUser(userId);
    if (!ability.can('delete', subject('Book', book)))
      throw new ForbiddenException(
        'Anda tidak memiliki akses untuk menghapus buku ini',
      );
    await this.bookRepository.softRemove(book);
    return { message: `Buku ${id} berhasil dihapus`, deletedId: id };
  }
}
