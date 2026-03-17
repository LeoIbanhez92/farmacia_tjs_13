import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Produto } from "../entities/produto.entity";
import { ILike, Repository } from "typeorm";
import { DeleteResult } from "typeorm/browser";
import { CategoriaService } from "../../categoria/services/categoria.service";
import { formatarMoeda } from "../util/currency";


@Injectable()
export class ProdutoService {

    constructor(
        @InjectRepository(Produto)
        private produtoRepository: Repository<Produto>,
        private readonly categoriaService: CategoriaService
    ) { }

    
    private formatarProduto(produto: Produto) {
        return {
            ...produto,
            preco: formatarMoeda(Number(produto.preco))
        };
    }

    async findAll(): Promise<any[]> {
        const produtos = await this.produtoRepository.find({
            relations: { categoria: true }
        });
        return produtos.map(produto => this.formatarProduto(produto));
    }

    async findById(id: number): Promise<any> {
        const produto = await this.produtoRepository.findOne({
            where: { id },
            relations: { categoria: true }
        });
        if (!produto)
            throw new HttpException('Produto não encontrado!', HttpStatus.NOT_FOUND);
        return this.formatarProduto(produto);
    }

    async findAllByProduto(produto: string): Promise<any[]> {
        const produtos = await this.produtoRepository.find({
            where: { produto: ILike(`%${produto}%`) },
            relations: { categoria: true }
        });
        return produtos.map(produto => this.formatarProduto(produto));
    }

    async create(produto: Produto): Promise<any> {
        await this.categoriaService.findById(produto.categoria.id);
        const novoProduto = await this.produtoRepository.save(produto);
        
        return this.findById(novoProduto.id);
    }

    async update(produto: Produto): Promise<any> {
        if (!produto.id || produto.id <= 0)
            throw new HttpException("O ID do Produto é inválido", HttpStatus.BAD_REQUEST);

        await this.findById(produto.id);
        await this.categoriaService.findById(produto.categoria.id);

        const produtoAtualizado = await this.produtoRepository.save(produto);
        
        return this.findById(produtoAtualizado.id);
    }

    async delete(id: number): Promise<DeleteResult> {
        await this.findById(id);
        return this.produtoRepository.delete(id);
    }
}