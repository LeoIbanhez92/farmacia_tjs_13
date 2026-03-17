import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Testes Produtos e Categorias (e2e)', () => {
  let app: INestApplication;
  let categoriaId: number;
  let produtoId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          dropSchema: true,
          entities: [__dirname + '/../**/*.entity{.ts,.js}'],
          synchronize: true,
          logging: false,
        }),
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('01 - Deve Cadastrar uma nova categoria', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/categorias')
      .send({ nome: 'Higiene' });

    expect(resposta.status).toBe(201);
    expect(resposta.body.nome).toBe('Higiene');
    categoriaId = resposta.body.id;
  });

  it('02 - Não deve cadastrar uma categoria com nome vazio', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/categorias')
      .send({ nome: '' });

    expect(resposta.status).toBe(400);
  });

  it('03 - Deve listar todas as categorias', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/categorias');

    expect(resposta.status).toBe(200);
    expect(resposta.body.length).toBeGreaterThanOrEqual(1);
  });

  it('04 - Deve Cadastrar um novo produto', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/produtos')
      .send({
        produto: 'Sabonete Antibacteriano',
        preco: 15.90,
        foto: 'https://unsplash.com/pt-br/fotografias/queijo-fatiado-verde-e-marrom-DlZD4V2j9oM',
        descricao: 'Sabonete antibacteriano, ideal para limpeza diária e pele hidratada.',
        categoria: { id: categoriaId }
      });

    expect(resposta.status).toBe(201);
    expect(resposta.body.produto).toBe('Sabonete Antibacteriano');
    produtoId = resposta.body.id;
  });

  it('05 - Deve listar todos os produtos', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/produtos');

    expect(resposta.status).toBe(200);
    expect(resposta.body.length).toBeGreaterThanOrEqual(1);
  });

  it('06 - Deve buscar um produto pelo ID', async () => {
    const resposta = await request(app.getHttpServer())
      .get(`/produtos/${produtoId}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body.id).toBe(produtoId);
  });

  it('07 - Deve atualizar um produto existente', async () => {
    const resposta = await request(app.getHttpServer())
      .put('/produtos')
      .send({
        id: produtoId,
        produto: 'Sabonete Renovado',
        preco: 17.50,
        foto: 'https://unsplash.com/pt-br/fotografias/queijo-fatiado-verde-e-marrom-DlZD4V2j9oM',
        descricao: 'Sabonete renovado, com fórmula melhorada para maior hidratação.',
        categoria: { id: categoriaId }
      });

    expect(resposta.status).toBe(200);
    expect(resposta.body.produto).toBe('Sabonete Renovado');
  });

  it('08 - Deve deletar um produto sem apagar a categoria', async () => {
    const resposta = await request(app.getHttpServer())
      .delete(`/produtos/${produtoId}`);

    expect(resposta.status).toBe(204);
  });

  it('09 - Deve garantir que a categoria ainda existe após deletar o produto', async () => {
    const resposta = await request(app.getHttpServer())
      .get(`/categorias/${categoriaId}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body.id).toBe(categoriaId);
  });

});
