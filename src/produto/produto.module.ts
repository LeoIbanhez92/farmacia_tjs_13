import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ProdutoController } from "./controllers/produto.controller";
import { ProdutoService } from "./services/produto.service";
import { Produto } from "./entities/produto.entity";
import { CategoriaModule } from "../categoria/categoria.modules";



@Module({
    imports:[TypeOrmModule.forFeature([Produto]), CategoriaModule],
    controllers:[ProdutoController],
    providers:[ProdutoService],
    exports:[]
})
export class ProdutoModule{}