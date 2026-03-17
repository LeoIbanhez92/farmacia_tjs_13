import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ILike, Repository } from "typeorm";
import { DeleteResult } from "typeorm/browser";
import { Categoria } from "../entities/categoria.entity";

@Injectable()
export class CategoriaService {

    constructor(
        @InjectRepository(Categoria)
        private categoriaRepository: Repository<Categoria>,
    ) { }

    async findAll(): Promise<Categoria[]> {

        //? SELECT * FROM tb_tema
        return this.categoriaRepository.find({
            
        });
    }

    //? CONSULTA POR ID

    async findById(id: number): Promise<Categoria> {
        
        const nome = await this.categoriaRepository.findOne({
            where: {
                id
            },
            
        })

        if (!nome)
            throw new HttpException('Nome não encontrada!', HttpStatus.NOT_FOUND);

        return nome;
    }

    //! CONSULTA POR DESCRIÇÃO

    async findAllByNome (nome: string): Promise<Categoria[]> {
        return this.categoriaRepository.find({
            where: {
                nome: ILike(`%${nome}%`),
            },
            
        })
    }

    async create(nome: Categoria): Promise<Categoria> {
        

        return await this.categoriaRepository.save(nome);
    }


    async update(nome: Categoria): Promise<Categoria> {
        

        if (!nome.id || nome.id <= 0)
            throw new HttpException("O ID do tema é inválido", HttpStatus.BAD_REQUEST);
        await this.findById(nome.id);

        return this.categoriaRepository.save(nome);
    }

    async delete(id: number): Promise<DeleteResult> {
        await this.findById(id);

        
        return this.categoriaRepository.delete(id);
    }


}