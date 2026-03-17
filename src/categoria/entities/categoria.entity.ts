import { Transform, TransformFnParams } from "class-transformer";
import { IsNotEmpty, Length } from "class-validator";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Produto } from "../../produto/entities/produto.entity";


@Entity({ name: "tb_categorias" })
export class Categoria {
    @PrimaryGeneratedColumn()
    id: number;

    @Transform(({ value }: TransformFnParams) => value?.trim())
    @IsNotEmpty()
    @Length(2, 100, { message: "O nome deve ter entre 2 e 100 caracteres" })
    @Column({ length: 100, nullable: false })
    nome: string;

    @OneToMany(() => Produto, (produto) => produto.categoria)

    produtos: Produto[];

}