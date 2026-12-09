# Back-end FIPP21

Node.js 20.19+ e MySQL 8.4. O modelo de referência está em `docs/assets/modelo-fipp21.png` e `docs/db/sql-fipp21.sql`. A pasta `ADS-PFS2/` não está presente nesta cópia do projeto.

## Executar

Na raiz, crie `.env` a partir de `.env.example`, defina um segredo JWT aleatório e execute:

```powershell
npm install
docker compose up -d
npm run db:setup
npm start
```

O banco `blackjack` é criado pelo Docker. `db:setup` cria somente as sete tabelas do modelo e garante os índices únicos de e-mail e participante por sala. Pode ser repetido: consulta os índices existentes e não utiliza tabela de migrações. `npm run db:check` compara tabelas, colunas e tipos do banco configurado com o SQL do escopo, sem modificar os dados. A API inicia na porta 5000, com Swagger em [localhost:5000/docs](http://localhost:5000/docs).

Em outro terminal:

```powershell
cd src/client
npm install
npm run dev
```

O front usa `http://localhost:5000` por padrão. `.env.example` do client contém as configurações. Use `localhost` em ambos os processos: a sessão usa cookie httpOnly compartilhado entre as portas. `CLIENT_URL` deve corresponder à origem do front. Em produção, use HTTPS, `NODE_ENV=production`, um segredo próprio e publique front e API no mesmo site para o cookie `SameSite=Lax`.

`DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true` destina-se ao MySQL local do Docker. Não habilite essa opção para um banco remoto sem transporte confiável.

## MVC e padrões

O núcleo segue MVC: a View está em `src/client/`, os Controllers em `src/controllers/` e o Model está dividido entre `src/entities/` e `src/repositories/`. `src/routes/` associa as URLs aos controllers. As demais pastas contêm infraestrutura e utilitários.

| Responsabilidade | Arquivos | Aplicação |
| --- | --- | --- |
| Composição | `server.js` | Cria e injeta dependências em um único monólito |
| View | `client/` | Interface Next/React |
| Rotas e eventos | `routes/`, `sockets/` | Definem endpoints, documentam o Swagger e encaminham chamadas aos controllers |
| Controllers HTTP | `controllers/loginController.js`, `usuarioController.js`, `salaController.js` | Recebem requisições e devolvem respostas |
| Coordenação dos casos de uso | `controllers/authController.js`, `jogoController.js` | Controllers GRASP; o controller do jogo atua como Fachada para REST e Socket.IO |
| Execução do jogo | `controllers/mesaController.js` | Coordena distribuição, turnos e pagamentos com State |
| Model: dados e validação | `entities/` | Mapeiam tabelas, validam dados de cadastro, login, sala e aposta; `MesaEntity` reúne os dados da mesa |
| Pagamentos | `utils/pagamentoBlackjack.js` | Strategy injetada no controller da mesa, com o contrato `resolver(cartas, dealer, aposta)` |
| Notificações | `EventEmitter` + `sockets/socket.js` | Observer publica estados personalizados após o commit |
| Model: persistência | `repositories/` | Repository/DAO concentra o SQL, incluindo bloqueio da sala e cadastro de participante |
| Conexões | `db/database.js` | Singleton do pool; cada transação recebe uma conexão exclusiva |
| Baralho | `integrations/deckApi.js` | Integração injetável com Deck of Cards API |

SOLID orienta a separação de responsabilidades e a injeção de repositórios, integração e estratégia. Bridge e Template Method não foram adicionados: não existem duas hierarquias independentes nem variantes reais de um algoritmo que justifiquem esses padrões.

## Regras e persistência

- Criar sala não cria participante. A primeira entrada abre a fase de apostas.
- Cada usuário recebe 1.000 fichas na primeira entrada em cada sala. Reentradas preservam o saldo; não existe recarga gratuita.
- Participantes que entram durante as apostas podem apostar. Depois da distribuição, aguardam a próxima rodada.
- Apenas saldo maior que 10 habilita participação. A aposta pode ser qualquer valor positivo, com até duas casas decimais e limitado ao saldo; o front permite digitar o valor ou adicionar fichas.
- A distribuição começa quando todos os participantes habilitados confirmam suas apostas individuais.
- Cada rodada usa um baralho novo da API externa, sem alternativa local.
- Turnos seguem `par_ordem`. O dealer compra até 17, inclusive parando em soft 17.
- Atingir 21 ou receber um blackjack inicial não encerra automaticamente o turno: o jogador escolhe pedir ou parar. O dealer mantém a carta oculta, inclusive com blackjack, até os participantes encerrarem seus turnos.
- Vitória paga 1:1, empate devolve a aposta e blackjack natural paga 3:2. Dois naturais empatam; natural do dealer vence um 21 de três ou mais cartas.
- Ao terminar, qualquer participante ativo pode abrir a próxima rodada.
- Sair antes da distribuição devolve a aposta. Sair depois desiste da aposta; o turno avança. Desconectar o socket preserva a participação para reconexão.
- Não há prazo automático para apostar ou jogar; um participante desconectado pode interromper o avanço até reconectar e jogar ou sair explicitamente.

As sete tabelas originais armazenam usuários, salas, participantes, rodadas, apostas, turnos e cartas. O dealer usa `par_id = NULL` em cartas e turnos. Não são acrescentadas colunas: fase, vez, cartas restantes e ganho são deduzidos de datas, cartas, apostas e turnos. `tur_status` mantém o ENUM original; parada e empate usam NULL, interpretado conforme a fase e as cartas. Nenhum snapshot em memória substitui o banco. Os dois índices únicos impedem e-mails e participantes duplicados, sem acrescentar tabelas ou colunas.

Cada alteração bloqueia a linha da sala com `SELECT ... FOR UPDATE`, reconstrói a mesa e grava saldo, cartas, apostas e turnos na mesma transação. Repetições de apostas, pagamentos e comandos de rodadas anteriores são rejeitadas. O estado é publicado após commit. O identificador do baralho e os dados da carta oculta nunca são enviados ao navegador.

Em bancos antigos, execute `npm run db:check` para identificar tabelas, colunas e tipos de versões anteriores. `db:setup` não apaga nem converte esses registros automaticamente; a adequação de um banco existente exige backup e análise dos dados, especialmente de rodadas em andamento. Duplicidades de e-mail ou participação precisam ser resolvidas antes das restrições únicas. Para a apresentação acadêmica, as senhas são armazenadas e comparadas em texto puro. Contas cadastradas anteriormente com hash precisam ser recriadas; o hash não permite recuperar a senha original. DDL no MySQL não é transacional.

A API de cartas não participa da transação MySQL. Uma compra concluída externamente seguida de falha de rede/commit pode consumir cartas sem registrá-las. O rollback protege o saldo e as apostas, mas não desfaz a compra externa. Baralhos da API também expiram após inatividade prolongada.

## Contrato REST

O Swagger documenta as rotas e autenticação por cookie `token` ou `Authorization: Bearer <JWT>`. A documentação de cada endpoint está nos comentários `#swagger` em `src/routes/`, seguindo a referência do professor. `src/swagger.js` contém apenas as configurações e os esquemas compartilhados.

`npm run swagger` usa `swagger-autogen` para atualizar `src/swagger-output.json`. A geração também ocorre antes de `npm run dev` e `npm test`. Ao alterar rotas para executar com `npm start`, gere a documentação novamente. O servidor carrega o JSON gerado com `createRequire`, como no exemplo de aula. O gerador é uma dependência de desenvolvimento e não é necessário durante a execução da API.

| Método | Rota | Acesso |
| --- | --- | --- |
| POST | `/usuario` | Cadastro público `{nome, email, senha}` |
| POST | `/login` | Login público `{email, senha}`; retorna `{usuario, token}` e cookie |
| POST | `/login/sair` | Apaga o cookie |
| GET | `/usuario/me` | Usuário autenticado, sem senha |
| POST | `/sala` | Cria `{nome}`, retorna `{codigoSala}` |
| GET | `/sala/lista-usu` | Salas criadas ou com participação ativa; lista vazia retorna `[]` |
| POST | `/sala/:id/entrar` | Entrada idempotente e estado atual |
| GET | `/sala/:id` | Estado, exige participação ativa |
| POST | `/sala/:id/sair` | Saída explícita |

## Socket.IO

O handshake aceita o cookie ou `auth: {token}`. Cada comando verifica novamente o JWT. Antes de enviar estados ou confirmar ações, o servidor também confere a validade do token; sockets expirados não recebem atualizações e são desconectados ao tentar publicá-las. A identidade nunca vem do payload da ação.

1. Entre na sala via REST.
2. Envie `mesa:entrar` com `{salaId}` a cada conexão/reconexão.
3. Receba `mesa:estado` e retenha seu `rodadaId`.
4. Envie `mesa:acao` com `{salaId, rodadaId, acao, valor?}`. As ações são `apostar`, `pedir`, `parar` e `nova-rodada`; só `apostar` usa `valor`.

Os dois comandos recebem callback com `{ok: true, estado}` ou `{ok: false, status, msg}`. `mesa:estado` inclui jogadores com a marca `eu`, cartas públicas, saldo, aposta, resultado, fase e índice da vez. `mesa:saiu` informa que a participação foi encerrada. Uma ação sem resposta não deve ser repetida automaticamente: reconecte e consulte o estado persistido primeiro.

## Verificação

```powershell
npm test
cd src/client
npm run lint
npm run build
```

Os testes de domínio, integração do adaptador e HTTP rodam sem MySQL. O teste completo de MySQL/Socket.IO é habilitado com um banco separado, terminado em `_test`, com o mesmo schema:

```powershell
docker exec mysql mysql -uroot -proot -e "CREATE DATABASE IF NOT EXISTS blackjack_test; GRANT ALL PRIVILEGES ON blackjack_test.* TO 'admin'@'%';"
$env:DB_NAME = 'blackjack_test'
npm run db:setup
Remove-Item Env:DB_NAME
$env:TEST_DB_NAME = 'blackjack_test'
npm test
```

O teste cria contas e salas próprias nesse banco e mantém os registros para inspeção. Cobre dois clientes Socket.IO, apostas concorrentes, rollback, estado oculto, reconexão, entrada tardia, saída, pagamentos e rejeição de JWT inválido.
