# GUIA DA BIBLIOTECA FÊNIX (v7.0)

Este guia explica, em português claro, tudo o que existe na biblioteca Fênix: o que cada função do Fênix Core faz e para que serve cada regra do Livro das Regras. Ele também funciona como o **Changelog da biblioteca** (Parte 4). Acompanha todo pacote novo e é atualizado a cada versão, junto com o livro, o core, os templates e os documentos legais, que andam sempre com o mesmo número (regra 7).

Endereço base de tudo: https://fenicris-dev.github.io/Fenix-Core/

## PARTE 1. MAPA DA BIBLIOTECA

| Arquivo | Onde fica | Para que serve |
|----------------------------------------|------------------|------------------------------------------|
| `fenix-core.js` | raiz | Biblioteca de funções que todo app carrega (módulo ES, exporta `FenixCore`). |
| `versao.json` | raiz | Arquivo pequeno com a versão publicada do core e do livro (`{"core":"7.0","livro":"7.0"}`). O selo dos apps (regra 61) o consulta para avisar que existe core novo. Entra em todo pacote. |
| `index.html` | raiz | Painel da biblioteca: testa cada endereço oficial, confere se tudo está na mesma versão e roda testes ao vivo de CNPJ e CEP. |
| `admin/fenix-admin.html` | pasta `admin/` | Painel administrativo (v4.9): clientes, licenças e equipe Fênix, com login Google. Só a equipe entra; as regras do Firestore conferem o nível. Não vai dentro de app. |
| `fenix-admin.html` | raiz | Só um redirecionamento para `admin/fenix-admin.html` (v5.7), para os favoritos antigos. Transitório: pode ser apagado quando não for mais necessário. |
| `firestore.rules` | raiz | Regras de segurança do Firestore: parte das publicadas no console e traz os reforços v4.0 (regra 46). Publique primeiro o core, depois as regras no console. |
| `templates/fenix-template-login.html` | pasta `templates/` | Layout oficial de login de todo app com senha, com o farol passando ao fundo e o botão do Google escondido até a licença definitiva. |
| `templates/fenix-template-onboarding.html` | pasta `templates/` | Layout oficial da tela de primeiro acesso. |
| `templates/fenix-template-splash.html` | pasta `templates/` | Layout oficial do splash de abertura, com os holofotes duplos de baixo para cima (regras 32 e 59). |
| `Icon/Fenix_Icone_64, 128, 192, 512.png` | pasta `Icon/` | Ícone da águia (branca sobre o degradê): favicon, cabeçalho, PWA, splash e ícone provisório. |
| `Logo/Fenix_Logo_Azul*.png`, `Fenix_Logo_Branca*.png` | pasta `Logo/` | Logo oficial (Azul) e segunda opção (Branca), também em 320 e 640 px. |
| `Logo/Fenix_Logo_Black.png`, `Fenix_Logo_Silver.png`, `Fenix_Logo_Gray.png` | pasta `Logo/` | Logos auxiliares, para escolher o melhor contraste. |
| `Termos/fenix-termos-de-uso.html`, `Termos/fenix-politica-de-privacidade.html` | pasta `Termos/` | Textos legais oficiais, linkados no login e no onboarding. |
| `MD/fenix-livro-das-regras.md`, `DOC/fenix-livro-das-regras.docx` | pastas `MD/` e `DOC/` | O Livro das Regras. |
| `MD/fenix-resumo-do-livro.md`, `DOC/fenix-resumo-do-livro.docx` | pastas `MD/` e `DOC/` | Resumo de uma folha: quais regras do livro valem em cada tipo de trabalho. |
| `MD/fenix-guia-da-biblioteca.md`, `DOC/fenix-guia-da-biblioteca.docx` | pastas `MD/` e `DOC/` | Este guia. |
| `testes/app/fumaca-modelo.mjs` | pasta `testes/app/` | Modelo do teste de fumaça de cada app (regra 68): abre, mede 360 px e toques de 44 px, confere rótulos e alt, roda o roteiro de criar, editar e apagar, testa texto injetado e abre sem internet. Roda no seu computador; não vai para o GitHub Pages. |
| `testes/regras/` | pasta `testes/regras/` | Testes automáticos das regras do Firestore (emulador local). Rodam no seu computador; não vão para o GitHub Pages. |

**Estrutura de pastas do repositório (regra 78, v5.7):**

```
Fenix-Core/
  index.html  fenix-core.js  versao.json  firestore.rules  LEIAME.txt   (raiz: só o que precisa estar na raiz)
  fenix-admin.html            (só redireciona para admin/, transitório)
  admin/       fenix-admin.html
  templates/   fenix-template-login.html, -onboarding.html, -splash.html
  testes/      app/ (teste de fumaça)   regras/ (testes do Firestore)
  MD/  DOC/  Termos/  Icon/  Logo/  versoes/
```

**Modelo para cada app (regra 78):** raiz com `index.html`, `LEIAME.txt` e, se for PWA, `manifest.json` e o service worker; pastas `MD/` (manual em Markdown), `DOC/` (manual em PDF), `Icon/` (ícones próprios, se houver) e `versoes/` (cópias com a versão no nome).

**Para o assistente de IA ler os arquivos (regra 73):** se o GitHub Pages estiver bloqueado, use `https://raw.githubusercontent.com/fenicris-dev/Fenix-Core/main/` + o caminho (ex.: `MD/fenix-livro-das-regras.md`). Em teste de 09/11/2026 esse endereço abriu. Só para leitura: os apps publicados usam o endereço do GitHub Pages.

Todo material com versão tem duas cópias (regra 11): a **neutra**, sem versão no nome (é a que os apps usam), e a **com versão no nome** (`-v5.7`), só para controle interno.

### Ferramentas de apoio (v4.7)

- **Resumo do livro:** uma folha com sete blocos (vale sempre, app novo, app antigo, alteração pequena, por recurso do app, biblioteca e conflitos). Serve de porta de entrada para quem trabalha nos apps; o livro continua sendo a fonte.
- **Testes das regras do Firestore (`testes/regras/`):** conferem, com o emulador local, o que cada coleção da biblioteca permite e nega (empresas e licença, convites, membros, usuários, coleções da empresa, administradores, perfis, dados pessoais e cidades). Como rodar: dentro da pasta, `npm install` (uma vez) e `npm test`; precisa de Node.js e Java. Se algum teste falhar, não publique as regras. Os testes não substituem o Playground do console.
- **Teste de aparelho (no Painel):** abra o Painel no celular, expanda "Teste de aparelho" e confira o toque Asas, o farol do login e os holofotes do splash (os próprios templates, ao vivo), o selo de versões e os dados do aparelho (tela, conexão, app instalado, tema, movimento reduzido, armazenamento e áudio).
- **Varredura de versões:** antes de cada entrega, procura-se em todos os arquivos qualquer número de versão antigo; é um passo de "Como entregar".

## PARTE 2. O FÊNIX CORE, FUNÇÃO POR FUNÇÃO

### 2.1 Como carregar e iniciar

O core é um módulo ES: não funciona colado como `<script>` comum. Use o carregador oficial da regra 2, que guarda uma cópia no aparelho e permite abrir o app sem internet.

- **`FenixCore.init(nomeApp)`**: liga a conexão com o banco do core (projeto Firebase "fenix-core"). Chame uma vez só, ao abrir o app, com o mesmo identificador do nome do arquivo (ex.: `fenix-controle-obras`). O nome é gravado nos registros como "criado por" e "atualizado por".
- **`FenixCore.initFirebase(config)`**: alternativa ao `init` que devolve `{ app, db }`. Serve para apps que também precisam do objeto `app` para montar o login. Reaproveita a mesma conexão, nunca cria duas.
- Não é preciso colocar credenciais: o core já traz a configuração do projeto.

### 2.2 Dados fixos da Fênix

- **`FenixCore.EMPRESA`**: nome fantasia, razão social (60292 CRISTIANO RODRIGUES), CNPJ (só números e formatado) e e-mail da empresa. Use em rodapés, documentos e na tela Sobre.
- **`FenixCore.CPF_CNPJ_DISCLOSURE`**: o texto fixo "O CPF/CNPJ é usado apenas para emissão de Notas Fiscais e/ou Recibos." (regra 37). Também está em `FenixCore.pessoas.disclosure`.

### 2.3 Ferramentas de texto e de documento (não usam banco)

| Função | O que faz | Exemplo |
|------------------------------|---------------------------------------------|-------------------------|
| `limparDocumento(valor)` | Deixa só os números. | `"123.456.789-09"` vira `"12345678909"` |
| `tipoDocumento(valor)` | Diz se é CPF (11 dígitos, `"fisica"`) ou CNPJ (14 dígitos, `"juridica"`), ou `null`. | |
| `validarCPF(cpf)` / `validarCNPJ(cnpj)` | Confere os dígitos verificadores, não só o formato (regra 38). Recusa sequências repetidas. | `true` ou `false` |
| `formatarCPF`, `formatarCNPJ`, `formatarDocumento` | Colocam a máscara. `formatarDocumento` escolhe sozinha entre CPF e CNPJ. | `"12345678000199"` vira `"12.345.678/0001-99"` |
| `formatarNomeMaiusculo(texto)` | Nome de pessoa ou empresa: tudo em MAIÚSCULAS, sem espaços sobrando (regra 42). | `"joão da silva"` vira `"JOÃO DA SILVA"` |
| `formatarTitulo(texto)` | Demais textos: primeira letra de cada palavra em maiúscula, menos preposições e artigos. Palavras com número ficam como digitadas. | `"RUA DA PAZ"` vira `"Rua da Paz"` |
| `normalizarBusca(texto)` | Maiúsculas e sem acento, para busca. | `"  João "` vira `"JOAO"` |

### 2.4 Pessoas (cadastro nacional de PF e PJ)

Guarda as pessoas em `pessoas_fisicas` (chave = CPF) e `pessoas_juridicas` (chave = CNPJ). Segue a regra de ouro (regra 41): nenhum app cria cadastro próprio de clientes. **Estas funções usam o banco: só com o banco ativo**, exceto as indicadas.

- **`pessoas.buscar(cpfOuCnpj)`**: acha a pessoa pelo documento (detecta PF ou PJ). Devolve os dados ou `null`.
- **`pessoas.salvarFisica(dados)`**: cria ou atualiza uma PF. Valida o CPF, padroniza a escrita e grava `nomeBusca` para a busca por nome. Campos: `cpf`, `nome`, `telefone`, `email`, `endereco`.
- **`pessoas.salvarJuridica(dados)`**: igual, para PJ. Campos: `cnpj`, `razaoSocial`, `nomeFantasia`, `telefone`, `email`, `endereco`.
- **`pessoas.salvar(dados)`**: escolhe PF ou PJ pelo tamanho do documento.
- **`pessoas.buscarPorNome(termo, tipo, max)`**: autocomplete por início do nome, sem diferenciar maiúsculas e acentos. `tipo` é `"fisica"` (padrão) ou `"juridica"`; `max` padrão 10. Cadastros anteriores à v2.0 só aparecem depois de salvos de novo.
- **`pessoas.buscarNaReceita(cnpj)`** (não usa banco): consulta o CNPJ na BrasilAPI e devolve razão social, nome fantasia, situação cadastral, data de abertura, atividade principal, telefone, e-mail e endereço. Lança erro se o CNPJ for inválido e devolve `null` se não achar.
- **`pessoas.consultarCNPJ(cnpj)`** (não usa banco; é a que a regra 35 manda usar): faz o mesmo que a anterior e, se o CNPJ vier só com o CEP, completa logradouro, bairro, cidade e UF pela BrasilAPI de CEP, sem o usuário redigitar. Só preenche o que faltou. Devolve também `origemEndereco` (`"receita"` ou `"receita+brasilapi-cep"`) e `enderecoCompleto` (verdadeiro se logradouro, bairro, cidade e UF vieram). Use dentro de `try/catch`.

### 2.5 Produtos, serviços e soluções (catálogo comum)

Coleção `produtos_servicos`. **Usa o banco.**

- **`produtos.salvar(dados)`**: cria (ID automático) ou atualiza (se vier `id`). Campos: `nome`, `tipo` (`produto`, `servico` ou `solucao`), `categoria`, `descricao`, `precoBase`, `unidade`, `ativo`. Nome e categoria são padronizados.
- **`produtos.buscar(id)`**: devolve um item ou `null`.
- **`produtos.listar({ tipo, apenasAtivos })`**: lista, podendo filtrar por tipo e só ativos (padrão: só ativos).
- **`produtos.excluir(id)`**: apaga o item. Em tela, use a confirmação por palavra (regra 47).

### 2.6 Localidades (CEP, cidades e bairros) e qual função usar

| Função | Fonte | Usa banco? | Quando usar |
|--------------------------------------|------------|--------------------|------------------------------|
| `localidades.buscarPorCEPSemBanco(cep)` | ViaCEP | Não | Padrão enquanto o banco do app estiver desligado (regra 33). |
| `localidades.buscarPorCEP(cep)` | ViaCEP | Sim: grava cidade e bairro | Só com o banco ativo; vai aprendendo cidades e bairros. |
| `localidades.buscarPorCEPBrasilAPI(cep)` | BrasilAPI | Não | Usada por dentro do `consultarCNPJ`; serve de alternativa. |

Todas devolvem `{ cep, logradouro, bairro, cidade, uf, ... }` ou `null` se o CEP não existir, e lançam erro se o CEP não tiver 8 dígitos. O bairro pode vir vazio em cidade pequena: deixe o campo livre para digitar.

- **`localidades.buscarCidadesPorUF(uf)`**: cidades já conhecidas de um estado, para preencher uma lista de escolha. **Usa o banco.**
- **`localidades.buscarBairros(codigoIBGE)`**: bairros já conhecidos de uma cidade, para autocomplete. **Usa o banco.**
- **`localidades.registrarBairro(codigoIBGE, nomeBairro, origem)`**: guarda um bairro novo. `origem` é `"cep"` (oficial) ou `"manual"` (digitado). **Usa o banco.**

### 2.7 Módulos para apps com várias empresas (usados pelo Fênix Ativos e semelhantes)

Todos usam o banco e recebem o `app` ou o `db` que vem do `initFirebase`.

- **`criarModuloAuth(app)`**: login por e-mail e senha e pelo Google. Devolve `aoMudarEstado(callback)`, `entrar(email, senha)`, `criarConta(email, senha)`, `sair()`, `usuarioAtual()` e, desde a v4.2, `entrarComGoogle()`, `resultadoRedirecionamento()` e `redefinirSenha(email)` (seção 2.14).
- **`criarModuloEmpresas(db)`**: `criarEmpresa(uid, email, nome)` (cria a empresa e faz o usuário dono), `obterEmpresa(empresaId)`, `obterEmpresaDoUsuario(uid)` e `repararVinculo(uid, dadosParciais)`.
- **`criarModuloConvites(db, baseUrl)`**: convidar técnicos por link. `criarConvite(empresaId, criadorUid, criadorEmail, destinatario, nomeEmpresa)` (o nome da empresa, opcional, vai dentro do convite desde a v4.4), `obterConvite`, `aceitarConvite`, `listarConvitesPendentes` e `cancelarConvite`. Cada convite é uma chave aleatória de uso único.
- **`criarModuloEquipe(db)`**: `listarMembros(empresaId)` e `removerMembro(empresaId, uid)`.
- **`criarModuloAppData(db, empresaId, nomeApp)`**: guarda listas inteiras do app na nuvem, um documento por chave. `salvar(chave, lista)`, `carregar(chave)` e, desde a v4.2, `escutar(chave, aoMudar)`, que avisa a cada alteração feita em qualquer aparelho.
- **`criarModuloCatalogoEmpresa(db, empresaId, nomeColecao, campoChave)`**: cria uma coleção própria do app, isolada dentro da empresa, sem mexer no core. Devolve `listar()`, `salvar(obj)` (cria ou atualiza pela chave) e `excluir(chave)`. Atalhos prontos: `criarModuloMateriais`, `criarModuloProdutosServicos` e `criarModuloFamiliasMateriais`.
- **`criarModuloPessoas(db, empresaId)`**: clientes de um app dentro da empresa (diferente do cadastro nacional da seção 2.4). `listar`, `salvar`, `arquivar(obj, arquivado)` e `excluir`.

### 2.8 Backup (não usa o banco: guarda no aparelho)

- **`backup.verificarLembrete(nomeApp, { dias, aoFazerBackup, aoRecusar })`**: chame uma vez depois de abrir o app. Se passaram mais de 7 dias (ou o número que você informar) sem backup, abre um aviso com "Agora não" e "Fazer agora". Quem exporta os dados é o app, na função `aoFazerBackup`. "Agora não" só volta a perguntar na próxima abertura. Devolve `"nao-necessario"`, `"adiado"`, `"feito"` ou `"erro"`.
- **`backup.baixarJSON(nomeApp, dados)`**: baixa o arquivo `nomeApp-backup-aaaa-mm-dd.json` e registra o backup. Ponha a versão do app dentro de `dados`. **[v6.9]** Quando `dados` é um objeto (não uma lista), o arquivo leva também o campo `_fenixTeste` (primeiro acesso e dias de uso do teste neste aparelho).
- **[v6.9] `backup.aplicarTeste(nomeApp, dadosLidos)`**: chame ao importar um backup, antes de gravar os dados. Junta a marca `_fenixTeste` do arquivo com a do aparelho ficando com a mais restritiva (primeiro acesso mais antigo, mais dias usados); apagar os dados do navegador e restaurar o backup não reinicia o teste. Devolve `true` se o arquivo trazia a marca. **`backup.marcaTeste(nomeApp)`** devolve a marca para quem tem backup em lista e quer guardá-la num campo próprio.
- **`backup.registrar(nomeApp)`**: marca que um backup acabou de ser feito (zera a contagem).
- **`backup.ultimo(nomeApp)`** e **`backup.diasSemBackup(nomeApp)`**: data do último backup e quantos dias se passaram (desde a primeira abertura, se nunca fez).
- O core não tem importação: o app oferece o botão Importar (regra 44).

### 2.9 Tela Sobre e Changelog (não usa o banco: guarda no aparelho)

- **`sobre.registrarAcesso(nomeApp, versao)`**: chame uma vez ao abrir. Conta 1 acesso por abertura (recarregar a página não conta), guarda o primeiro acesso e a data em que a versão atual foi instalada. Devolve `acessos`, `primeiroAcessoTexto`, `ultimaAtualizacaoTexto` e o histórico das últimas 20 versões instaladas.
- **`sobre.obter(nomeApp)`**: lê esses dados sem contar acesso.
- **`sobre.formatarData(iso, comHora)`**: formata como `02/10/2026 14:30`.
- **`sobre.montarTela(container, { nomeApp, titulo, versao, changelog })`**: monta a tela Sobre completa: versão, acessos, primeiro acesso, última atualização, data de criação e de última modificação do app, dados da Fênix e o Changelog com botão de PDF.
- **`sobre.changelogHTML(changelog)`**, **`sobre.ordenarChangelog(changelog)`** e **`sobre.datasDoApp(changelog)`**: peças usadas pela tela (HTML do Changelog, lista ordenada da versão mais nova para a mais antiga, e as datas de criação e modificação).
- **`sobre.baixarChangelogPDF(nomeApp, changelog, opcoes)`**: baixa `nomeApp-changelog-vX.X.pdf`. Usa o jsPDF que o app já embute.
- **Formato do changelog:** lista de `{ versao: "1.1", criadaEm: "2026-10-02", modificadaEm: "2026-10-05", mudancas: ["...", "..."] }`. `modificadaEm` é opcional (vale a data de criação). Datas aparecem como dd/mm/aaaa.

### 2.10 Manual do usuário (não usa o banco)

- **`manual.montarTela(container, md, { nomeApp, versao, titulo })`**: mostra o manual em Markdown, só para ler. Com `nomeApp`, mostra o botão "Baixar manual (PDF)".
- **`manual.baixarPDF(nomeApp, versao, md, opcoes)`**: gera `nomeApp-manual-vX.X.pdf` a partir do mesmo Markdown, com os prints em base64.
- **`manual.paraHTML(md)`**: converte o Markdown em HTML seguro. Aceita títulos (#, ##, ###), parágrafos, listas, citações, código, linha, negrito, itálico, links e imagens (base64 de PNG, JPEG, WebP ou GIF, ou endereço https).

### 2.11 Dashboard clicável (não usa o banco)

- **`dashboard.montar(container, indicadores, opcoes)`**: desenha os cartões de indicador. Cada indicador é `{ id, rotulo, registros (lista ou função), valor, moeda }`. Clicar abre a lista dos registros que formam o número. Indicador zerado não abre e mostra "Nenhum registro". Tem botão Fechar, a tecla Esc fecha e a tela volta à posição anterior. Funciona pelo teclado. Opções: `rotuloRegistro`, `detalheRegistro` e `aoAbrirRegistro` (para ir ao detalhe do registro).
- Devolve um objeto com **`abrir(id)`**, **`fechar()`**, **`abrirLista(titulo, registros)`** (para fatias e barras de gráfico) e **`atualizar(novos)`** (redesenha depois de mudar os dados).

### 2.12 O que funciona com o banco desligado

Todo app nasce com o banco desligado (regra 1). Enquanto `FENIX_BANCO_ATIVO` for `false`, use só:

- **Sem banco, pode usar:** `EMPRESA`, `CPF_CNPJ_DISCLOSURE`, as ferramentas de texto e documento (2.3), `pessoas.buscarNaReceita`, `pessoas.consultarCNPJ`, `localidades.buscarPorCEPSemBanco`, `localidades.buscarPorCEPBrasilAPI`, `backup`, `sobre`, `manual`, `dashboard` e `mascaras`.
- **Precisam do banco ativo:** `pessoas.buscar`, `salvar`, `salvarFisica`, `salvarJuridica`, `buscarPorNome`; `produtos.*`; `localidades.buscarPorCEP`, `buscarCidadesPorUF`, `buscarBairros`, `registrarBairro`; e todos os módulos `criarModulo...`.

### 2.13 Máscaras automáticas ao digitar (`FenixCore.mascaras`, não usa banco)

O campo se formata sozinho enquanto o usuário digita. Ninguém precisa pedir: vale para todo campo com formato fixo (regra 38).

**Como ligar:** no HTML escreva `<input data-mask="cpfcnpj">` e, uma vez, depois do carregamento do core, `FenixCore.mascaras.auto()`. Campos que aparecerem depois na tela (um modal, uma lista) também são cobertos. O cursor se mantém quando se edita no meio do texto.

| Tipo (`data-mask`) | Como se comporta | Exemplo |
|--------------------------------|-----------------------------------------------|-----------------------------------|
| `cpfcnpj` | Até 11 dígitos é CPF; passou de 11 vira CNPJ. Apagando de volta, volta a CPF. | `11111111111` vira `111.111.111-11`; mais três dígitos: `11.111.111/1111-11` |
| `cpf`, `cnpj` | Só um dos dois. | |
| `moeda` | Sem zero na frente: 1 dígito fica `R$ 1`; 2 viram `R$ 1,0`; 3 viram `R$ 1,00`; 4 viram `R$ 10,00`; 6 viram `R$ 1.000,00`. Começando com zero vêm os decimais. | `100000` vira `R$ 1.000,00`; `01` vira `R$ 0,1`; `010` vira `R$ 0,10` |
| `percentual` | Igual à moeda, com `%`. | `1250` vira `12,50%` |
| `telefone` | Escolhe fixo ou celular pelo primeiro dígito depois do DDD (9 é celular). | `79999680880` vira `(79) 9 9968-0880`; `7932221234` vira `(79) 3222-1234` |
| `cep` | Traço depois do quinto dígito. | `49000000` vira `49000-000` |
| `data`, `hora` | `dd/mm/aaaa` e `HH:mm`. | `25122026` vira `25/12/2026` |
| `placa` | Maiúsculas, sempre com hífen depois das três letras: Mercosul ou antiga. | `0er0c32` vira `0ER-0C32`; `abc1234` vira `ABC-1234` |
| `ip`, `mac` | IP com pontos (cada parte até 255) e MAC com dois pontos, maiúsculo. Úteis em CFTV. | `192168001010` vira `192.168.001.010` |
| `numero` | Só dígitos. | |
| `ie` | Inscrição estadual. Informe a UF em `data-mask-uf`: SE, BA e SP têm formato próprio; as outras UFs ficam só com dígitos. Aceita `ISENTO`. | UF `SE`: `123456789` vira `12345678-9` |
| `rg` | Formato `00.000.000-0`; o último caractere pode ser X. | `528972580` vira `52.897.258-0` |
| `uf` | Duas letras, maiúsculas. | `se1` vira `SE` |

**Funções de apoio** (todas devolvem texto ou valor, sem mexer na tela):
- **[v6.7] Tipos novos de `data-mask`:** `pis` (000.00000.00-0), `titulo` (0000 0000 0000), `cnh` (11 dígitos), `cns` (cartão do SUS, 000 0000 0000 0000), `pix` (e-mail, telefone +55, CPF, CNPJ ou chave aleatória), `nfe` (chave de 44 dígitos em blocos de 4), `boleto` (linha digitável de 47 dígitos, ou de 48 para convênio), `cartao` (4-4-4-4; Amex 4-6-5), `validadecartao` (MM/AA), `imei` (00-000000-000000-0), `ean` (GTIN 8, 12, 13 ou 14), `isbn` (10 ou 13 dígitos; o X final do ISBN-10 é aceito), `issn` (0000-000X), `ncm` (0000.00.00), `cfop` (0.000), `chassi` (17 caracteres, sem I, O e Q), `renavam`, `cnpjalfa` e `cpfcnpjalfa` (CNPJ alfanumérico), `email` (minúsculo, sem espaços), `latitude`, `longitude`, `duracao` (hh:mm:ss) e `mesano` (MM/AAAA).
- **[v6.7] `mascaras.validar(tipo, valor)`:** verdadeiro ou falso. Confere o formato e, onde existe, o dígito verificador: `cpf`, `cnpj`, `cnpjalfa`, `pis`, `titulo`, `cnh`, `cns`, `nfe`, `boleto`, `cartao` (Luhn), `imei` (Luhn), `ean`, `isbn`, `issn`, `renavam`. Nos demais confere o formato (`cep`, `telefone`, `data`, `hora`, `placa`, `ip`, `mac`, `uf`, `rg`, `email`, `pix`, `latitude`, `longitude`, `duracao`, `mesano`, `ncm`, `cfop`, `chassi`). Vazio é falso: o app decide se o campo é opcional.
- **[v6.7] ISBN:** `mascaras.isbn10para13(v)` e `isbn13para10(v)` convertem (devolvem `null` se o número for inválido ou se o ISBN-13 começar com 979, que não tem versão de 10 dígitos). A máscara separa só o prefixo (978/979), o grupo de registro (país/idioma) e o dígito final, porque separar editora e título exige a tabela oficial de faixas da agência do ISBN. `valorLimpo("isbn", ...)` devolve só os caracteres, sem hífen.
- **[v6.7] `mascaras.pixTipo(v)`:** `"email"`, `"evp"` (chave aleatória), `"telefone"`, `"cpf"`, `"cnpj"`, `"cpf_ou_telefone"` (11 dígitos que servem para os dois: o app deve perguntar ao usuário) ou `null`.
- **[v6.7] `valorLimpo` dos tipos novos:** `email` e `pix` (texto limpo), `isbn`, `issn`, `chassi`, `cnpjalfa`, `cpfcnpjalfa` (só letras e números em maiúsculo), `latitude` e `longitude` (número), `duracao` (segundos), `mesano` e `validadecartao` (`aaaa-mm`); os numéricos devolvem só os dígitos.
- **[v6.7] CNPJ alfanumérico:** a Receita passou a emitir CNPJ com letras nas 12 primeiras posições (os dois últimos dígitos continuam números). `cnpj` e `cpfcnpj` NÃO foram alterados (só dígitos); para aceitar o novo formato, use `cnpjalfa` ou `cpfcnpjalfa` (aceitam também o CNPJ só de números). `validarCNPJ` continua numérico; use `mascaras.validar("cnpjalfa", valor)`.
- **[v6.7] Limites:** o dígito verificador só prova que o número é possível, não que o documento existe. Título de eleitor e CNH seguem o algoritmo publicado; a CNH foi conferida com um número de referência, o título só com a regra escrita. Chassi confere tamanho e letras proibidas, sem dígito verificador.
- **`mascaras.cpf`, `cnpj`, `cpfCnpj`, `cep`, `telefone`, `moeda`, `percentual`, `data`, `hora`, `placa`, `ip`, `mac`, `numero`, `ie(valor, uf)`, `rg`, `uf`:** formatam um texto, para exibir um valor guardado.
- **`mascaras.moedaParaNumero("R$ 1.234,56")`:** devolve `1234.56`, para guardar e calcular. **`numeroParaMoeda(1234.56)`** faz o caminho contrário.
- **`mascaras.dataParaISO("25/12/2026")`:** devolve `2026-12-25`, ou `null` se a data não existe.
- **`mascaras.valorLimpo(tipo, texto)`:** o valor para guardar (só dígitos, número, data ISO...).
- **`mascaras.aplicar(campo, tipo)`:** liga a máscara a um campo sem usar `data-mask`. **`definirValor(campo, valor)`:** põe um valor no campo já mascarado (número, no caso da moeda).

**Atenção:** a moeda não aceita valor negativo, e o valor inicial de um campo deve ser posto com `definirValor`, não direto no `value`. `moedaParaNumero` lê o texto mostrado (com vírgula decimal): `"R$ 1.234,56"` vira `1234.56` e `"R$ 1,0"` vira `1`.

### 2.14 Login com Google, dados pessoais e sincronia entre aparelhos (v4.2)

**Login com Google** (módulo `criarModuloAuth`, regra 56):
- **`entrarComGoogle()`:** abre a janela do Google e devolve o usuário. Se o navegador bloquear a janela (comum em PWA no celular), cai sozinho para o redirecionamento e devolve `null`; ao voltar, o app chama `resultadoRedirecionamento()`. Para forçar o redirecionamento: `entrarComGoogle({ redirecionar: true })`.
- **`resultadoRedirecionamento()`:** chame ao abrir o app. Devolve o usuário se ele acabou de voltar do Google, ou `null`.
- **`redefinirSenha(email)`:** envia o e-mail de redefinição de senha.
- **Antes de usar:** o endereço do app (`fenicris-dev.github.io`) precisa estar em Firebase > Authentication > Configurações > Domínios autorizados, e o provedor Google precisa estar ativado em Authentication > Método de login.

**Dados pessoais** (app sem empresa; o dado é do usuário): `criarModuloDadosPessoais(db, uid, nomeApp)` grava em `dados_pessoais/{uid}/{nomeApp}/{chave}`, o caminho que as regras do Firestore já liberam só para o dono do uid. Devolve `salvar(chave, dados)`, `carregar(chave)`, `excluir(chave)`, `listar()`, `escutar(chave, aoMudar)` e `escutarTudo(aoMudar)`. Os dois `escutar` devolvem a função que para de escutar.

**Sincronia entre aparelhos** (regra 57): `criarSincronia(db, opcoes)` mantém uma tabela igual em todos os aparelhos da mesma conta, em tempo real.
- **Opções:** `escopo` (`"pessoal"` com `uid`, ou `"empresa"` com `empresaId`), `nomeApp`, `tabela`, `lerLocal()` e `gravarLocal(lista)` (onde o app guarda a lista no aparelho), `aoMudar(lista, info)` (redesenhar a tela; `info.origem` é `"local"` ou `"nuvem"`) e `aoMudarEstado(estado)` (indicador de conexão: `sincronizado`, `sincronizando`, `offline` ou `erro`). Cada registro precisa do campo `id`.
- **Funções:** `iniciar()`, `parar()`, `salvar(registro)`, `excluir(id)`, `importarLista(lista)` (importa um backup inteiro de uma vez, registro a registro, sem duplicar), `forcarSincronia()` (botão "Sincronizar"), `estado()` e `pendentes()`.
- **Como funciona:** cada registro vira um documento com a hora da última alteração. Em conflito vale a alteração mais recente, por registro. Excluir grava uma marca de "apagado", para valer nos outros aparelhos. Sem internet, as alterações ficam numa fila no aparelho e sobem sozinhas ao reconectar (evento `online` e nova tentativa a cada 5 minutos, regra 3).
- **Primeiro uso:** o que só existe no aparelho sobe para a nuvem. Se o mesmo `id` já existir na nuvem, vale a nuvem.
- **Limite:** usa o relógio do aparelho; um aparelho com a hora muito errada pode "ganhar" conflitos.
- **Exemplo mínimo:** `const sync = FenixCore.criarSincronia(db, { escopo: "pessoal", uid, nomeApp: "fenix-gestor-do-tempo", tabela: "tarefas", lerLocal, gravarLocal, aoMudar: desenhar }); sync.iniciar(); sync.salvar({ id: "t1", titulo: "..." });`
- **Por que o Gestor do Tempo não sincronizava:** guardava só no `localStorage`, que é de cada aparelho. Para sincronizar, o app precisa de login com a mesma conta, banco ativo e `criarSincronia` (ou `criarModuloDadosPessoais`) no lugar da gravação local direta.

### 2.15 Licença definitiva e toque de abertura (v4.3)

**Licença definitiva** (`FenixCore.licenca`, regra 58):
- **Onde fica a licença:** campo `licenca` do documento `empresas/{id}`. O valor `"definitiva"` é a licença definitiva de uso; qualquer outro valor, ou a falta do campo, é teste. Só o Cristiano grava, pelo console do Firebase.
- **`ehDefinitiva(dados)`:** devolve `true` se a licença é `"definitiva"` (sem diferenciar maiúsculas) e não está vencida.
- **`situacao(dados)` (v4.4):** devolve `{ tipo, ate, dias }`, com `tipo` `"definitiva"`, `"teste"` ou `"vencida"`. A validade é opcional: o campo `licencaAte` (`AAAA-MM-DD`, vale até o fim do dia) na empresa ou no espelho. `dias` é quantos dias faltam (0 no último dia) e serve para avisar "seu teste termina em N dias".
- **`dataLimite(dados)` (v4.4):** devolve a data de `licencaAte` como `Date`, ou `null`.
- **`MENSAGEM_GOOGLE` (v4.4):** o texto único para mostrar quando o Google é negado: "O login com Google é exclusivo da licença definitiva. Entre com e-mail e senha."
- **`daEmpresa(db, empresaId)`:** lê a empresa e diz se a licença é definitiva (precisa de login).
- **`hashEmail(email)`:** devolve o SHA-256 do e-mail em minúsculas, que é o ID do espelho. O card "Licença definitiva e toque" do Painel gera esse ID para você copiar.
- **`porEmail(db, email)`:** consulta o espelho `licencas/{ID}`; funciona antes do login.
- **`lembrar(app, sim)` e `lembrada(app)`:** guardam e leem, neste aparelho, se a licença é definitiva (por app).
- **`liberaGoogle(db, { app, email, empresaId })`:** diz se o botão do Google deve aparecer. Nunca dá erro: sem rede, vale o que o aparelho lembra.
- **`confirmarAposGoogle(db, modAuth, usuario, app)`:** chame logo depois de `entrarComGoogle()`. Se a licença do usuário (pela empresa ou pelo espelho do e-mail) não for definitiva, sai da conta e devolve `false`.
- **Por que existem dois lugares:** antes do login o app não sabe quem é o usuário; por isso o botão usa a lembrança do aparelho ou o espelho pelo e-mail. A confirmação depois do Google é a trava de verdade.
- **Para dar uma licença definitiva:** no console do Firebase, 1) na empresa, crie o campo `licenca` com o texto `definitiva`; 2) para cada e-mail que vai usar o Google, crie o documento `licencas/ID` (ID gerado pelo Painel) com o campo `licenca = definitiva`.

**Toque de abertura "Asas"** (`FenixCore.som`, regra 59): três notas, Lá, Ré e Lá, duas curtas e uma longa, no ritmo de Fê-ni-x, geradas pelo navegador, sem arquivo de áudio.
- **`tocarAbertura({ somentePermitido, forcar })`:** toca o toque e devolve `true` se tocou. Toca no máximo uma vez por sessão (a menos que `forcar`). Com `somentePermitido`, só toca se o navegador já liberar o som (uso no splash); sem ele, use dentro de um clique (login que deu certo).
- **`ligado()` e `definir(sim)`:** leem e gravam a chave Som deste aparelho (padrão: ligado).
- **`sintetizar(contexto, inicio)`:** escreve as três notas em um contexto de áudio (uso interno e testes).
- **Limite:** navegadores só liberam som depois de um toque do usuário; por isso o toque normal sai no login e não ao abrir o app.

**Animações (só CSS, nos templates):** o `templates/fenix-template-login.html` tem o farol passando ao fundo; o `templates/fenix-template-splash.html` tem os holofotes duplos. As duas param quando o aparelho pede para reduzir movimento.

### 2.16 Preferências do usuário: som, animações e tema (v4.4)

**`FenixCore.preferencias`** (regra 60) guarda no aparelho as escolhas do usuário e as aplica na página.
- **`montarTela(container, { tema })`:** desenha os controles prontos (Som de abertura, Reduzir animações e, a menos que `tema: false`, o seletor Tema). Use na tela Sobre ou no menu do avatar.
- **`aplicar()`:** coloca a classe `fenix-sem-movimento` e o atributo `data-tema` no `<html>`. O core já chama ao carregar; os templates também aplicam antes de desenhar a tela, para não piscar.
- **`animacoesReduzidas()`:** `true` se o usuário pediu OU se o sistema pede movimento reduzido. `animacoesReduzidasEscolhidas()` olha só a escolha do usuário. `definirAnimacoesReduzidas(sim)` grava.
- **`tema()` e `definirTema(t)`:** `"claro"`, `"escuro"` ou `"auto"` (segue o sistema; valor inválido vira `"auto"`).
- **Como o app pinta o escuro:** com variáveis CSS, no bloco `html[data-tema="escuro"]` e no mesmo bloco dentro de `@media (prefers-color-scheme: dark)` para `html:not([data-tema="claro"])`, como nos templates de login e onboarding. Só a paleta Fênix: fundo `#020733`, cards `#041273`, texto branco, links em amarelo.
- **Som:** o toque Asas continua em `FenixCore.som` (seção 2.15); `ligado()` e `definir()` são os mesmos que a caixa Som de abertura usa.

### 2.17 Funções da linhagem v2.x, agora no core (v4.5)

O Gestor do Tempo e o Controle de Compras carregavam estas funções **embutidas no app** (uma cópia do core v2.4). Elas agora fazem parte do core oficial; o app só precisa chamar `FenixCore`.

- **`initFirebaseComCache(config)`:** igual a `initFirebase`, mas liga o cache offline do Firestore (IndexedDB): leituras funcionam sem internet e gravações feitas offline sobem quando a conexão volta. Chame **antes** de qualquer `init()` ou `initFirebase()` na página. Devolve `{ app, db }`.
- **`criarModuloSincronia(db, uid, nomeApp)`:** sincronia pessoal **por coleção**, no caminho `dados_pessoais/{uid}/{nomeApp}_{coleção}/{id}` (o caminho que o Gestor e o Compras já usam, então os dados existentes continuam valendo). Cada documento é gravado por inteiro, com a hora corrigida pelo servidor.
  - **`ouvir(coleção, aoMudar, aoErro)`:** escuta em tempo real; devolve a função que cancela. `aoMudar(mudanças, meta)` recebe `[{ tipo: "added" | "modified" | "removed", id, dados, atualizadoEm, pendente }]`.
  - **`salvar(coleção, objeto)`:** grava um registro (o campo `id` é obrigatório). **`salvarVarios(coleção, lista)`:** grava em lotes de 400.
  - **`excluir(coleção, id)`** e **`apagarTudo([coleções])`:** apagam um registro ou tudo do usuário nas coleções informadas.
  - **`agora()`, `relogio()` e `medirRelogio()`:** corrigem a diferença entre o relógio do aparelho e o do servidor (medir precisa de internet).
- **`criarModuloAcesso(db, coleção = "perfis")`:** cadastro aberto com **aprovação do administrador**. Cada pessoa tem `perfis/{uid}` com `status`: `pendente`, `aprovado` ou `bloqueado`. Funções: `obter(uid)`, `ouvir(uid, aoMudar)`, `solicitar(uid, email, nome)`, `ehAdmin(uid)` (existe `admins/{uid}`, criado à mão no console), `listar(status)`, `definirStatus(uid, status, adminUid)` e `excluir(uid)`. As regras do Firestore (blocos `perfis` e `admins`) garantem que só o administrador aprova.
- **Login (`criarModuloAuth`), três funções a mais:** `recuperarSenha(email)` (igual a `redefinirSenha`), `reautenticar(senha)` (confirma a senha antes de uma ação sensível) e `excluirConta(senha)` (apaga a conta de quem está logado).
- **Qual sincronia usar:** `criarSincronia` (seção 2.14) para app novo; `criarModuloSincronia` para app que já grava em `dados_pessoais/{uid}/{app}_{coleção}`, para não mudar o caminho dos dados (regra 55d).

### 2.18 Selo de versões e aviso de core novo (v4.6)

**`FenixCore.versoes`** (regra 61) mostra, em todo app, o selo **`v3.2 | c 4.6`**: `v` é a versão do app e `c` é a versão do core que ele está usando. Assim você vê de relance o que está atualizado.

- **`versoes.core`:** a versão deste arquivo do core, por exemplo `"4.6"`.
- **`versoes.selo("3.2")`:** devolve só o texto, `v3.2 | c 4.6` (aceita `"v3.2"` também).
- **`versoes.montarSelo(container, "3.2", { coreMinimo, livro, verificar, detalhe })`:** desenha o selo (um botão com 44 px de altura de toque) dentro do container. `coreMinimo` é o core mais antigo que o app aceita; `livro` é a versão do Livro das Regras que o app atende (a mesma do selo da regra 53); `verificar: false` desliga a consulta pela internet; `detalhe: true` já abre a explicação (a tela Sobre usa assim).
- **Indicador amarelo `⬆ c 4.7`:** com internet, o core lê o `versao.json` publicado; se a versão publicada for maior que a do aparelho, o selo ganha esse ponto. Ao tocar, o texto explica que basta fechar e abrir o app com internet, porque o core se atualiza sozinho ao carregar.
- **Indicador vermelho `⚠ c 4.6+`:** o core em uso é menor que o `coreMinimo` do app (o app pode não ter as funções que usa).
- **Sem internet:** nada de aviso e nada de erro; o selo aparece só com `v` e `c`. A consulta usa o cache do aparelho por 6 horas e tem limite de 6 segundos.
- **`versoes.verificar({ forcar })`:** a mesma consulta, sem desenhar nada; devolve `{ online, coreEmUso, publicada: { core, livro }, nova }`. `forcar: true` ignora as 6 horas.
- **`versoes.comparar(a, b)`:** compara versões número a número (`4.10` é maior que `4.9`).
- **Tela Sobre:** `FenixCore.sobre.montarTela` aceita `livro` e `coreMinimo`, mostra as linhas **Core em uso** (`c`) e **Livro das Regras** (`l`) e desenha o selo com a explicação aberta.
- **Quem mantém o `versao.json`:** o pacote da biblioteca. Ele não tem cópia com versão no nome e fica na raiz do repositório, ao lado do `fenix-core.js`.

### 2.19 Teste de 15 dias de uso, licença e somente leitura (v5.1; dias de uso na v6.9)

**`FenixCore.licenca`** ganha a medição do teste gratuito e a trava de gravação (regra 62). Todo cliente usa o app por inteiro por 15 **dias de uso** (v6.9; antes eram 15 dias corridos): só contam os dias em que ele abre o app, pelo horário de Brasília, e vários acessos no mesmo dia valem um. Há um teto de 45 dias corridos desde o primeiro acesso. Exemplo: primeiro acesso em 01/12 e nenhum acesso em 04/12 e 05/12, o 15º dia de uso é 17/12. Depois do teste, precisa de licença por tempo ou definitiva; sem nenhuma das duas o app só lê.

- **`licenca.acesso(dados, agora, app, opcoes)`:** pura, sem banco. Recebe os dados da empresa (`licenca`, `licencaAte`, `testeInicio` e, desde a v6.9, `diasUsados` e `ultimoUso` do contador) e devolve `{ tipo, modo, podeGravar, dias, fim, motivo }`; no teste, devolve também `diasUsados`, `prazoMaximo` (último dia possível) e, ao encerrar, `encerradoPor` (`"dias-de-uso"` ou `"prazo-maximo"`). Sem contador (empresa anterior à v6.9), conta dias corridos desde o `testeInicio`. Aqui `dias` é quantos dias de uso faltam, contando hoje. **[v7.0]** `opcoes` = `{ diasTeste, diasTeto }`: `diasTeste` (inteiro de 1 a 365; padrão 15) muda o prazo e `diasTeto` o teto em dias corridos (padrão: o maior entre 45 e 3 vezes o prazo); valores inválidos são ignorados e, sem opções, tudo é como na v6.9. Para app sem empresa; em app com empresa as regras do Firestore fixam 15 e 45. `modo` é `"teste"`, `"ativa"` ou `"somente-leitura"`. Empresa sem `testeInicio` (criada antes da v4.9) fica liberada (`motivo: "teste-sem-inicio"`) até o administrador carimbar a data.
- **[v6.9] `licenca.lerUso(db, empresaId)`** e **`licenca.registrarUso(db, empresaId, dadosEmpresa)`:** leem e atualizam o contador `empresas_uso/{empresaId}` (`diasUsados`, `ultimoUso`). O `carregar` chama o registro sozinho, uma vez por dia; se as regras do Firestore recusarem ou faltar internet, o acesso é calculado por dias corridos, sem erro. Na primeira vez, empresas antigas começam com os dias corridos já passados.
- **`licenca.carregar(db, uid)`:** lê o vínculo e a empresa do usuário, registra o dia de uso (v6.9), calcula o acesso e guarda no aparelho (`fenix_acesso_<uid>`), para valer também sem internet. Sem vínculo, ou offline sem cópia guardada, não trava. Chame logo depois do login.
- **`licenca.acessoAtual()`, `podeGravar()`, `definirAcesso(acesso)`:** consultam ou definem o acesso em uso. O core passa a recusar as gravações quando `podeGravar` é falso.
- **`licenca.exigirGravacao()`:** lança o erro de código `FENIX_SOMENTE_LEITURA` quando o app está em somente leitura; use em gravações próprias do app. As gravações do core (pessoas, catálogo, `appData`, módulos de pessoas, dados pessoais e sincronia) já a chamam sozinhas.
- **`licenca.mensagem(acesso)`:** o texto pronto para mostrar ao cliente (v6.9: "restam N dias de uso" e o prazo máximo, sem data fixa de fim).
- **`licenca.montarAviso(container)`:** desenha a faixa do topo: amarela durante o teste (com os dias que faltam), vermelha em somente leitura, com o botão de WhatsApp para contratar (44 px de toque).
- **Apps sem login e sem banco:** `licenca.acessoLocal(app, agora, opcoes)` conta os dias de uso e o teto (45 dias, ou 3 vezes o prazo quando maior; `opcoes.diasTeste` vem de `configRemota.opcoesTeste(cfg)`, v7.0) no aparelho (chave `fenix_teste_uso_<app>`; a chave antiga `fenix_teste_inicio_<app>` é migrada sozinha); `licenca.ativarLocal(db, app, email)` confere o espelho `licencas/{ID}` e guarda a licença no aparelho (`fenix_licenca_local_<app>`). **Limite:** é uma trava leve; limpar os dados do navegador reinicia a contagem, a menos que o cliente restaure um backup feito pelo app (`backup.aplicarTeste`, seção 2.8). Não é problema: a nuvem só existe com licença.
- **[v5.4] Aviso automático:** em todo app com login por `criarModuloAuth(app).aoMudarEstado`, o core chama `licenca.carregar` sozinho depois do login (a trava de gravação do core passa a valer) e mostra uma faixa fixa no rodapé com o botão de WhatsApp: amarela e fechável durante o teste, vermelha e fixa em somente leitura. Chamar `montarAviso` faz o app assumir o aviso e a faixa some. `licenca.automatico(false)` desliga tudo. Funciona em apps antigos sem alteração; apps só no aparelho (sem login) não recebem a faixa e usam `acessoLocal`.
- **`criarEmpresa`:** passa a gravar `testeInicio` com a hora do servidor. As regras do Firestore exigem isso e impõem o mesmo que o core: o servidor recusa a gravação de uma empresa com teste e licença vencidos. **[v6.9]** As regras conferem o teto de 45 dias corridos e os 15 dias de uso do contador `empresas_uso`.
- **[v5.4] Prêmio de indicação:** `licenca.acesso(dados, agora, app)` aceita o nome do app como 3º parâmetro; se a empresa tem um prêmio vigente para ele (`premios.{app}`), o resultado é `{ tipo: "premio", modo: "ativa", podeGravar: true }`. O `licenca.carregar` passa sozinho o nome dado no `FenixCore.init`. Sem o 3º parâmetro nada muda.
- **Exportar o backup continua liberado** em somente leitura (regra 44), porque não grava no banco.

### 2.20 Administração: equipe, níveis e clientes (v5.2)

**`FenixCore.admin`** (regra 63) é o que a página `admin/fenix-admin.html` chama; nenhum app usa.

- **`admin.ehRaiz(usuario)`:** verdadeiro para os 4 e-mails raiz (v6.6): fenicris@gmail.com, fenicris.dev@gmail.com, trampodofenix@gmail.com e baudofenix@gmail.com, só com e-mail verificado pelo Google.
- **[v6.6] `admin.SUPREMO` e `admin.ehSupremo(usuario)`:** o Supremo é fenicris@gmail.com (verificado). Só ele remove ou altera administradores e auxiliares criados por outros.
- **[v6.6] `admin.equipe.podeGerir(usuario, membro)`:** diz se a tela deve oferecer Editar, Desativar e Remover: Supremo, sempre; administrador, só auxiliar (não admin) criado por ele (`criadoPor`); cadastro sem `criadoPor`, só o Supremo. É só conforto da tela; quem decide é o `firestore.rules`.
- **`admin.meuNivel(db, usuario)`:** `"admin"`, `"comercial"`, `"suporte"` ou `null`. Os raiz são sempre `admin`; os outros vêm de `equipe_fenix/{e-mail em minúsculas}` (ativo e com nível válido).
- **`admin.pode(nivel, acao)`:** `"ver"` (suporte ou mais), `"licenca"` (comercial ou mais), `"equipe"` (só admin).
- **`admin.equipe.listar / salvar / excluir`:** gere os colaboradores (e-mail, nome, nível, ativo). **v6.6:** `salvar(db, membro, por)` grava `criadoPor` e `criadoEm` ao CRIAR (`por` = e-mail de quem cria) e nunca os altera depois. **Hierarquia:** qualquer administrador cria administradores e auxiliares; nenhum administrador altera/apaga outro administrador; cada administrador gere só os auxiliares que criou; só o Supremo remove administradores e auxiliares alheios; os outros 3 raiz mantêm licença, equipe (criar) e prêmios, mas não removem os de outros. Prefira `ativo=false` a `excluir`. Fraqueza: o Supremo é ponto único; ative verificação em duas etapas na conta dele; trocar o Supremo exige editar regras e core e republicar.
- **`admin.clientes.listar(db)`:** todas as empresas, já com o acesso calculado.
- **`admin.clientes.definirLicenca(db, empresaId, { tipo, ate, obs, por })`:** `teste`, `tempo` (exige data) ou `definitiva`; atualiza também o espelho `licencas/{ID do e-mail do dono}` do login Google. **[v7.0]** Também concede (licença definitiva) ou revoga (volta para teste) a assinatura da nuvem em `assinantes_nuvem/{e-mail do dono}`; licença por tempo não muda a assinatura; se essa gravação for recusada, a licença já foi gravada e o ajuste fica para a administração.
- **`admin.clientes.prorrogarTeste(db, empresaId, dias)`** e **`reiniciarTeste(db, empresaId)`:** somam dias de uso (v6.9; também adiantam o primeiro acesso se o teto de 45 dias cortaria os dias somados) ou recomeçam o teste com o contador zerado.
- **`admin.clientes.carimbarSemInicio(db)`:** grava `testeInicio` agora nas empresas antigas sem data e sem licença. **Rode uma vez**, logo depois de publicar as regras da v4.9: é o "15 dias a partir da publicação".
- **[v5.4] `admin.indicacoes.listar(db)` e `admin.indicacoes.liberarPremio(db, indicadoEmpresaId, appId, por)`:** a primeira devolve as empresas que vieram por indicação com o estado (`aguardando`, `elegivel`, `liberado` ou `invalida`); a segunda libera o prêmio de 1 ano e só aceita indicado `elegivel` e app da lista `APPS_PREMIO`.
- **A página `admin/fenix-admin.html`:** abas Clientes (busca, resumo, +15 e +30 dias, reiniciar, conceder licença por tempo ou definitiva, revogar, carimbar) e Equipe (adicionar, editar, ativar e desativar, remover; os administradores raiz aparecem fixos). Quem manda de verdade são as regras: um nível que não pode a ação recebe "sem permissão".

### 2.21 Texto seguro e versão do esquema dos dados (v5.0)

**`FenixCore.seguranca`** (regra 64) impede que texto do usuário vire código na tela. Exemplo do problema: um cliente cadastrado com o nome `<img src=x onerror=...>` que, ao entrar num `innerHTML`, executaria o código.

- **`seguranca.escaparHTML(valor)`:** troca &, <, >, aspas, apóstrofo e crase por entidades; `null` e `undefined` viram texto vazio.
- **``seguranca.html`<b>${nome}</b>` ``:** modelo que escapa cada valor interpolado; arrays são juntados; o resultado vai direto em `innerHTML` e também dentro de outro `html` sem escapar duas vezes.
- **`seguranca.bruto(trecho)`:** marca um trecho que já é HTML seu (nunca texto de usuário) para o modelo não escapar.
- **`seguranca.urlSegura(url)`:** só `http`, `https`, `mailto` e `tel`; qualquer outra coisa (como `javascript:`) vira `#`.
- **Regra de ouro:** se der, use `textContent`; as funções acima são para quando for preciso montar HTML.

**`FenixCore.esquema`** (regra 65) cuida da versão do formato dos dados guardados no aparelho.

- **`esquema.versao(chave)`:** a versão gravada (1 se ainda não houver).
- **`esquema.migrar(chave, versaoAtual, { 2: f, 3: g })`:** se a versão gravada for menor, guarda a cópia `chave__backup_v<antiga>`, aplica as funções na ordem (cada uma recebe os dados lidos e devolve os novos, ou altera e não devolve nada) e grava. Em erro, devolve os dados originais e `{ migrado: false, erro }`. Nunca apaga dados. Retorna `{ migrado, de, para, backup }`.
- **Dados no Firestore:** o core não migra sozinho; o app migra na primeira abertura, em lotes, depois de oferecer o backup (regra 44).

### 2.22 Saída protegida: não perder o que está sendo editado (v5.2)

**`FenixCore.saida`** (regra 71) resolve o problema de perder uma sequência de configurações ou um cadastro por um movimento sem querer: um toque fora da janela, o botão Voltar do celular, ou rolar a tela para cima e a página atualizar.

- **`saida.confirmar(mensagem, { textoSair, textoFicar })`:** abre a janela de pergunta e devolve uma promessa: `true` se a pessoa escolheu sair, `false` se escolheu continuar. Botões de 44 px; o foco começa em **Continuar editando**; ESC e o toque fora também continuam.
- **`saida.guardar(fecharFn, temAlteracoes, { mensagem, sempre })`:** devolve uma função para ligar ao botão Fechar, Voltar ou Cancelar: se houver alterações (ou `sempre: true`) pergunta antes de chamar `fecharFn`.
- **`saida.proteger({ temAlteracoes, mensagem, sempre, aoSair, puxarParaAtualizar })`:** protege a tela inteira: o navegador avisa ao fechar ou recarregar a aba; o botão Voltar do celular pergunta e fica na tela; puxar para baixo para atualizar fica desligado (`overscroll-behavior`), a menos que `puxarParaAtualizar: true`. Devolve `{ liberar() }`: chame depois de salvar ou ao concluir o assistente.
- **`saida.formulario(form)`:** devolve `{ tem(), marcarSalvo() }`, que compara os campos de agora com os do início (ou do último `marcarSalvo`); use `tem` como `temAlteracoes`.
- **Exemplo:** `const f = FenixCore.saida.formulario(form); const p = FenixCore.saida.proteger({ temAlteracoes: f.tem }); botaoFechar.onclick = FenixCore.saida.guardar(fechar, f.tem); ... ao salvar: f.marcarSalvo(); p.liberar();`
- **Limite:** nos navegadores de celular o aviso de fechar a aba é decisão do navegador e pode não aparecer; por isso o botão Voltar e o puxar para atualizar têm tratamento próprio.

### 2.23 Compartilhar o app (v5.4)

**`FenixCore.compartilhar`** (regra 74) dá a todo app o botão **Compartilhar**. Não usa banco.

- **`compartilhar.iniciar({ nomeApp, url, email, container })`:** a chamada que o app faz, uma vez, depois do `init`. Guarda o código de indicação do link, desenha o botão no `container` (se vier) e, com a campanha ligada, mostra o aviso da regra 75. Nunca lança erro.
- **`compartilhar.montarBotao(container, { nomeApp, url, email, texto })`:** só o botão (44 px de toque). **`compartilhar.abrir(opcoes)`:** abre a janela com Enviar por WhatsApp, Enviar por e-mail, Copiar link e, no celular, Mais opções (o compartilhamento do aparelho). ESC e o toque fora fecham.
- **`compartilhar.links({ nomeApp, url, codigo })`:** devolve `{ link, mensagem, whatsapp, email }`, para o app que quiser montar a sua tela. Sem `url`, vale o endereço atual sem parâmetros; sem `codigo` válido, o link sai sem o `?ind=`.
- **Com o `email` do usuário logado,** o link leva o código dele (`?ind=…`), usado pela campanha da seção 2.24.
- **Exemplo:** `FenixCore.compartilhar.iniciar({ nomeApp: "Gestor do Tempo", url: "https://fenicris-dev.github.io/Fenix-Gestor-do-Tempo/", email: usuario.email, container: "#menu" });`
- **Cuidados:** o endereço é o do app publicado (`index.html`), nunca o de um arquivo com versão. O app não lê contatos: quem escolhe com quem compartilhar é a pessoa. O "Copiar link" depende da permissão do navegador; se falhar, a janela mostra o link para copiar à mão.

### 2.24 Compartilhe e ganhe (v5.4)

**`FenixCore.indicacoes`** (regras 75 e 76) é a campanha em que quem indica ganha **1 ano de acesso a outro app** da lista, só depois que o indicado **contratar a licença** e com liberação **manual** do Cristiano. Nunca em dinheiro.

- **A chave:** o documento `config/indicacoes` (`{ ativa: true | false }`), que qualquer um lê e só o administrador grava. **`indicacoes.ativa(db)`** lê (sem rede vale a última leitura guardada); **`indicacoes.definirAtiva(db, sim, por)`** liga ou desliga; a página `admin/fenix-admin.html` faz isso pela aba Indicações.
- **`indicacoes.avisoAbertura(db, opcoes)`:** mostra, uma vez por sessão e só com a campanha ligada, "Compartilhe e ganhe acesso de 1 ano a um dos nossos aplicativos", a lista dos apps do prêmio e as condições, com os botões Compartilhar agora e Agora não. O app não chama direto: `compartilhar.iniciar` já chama.
- **`indicacoes.APPS_PREMIO`:** a lista manual de apps do prêmio, escrita no core (`{ id, nome, url }`; o `id` é o nome usado no `FenixCore.init`). Hoje: Gestor do Tempo, Cápsula do Tempo e Controle de Compras. Confira os nomes e endereços antes de ligar a campanha.
- **O rastro da indicação:** `indicacoes.codigo(email)` devolve o código (10 caracteres, derivado do e-mail); `indicacoes.capturar()` guarda neste aparelho o primeiro `?ind=` que chegar (o core já chama ao carregar); `indicacoes.codigoCapturado()` lê. **`criarEmpresa`** grava esse código em `empresas/{id}.indicadoPor`.
- **A liberação (página administrativa):** a aba Indicações lista os indicados com o estado (aguardando contratar a licença, pode liberar, liberado, inválida). Em "Liberar prêmio" o administrador escolhe o app e o sistema grava `premios.{app}` na empresa de quem indicou (1 ano) e marca o indicado como premiado, na mesma operação. Pelo core: `admin.indicacoes.listar` e `admin.indicacoes.liberarPremio`.
- **Como o prêmio vale:** `licenca.acesso(dados, agora, app)` e as regras do Firestore liberam a gravação naquele app, mesmo com o teste vencido. No servidor isso vale para os apps que guardam os dados em `dados_pessoais/{uid}/{app}` (ou `{app}_{coleção}`). Em app com dados da empresa, conceda uma licença por tempo de 1 ano no lugar.
- **O que impede abuso:** o prêmio só sai com indicado que contratou a licença; cada indicado vale um prêmio; auto-indicação e código sem dono são inválidos; as regras do Firestore recusam empresa criada já com prêmio ou marcada como premiada.
- **Cuidados:** com o banco desligado o aviso não aparece (a chave está no banco). O link com `?ind=` guarda o código do primeiro indicador que a pessoa seguiu. O código é só um identificador; quem confere a indicação é o administrador.

### 2.25 Onde guardar os dados (v5.5)

**`FenixCore.armazenamento`** (regra 77) pergunta ao usuário se os dados ficam **só neste aparelho (padrão)** ou **na nuvem da Fênix**, e deixa mudar depois. Não usa banco: a escolha fica no aparelho (por app).

- **`armazenamento.iniciar({ app, nomeApp, temNuvem, modoAtual, container, aoMudar })`:** a chamada do app, uma vez, depois do `init`. Se o usuário ainda não respondeu, abre a pergunta do primeiro acesso (só fecha com a resposta); com `container`, desenha o bloco "Onde guardar meus dados" no menu Ajuda ou em Configurações. Devolve o modo em vigor (`"local"` ou `"nuvem"`).
- **`armazenamento.modo(app)`, `nuvem(app)`, `escolheu(app)`:** o app consulta antes de iniciar a sincronia ou gravar na nuvem. Sem resposta, vale o `modoAtual` informado (app antigo que já usava a nuvem) ou `"local"`.
- **`armazenamento.perguntar({ nomeApp, temNuvem, atual, obrigatoria })`:** só a janela. Devolve `"local"`, `"nuvem"` ou `null` (cancelou). **[v7.0]** A opção `motivoSemNuvem: "assinantes"` (também em `iniciar` e `montarConfig`) troca o texto da nuvem desativada por "A nuvem é exclusiva de quem assina (licença definitiva)."; sem ela o texto é "Este app ainda não guarda dados na nuvem.". **`armazenamento.montarConfig(container, { app, nomeApp, temNuvem, aoMudar })`:** só o bloco de configuração.
- **`aoMudar(novo, antigo)`:** o app inicia ou para a sincronia e envia os dados do aparelho. Se lançar erro, a escolha não é gravada e o bloco mostra "Não foi possível mudar agora".
- **Os avisos oficiais:** `AVISO_LOCAL` (formatar, limpar o histórico ou os dados do navegador, ou desinstalar apaga tudo), `AVISO_NUVEM`, `AVISO_PARA_NUVEM` e `AVISO_PARA_LOCAL`.
- **Receita (app com sincronia):** `const modo = await FenixCore.armazenamento.iniciar({ app: "fenix-gestor-do-tempo", nomeApp: "Gestor do Tempo", container: "#config", modoAtual: "nuvem", aoMudar: async (novo) => { if (novo === "nuvem") { sync.iniciar(); await sync.importarLista(lerLocal()); } else sync.parar(); } }); if (modo === "nuvem") sync.iniciar();`
- **Cuidados:** o core não liga a sincronia sozinho (apps antigos não mudam de comportamento enquanto não chamarem). Login e licença seguem como são. Em outro aparelho a pergunta aparece de novo. Ao passar para a nuvem, ofereça o backup antes (regra 44).

### 2.26 Salas online: jogo, estudo em grupo e simulado da turma (v6.0)

**`FenixCore.salas`** (regra 80) abre uma sala na nuvem da Fênix, na qual um anfitrião (professor ou amigo) leva as perguntas de um banco a vários participantes que entram **sem cadastro**, só com apelido, pelo código, link ou QR Code. Usa o banco (Firestore) e o login anônimo do Firebase: é preciso ligar **Anônimo** em Authentication e publicar o `firestore.rules` (que traz o bloco das salas desde a v6.1).

- **`salas.disponivel()`:** `true` quando o core tem o login anônimo. O app testa antes de mostrar a tela de salas; com core velho, esconde o recurso.
- **`salas.entrarAnonimo()`, `salas.uid()`, `salas.agora()`:** entra de forma anônima (devolve o uid; desde a v6.1 espera o Firebase restaurar o login e, se já houver alguém logado, mantém essa pessoa em vez de trocar por anônima); o uid atual; a hora do servidor em milissegundos (calibrada ao criar ou entrar numa sala; use para cronômetros).
- **`salas.criar({ titulo, modo, tempoPerg, tempoTotalMin, ttlHoras, perguntas })`:** cria a sala e devolve o código de 6 caracteres. `modo` é `"jogo"`, `"estudo"` ou `"simulado"`. Cada pergunta é `{ enun, alts, c, exp, errs }` (`c` = índice da correta); até 50. O enunciado e as alternativas vão para `perguntas/` e a resposta certa e as explicações para `gabarito/`.
- **`salas.entrar(codigo, apelido)`:** participante entra (ou troca o apelido). Falha se a sala não existe ou expirou. Devolve `{ uid, sala }`.
- **`salas.obter`, `ouvir`, `ouvirJogadores`, `ouvirRespostas`, `lerPerguntas`:** leitura e escuta em tempo real (`ouvir*` devolvem a função que cancela a escuta). `lerGabarito(codigo, n)` só funciona depois que o anfitrião liberar a pergunta `n`.
- **Anfitrião:** `atualizarSala`, `iniciarPergunta(codigo, n)` (jogo), `liberar(codigo, quantas)` (libera o gabarito das primeiras N), `iniciarSimulado(codigo, minutos)`, `encerrar(codigo, liberarTudo, n)`, `gravarPlacar(codigo, { uid: { pontos, acertos } })` (os pontos são calculados no aparelho do anfitrião) e `apagar(codigo)` (apaga a sala e tudo dentro dela).
- **`salas.responder(codigo, n, alt)`:** grava a resposta com a hora do servidor. No jogo e no estudo vale uma vez só; no simulado o aluno pode trocar até o fim do tempo.
- **Receita (anfitrião):** `const cod = await FenixCore.salas.criar({ titulo, modo: "jogo", perguntas }); FenixCore.salas.ouvirJogadores(cod, lista => ...); await FenixCore.salas.iniciarPergunta(cod, 0);` ... e, quando todos responderem, `await FenixCore.salas.liberar(cod, 1)`.
- **Cuidados:** a sala vai para a nuvem mesmo que o resto do app seja só local; avise o usuário (regra 80). Não peça nome completo. Agende no console do Firebase uma política de TTL no campo `expiraEm` da coleção `salas` para limpar salas esquecidas (as subcoleções são apagadas por `apagar`).

### 2.27 Reservas de horário com página pública (v6.2)
**`FenixCore.reservas`** (regra 81) é a agenda de um profissional que atende clientes finais (hoje, o Fênix | Go): a página pública do profissional mostra perfil e horários livres sem login; reservar exige login. Usa o banco (Firestore) e exige o bloco `go_publico`/`go_reservas` no `firestore.rules` (**ainda não incluído no pacote: ver o changelog da v6.4**).

- **Modelo de dados:** `go_publico/{slug}` é o perfil público (leitura aberta; traz `empresaId`, `donoUid`, `valorKm`, `taxaBase`, `bufferMin`); `go_publico/{slug}/ocupados/{bloco}` guarda só o número do bloco de 15 minutos, SEM dado pessoal; `go_reservas/{id}` é a reserva completa (só o passageiro e o motorista leem).
- **Reserva atômica:** `reservar` grava, num único lote, a reserva e um documento "ocupado" por bloco. As regras só deixam CRIAR um ocupado; se outro passageiro já ocupou um bloco, o lote todo falha e nada é gravado, e o core devolve o erro `FENIX_HORARIO_OCUPADO` ("Este horário acabou de ser reservado por outra pessoa. Escolha outro."). Série de até 400 blocos por reserva (`MAX_BLOCOS`).
- **Tempo (funções puras, sem banco):** `blocoDe(ms)`, `inicioDoBloco(b)`, `inicioDoDia(ms)`, `diaDaSemana(ms)`, `blocos(iniMs, fimMs, bufferMin)` (a corrida ocupa do início ao fim mais o buffer, em blocos de 15 min), `serie({ primeiroMs, duracaoMin, diasSemana, periodoDias })` e `iniciosLivres({ diaMs, faixas, duracaoMin, bufferMin, ocupados, agoraMs })`. Fuso fixo UTC-3 (Brasil, sem horário de verão).
- **Leitura sem login:** `ocupados(slug, deMs, ateMs)` (conjunto de blocos), `ouvirOcupados(slug, deMs, ateMs, aoMudar, aoErro)` (tempo real; devolve a função que para a escuta), `livre(slug, ocorrencias, bufferMin)` e `perfil(slug)` (o perfil ou `null`).
- **Motorista:** `salvarPerfil(slug, dados)` (na criação exige `empresaId`; o endereço `slug` tem 3 a 40 caracteres: minúsculas, números e hífen; respeita o somente leitura), `bloquear({ slug, empresaId, iniMs, fimMs, motivo })` (mesmo caminho da reserva, tipo "bloqueio"), `doMotorista(empresaId)` e `ouvirDoMotorista(empresaId, aoMudar, aoErro)`.
- **Passageiro:** `reservar({ slug, empresaId, ocorrencias, bufferMin, dados })` com `dados = { nome, whatsapp, origem, destino, km, valorKm, taxaBase, precoUnitario, precoTotal, contratoVersao }`; `cancelar(reservaId, motivo)` (passageiro ou motorista; libera os blocos) e `doPassageiro()`.
- **Exceção da regra 58 (cliente final):** `licenca.liberaGoogle(db, { app, email, clienteFinal: true })` e `licenca.confirmarAposGoogle(db, modAuth, usuario, app, { clienteFinal: true })` devolvem `true` sem exigir licença definitiva e sem desligar a conta. O motorista NUNCA passa `clienteFinal`; o app tem entradas separadas ("Sou passageiro" e "Sou motorista").
- **Cuidados:** o contrato não usa CPF (regra 81f). O km é calculado no aparelho; as regras só conferem preço unitário e buffer. Os horários de atendimento por dia da semana são aplicados pelo app, não pelas regras. A busca de endereço ao digitar (Nominatim) envia o texto digitado a um serviço de terceiros: use espera de 1 segundo, mínimo de 4 caracteres e cache (regra 81g).

### 2.28 Ficha de funções e marcador no app (`FenixCore.funcoes`, v6.8, não usa banco)
O catálogo da Ficha (letras A a S) vive no core, para que a pergunta de abertura e a leitura do marcador sejam sempre as mesmas (regra 83).
- **`funcoes.CATALOGO`:** lista `{ letra, nome, regras, pergunta }`. Hoje: A banco, B login, C cadastro PF/PJ, D produto/equipamento, E backup, F PDF, G dashboard, H Google, I sincronia, J tema escuro, K endereço padrão, L ISBN, M código de barras, N veículos, O dados territoriais e fiscais, P estudo, Q salas, R agendamento, S meios do cliente.
- **`funcoes.ler(doc?)`:** lê `fenix-livro`, `fenix-ficha` e `fenix-ficha-off` do `<head>` e devolve `{ livro, marcadas, recusadas, naoPerguntadas, temSelo }`. Sem `fenix-ficha-off` (app antigo), tudo que não está marcado é "não perguntado".
- **`funcoes.situacao(doc?)`:** a lista inteira com o estado de cada letra (`marcada`, `recusada` ou `nao-perguntada`), para mostrar ao Cristiano.
- **`funcoes.diferenca(doc, novasMarcadas)`:** o que incluir e o que excluir em relação ao marcador atual.
- **`funcoes.metaTags(marcadas, livro?)`:** as três tags prontas para o `<head>` (a versão do livro padrão é a do core).
- **`funcoes.texto(doc?)`:** resumo em linhas ("Marcadas: ...; Não marcadas: ...; Ainda não perguntadas: ...") para a tela Sobre ou para a conversa.

### 2.29 Consultas por API (`FenixCore.consultas`, v6.8, não usa banco)
Todas devolvem um objeto padronizado com `fontes` (de onde veio cada campo) e `falhas` (APIs que não responderam), ou `null` se nenhuma fonte achou. A primária manda; as secundárias só completam o que ficou vazio. Cache de 24 horas no aparelho (`localStorage`, falha em silêncio) e tempo limite de 8 segundos por chamada. Erro de rede nunca derruba o app: devolve `null`. Valor inválido lança erro com mensagem em português.
- **`consultas.cnpj(cnpj)`:** BrasilAPI e, se faltar razão social, situação, CNAE, natureza ou parte do endereço, CNPJ.ws. Devolve razão social, nome fantasia, situação, data de abertura, natureza jurídica, porte, capital social, CNAE principal e secundários, sócios, telefone, e-mail e `endereco` (`cep`, `codigoIBGE`, `tipoLogradouro`, `nomeLogradouro`, `numero`, `complemento`, `bairro`, `cidade`, `uf`). Se o endereço ainda estiver incompleto e houver CEP, completa por `consultas.cep`. As funções antigas (`pessoas.buscarNaReceita`, `consultarCNPJ`) continuam como estavam.
- **`consultas.cep(cep)`:** ViaCEP, depois BrasilAPI v2 e, para o código IBGE, a API do IBGE. Já separa o logradouro (`tipoLogradouro: "R."`, `nomeLogradouro: "Sergipe"`, `logradouroCompleto: "R. Sergipe"`).
- **`consultas.isbn(isbn)`:** aceita ISBN-10 ou 13 (converte), BrasilAPI, Google Books e Open Library. Devolve título, subtítulo, autores, editora, data, páginas, idioma, sinopse, categorias e capa.
- **`consultas.gtin(codigo)`:** Open Food Facts, Open Products Facts e Open Beauty Facts (a mesma plataforma aberta, para produtos que não são alimento). Devolve nome, marca, quantidade, categorias, ingredientes, alergênicos, nutrição e foto. A GS1 Brasil exige contrato e não está ligada.
- **`consultas.fipe.marcas(tipo)`, `modelos(tipo, codigoMarca)` e `preco(codigoFipe)`:** tabela FIPE pela BrasilAPI (`tipo`: carros, motos ou caminhoes). O preço vem como número. Não há consulta por placa.
- **`consultas.ibge.estados()`, `municipios(uf)`, `regioes()`, `paises()` e `codigoMunicipio(cidade, uf)`:** API oficial do IBGE.
- **`consultas.ncm(codigo)`, `banco(codigo)`, `ddd(ddd)` e `cnae(codigo)`:** BrasilAPI (NCM, banco, DDD) e IBGE (CNAE). CFOP, CEST e NBS não têm API aberta conhecida: só o formato é validado (`mascaras.validar("cfop", ...)`).
- **`consultas.ligar(raiz?)`:** liga o HTML. Campo com `data-consulta="cnpj"`, `"isbn"` ou `"gtin"` consulta ao sair (Enter, Tab ou clique fora), só com valor válido, e preenche os alvos `data-cnpj="razaoSocial|nomeFantasia|situacaoCadastral|dataAbertura|naturezaJuridica|porte|cnaePrincipal|telefone|email"`, `data-isbn="titulo|subtitulo|autores|editora|dataPublicacao|paginas|idioma|sinopse|categorias|capaUrl"` e `data-gtin="nome|marca|quantidade|categorias|ingredientes|alergenicos|fotoUrl"`. Se houver campos `data-end`, o endereço do CNPJ vai para eles. `[data-consulta-status="cnpj"]` mostra "Consultando..." ou o aviso de falha. O campo recebe o evento `fenix-consulta` com o resultado. Campo editado à mão não é sobrescrito por uma consulta do mesmo valor; valor novo no campo de consulta refaz o preenchimento.
- **Limites honestos:** as APIs foram escritas conforme a documentação e testadas com respostas simuladas, não com a internet real; confira no navegador (Painel). As APIs gratuitas têm limite de uso (a CNPJ.ws, cerca de 3 consultas por minuto), e o cache ajuda.

### 2.30 Endereço padrão (`FenixCore.endereco`, v6.8, não usa banco)
- **Campos (`data-end`):** `cep`, `ibge`, `logradouro` (o TIPO: R., Av., Pç.), `endereco` (o NOME da via: Sergipe), `numero`, `complemento`, `referencia`, `bairro`, `cidade`, `uf`, `observacao`. Dados: `cep`, `codigoIBGE`, `tipoLogradouro`, `nomeLogradouro`, `numero`, `complemento`, `referencia`, `bairro`, `cidade`, `uf`, `observacao`.
- **`endereco.html(prefixo?)`:** o bloco pronto, na ordem da regra 85. **`endereco.ligar(raiz?)`:** liga o CEP (ao sair do campo por Enter, Tab ou clique busca e preenche IBGE, logradouro, endereço, bairro, cidade e UF; Nº, complemento, referência e observação ficam para o usuário). Devolve `{ preencher, ler, validar, limpar, buscar }`. CEP novo substitui o que foi preenchido, inclusive o que foi editado; o mesmo CEP não consulta de novo. CEP não encontrado ou sem internet: aviso e preenchimento à mão, sem apagar nada.
- **`endereco.abreviarTipo("Rua")`** devolve `R.`; **`separarLogradouro("Rua Sergipe")`** devolve `{ tipo: "R.", tipoExtenso: "Rua", nome: "Sergipe" }`; **`montarLogradouro`**, **`abreviarComplemento("Apartamento 12")`** (`Apto 12`) e **`abreviarTitulos`** (Doutor vira Dr.). A tabela segue a prática dos Correios.

### 2.31 Acordeão exclusivo (`FenixCore.acordeao`, v6.9, não usa banco)
- **`acordeao.iniciar(container?, { rolar })`:** chame uma vez depois do `init` (regra 18). Sem container vale a tela inteira. Quando há mais de um acordeão no mesmo grupo, abrir um fecha o que estava aberto (abre Cidades, fecha UF). Devolve `{ destruir }`; chamar de novo no mesmo container devolve o mesmo controle.
- **O que ele entende:** `<details>` nativo, e cabeçalhos com `aria-expanded` e `aria-controls`. No segundo caso o app continua abrindo e fechando o próprio painel: o core fecha o outro "tocando" no cabeçalho dele, então a animação e o código do app valem. Acordeões criados depois também são acompanhados.
- **Grupo:** acordeões do mesmo nível dentro do container. Acordeão dentro de outro forma outro grupo e não fecha o de fora.
- **Exceções:** `data-acordeao-livre` no container do grupo deixa vários abertos ao mesmo tempo; o cartão do dashboard (`.fx-dash-card`) não entra. Com `rolar` (padrão), se o fechamento do outro empurrar o cabeçalho aberto para fora da tela, a página rola até ele (sem animação se o aparelho pede menos movimento).
- **Cuidado:** acordeões que já vêm abertos ao carregar não são fechados (a regra 18 manda começarem fechados).

### 2.32 Configuração remota (`FenixCore.configRemota`, v7.0)
- **`configRemota.carregar(db, app)`:** lê `config_apps/_todos` e `config_apps/{app}` (leitura pública, regras v6.8), valida, mescla (o do app vence), guarda no aparelho e devolve o objeto com `_origem`: `"rede"`, `"cache"` (offline ou erro) ou `"padrao"` (sem rede e sem cache). Nada para republicar quando o documento muda: os aparelhos pegam na próxima abertura com internet.
- **Campos aceitos (o resto é descartado):** `trialDias` (inteiro de 1 a 365), `pedirRegiao` (boolean), `comercialFenix` (`ativo`, `titulo`, `texto`, `youtube` com 11 caracteres, `link` só `https`, `rotuloLink`), `portao` (`ativo`, `segundos` de 5 a 120) e `patrocinios` (lista com os mesmos campos do comercial mais `ufs`, `cidades` e `ativo`). Cidades são guardadas sem acento e com hífens (`sao-cristovao`). Link que não é `https` (inclusive `javascript:` e `data:`) é descartado.
- **`configRemota.validar(c)`, `mesclar(todos, doApp)` e `lerCache(app)`:** as peças separadas. **`opcoesTeste(cfg)`** devolve `{ diasTeste }` para `licenca.acessoLocal` (ou `{}`).
- **Mesclar:** `comercialFenix` e `portao` se juntam campo a campo; `patrocinios` do app substitui o de `_todos`.

### 2.33 Região para audiência (`FenixCore.audiencia`, v7.0, regra 89)
- **`audiencia.montarSeletor({ container, app, valor, textoConsentimento, aoSalvar, aoRecusar })`:** UF (lista fixa de 27) e cidade (campo de texto com sugestões do IBGE; offline, digitação livre), com consentimento. Salvar fica desligado até marcar o consentimento. "Agora não" chama `aoRecusar` e o app não pergunta de novo (`audiencia.jaRespondeu(app)`).
- **No aparelho:** `salvarLocal(app, { uf, cidade })`, `lerLocal(app)`, `limparLocal(app)` (Ajustes) e `recusar(app)`.
- **Na nuvem (só com Conta Fênix):** `registrar(db, uid, app, { uf, cidade, versao })` grava `audiencia_acessos/{uid}__{app}` (campos `app`, `uf`, `cidade`, `uid`, `versao`, `ts`); `revogar(db, uid, app)` apaga (revoga o consentimento).
- **`audiencia.contar(db, app?)`:** só administrador (as regras negam aos demais). Devolve `{ brasil, total, ufs: [{ uf, total }], cidades: [{ uf, cidade, total }] }`, do maior para o menor. Lê todos os documentos do filtro: custa uma leitura por pessoa.

### 2.34 Comerciais e patrocínio (`FenixCore.comerciais`, v7.0, regra 90)
- **`comerciais.escolherPatrocinador(config, regiao)`:** cidade, depois UF, depois nacional (sem `ufs` e sem `cidades`), depois `comercialFenix`; só os `ativo`; entre vários do mesmo nível alterna por dia. Devolve `{ origem, item }` ou `null`.
- **`comerciais.montarComercial({ app, config, regiao, modo, aoLiberar, aoFechar })`:** `modo: "teste"` mostra o comercial da Fênix, no máximo uma vez por dia (o ✕ ou Continuar fecha e chama `aoLiberar`); `modo: "portao"` (só com `config.portao.ativo`) mostra o patrocinador escolhido e um cronômetro de `portao.segundos` (padrão 30) que só conta com a página visível; ao terminar libera até o fim do dia (horário de Brasília) e chama `aoLiberar`; ✕ antes do fim chama `aoFechar` e não libera. A janela não fecha ao tocar fora nem com Esc.
- **Retorno:** `{ mostrado, motivo, origem, modo, fechar() }`. Sem mostrar, `motivo` é `"inativo"`, `"ja-mostrado"`, `"liberado-hoje"`, `"sem-comercial"` (o app decide se bloqueia) ou `"sem-tela"`. **`comerciais.liberadoHoje(app)`** diz se o portão já foi liberado hoje; `jaMostradoHoje(app, modo)` e `marcarMostrado(app, modo)` são as marcas do dia.
- **Segurança:** vídeo só por `youtube-nocookie`; texto por `textContent`; link só `https` em nova aba com `rel="noopener noreferrer"`; o conteúdo vem rotulado ("Comercial da Fênix" ou "Publicidade"). O app nunca promete conferir se a pessoa assistiu fora do app.

### 2.35 Administração da nuvem de assinantes, da configuração e da audiência (v7.0)
- **`admin.assinantes.listar(db)`, `conceder(db, email, { apps, ate, nome, por })` e `revogar(db, email)`:** gerem `assinantes_nuvem/{e-mail minúsculo}` (`ativo`, `apps` com `["*"]` ou a lista, `ate` opcional, `nome`, `concedidoEm`, `concedidoPor`). Revogar mantém o documento com `ativo: false`.
- **`admin.configApps.ler(db, app)` e `salvar(db, app, config)`:** leem e gravam `config_apps/{app}` (ou `_todos`), passando pela validação de `configRemota`.
- **`admin.audiencia.contar(db, app?)`:** o mesmo de `audiencia.contar`.
- **Telas (v7.0):** o `admin/fenix-admin.html` tem as abas **Assinantes** (conceder, reativar e revogar a nuvem), **Config. dos apps** (formulário de `config_apps`: dias de uso do teste, pedir região, comercial da Fênix, portão diário e patrocínios em JSON; o que não passa na validação é descartado e a tela avisa) e **Audiência** (totais por UF e cidade). Assinantes: comercial e acima; Config e Audiência: só administrador. Cada cliente mostra os dias usados de 15 e o prazo máximo, e os botões somam dias de uso. `admin.clientes.listar` junta o contador `empresas_uso`.

## PARTE 3. O LIVRO DAS REGRAS, REGRA POR REGRA

### Seção 1. Arquitetura
1. **Core centralizado.** Todo app carrega o core do endereço oficial e nunca guarda cópia dentro de si; assim, uma correção no core vale para todos. O banco vem pré-configurado e desligado (`FENIX_BANCO_ATIVO = false`) e só é ligado quando você der o sinal. O app nasce pronto: ativar é só trocar a chave para `true`.
2. **Carregador oficial.** Código fixo no `<head>` que baixa o core, guarda uma cópia no aparelho e usa essa cópia sem internet. A primeira abertura precisa de internet.
3. **Comportamento offline.** O app nunca trava sem internet: trabalha com dados locais e tenta reconectar a cada 5 minutos e quando a internet voltar.
4. **Indicador de conexão.** Ícone discreto no cabeçalho: online, offline ou sincronizando.
5. **Stack.** HTML, CSS e JS (arquivo único ou vários), PWA quando fizer sentido, Firebase, localStorage, jsPDF embutido, offline-first.
6. **Hospedagem.** GitHub Pages.

### Seção 2. Versionamento e entrega
7. **Sequência de versões.** 1.0, 1.1, ... 1.9, 2.0, sem pular e com uma casa decimal. Livro, guia, core, regras do Firestore, templates e documentos legais andam juntos com o mesmo número. O salto da v3.0 foi a única exceção.
8. **Toda alteração sobe a versão**, inclusive no arquivo baixável.
9. **Dizer a versão** no texto da resposta de toda entrega; ela aparece também no app, nos arquivos, no Manual, no Changelog e, em PWA, no nome do cache do service worker (v6.9).
10. **Nome do arquivo** `fenix-nome-do-app-vX.X.html`, sempre em minúsculas e sem acentos (v6.9), sempre com a cópia neutra.
11. **Duas cópias** de tudo que tem versão: com versão no nome (controle interno) e neutra (referência).
12. **Changelog e Manual obrigatórios**, dentro do app, só para ver. O Changelog tem as datas de criação e modificação de cada versão e PDF para baixar; o Manual é passo a passo, com print e exemplo de cada campo e botão, em MD (no app) e PDF (download). Prints refeitos a cada alteração que mude o uso.
13. **Tela Sobre** com versão, acessos, primeiro acesso, última atualização, datas de criação e modificação e os dados da Fênix.

### Seção 3. Identidade visual
14. **Paleta:** degradê `#040798` para `#0076CE`; marca `#041273`; botões `#0076CE`; destaque, alerta e hover `#ffcb00`; texto de input `#000000`; texto de menu e rodapé `#ffffff`.
15. **Degradê** em menu e rodapé.
16. **Fundo** `#F3F4F9`, cartões brancos com sombra suave, texto `#020733`.
17. **Identidade gráfica:** a águia. Ícones em `Icon/`, logos em `Logo/`, embutidos em base64 no app. Escolha o contraste que melhor combina: Azul (oficial) em fundo claro, Branca (segunda opção) em fundo de cor, e as auxiliares Black, Silver e Gray quando convier. Azul nunca sobre o degradê. App sem ícone próprio, ou com o ícone da letra F, usa a águia como ícone provisório, inclusive no splash.
18. **Layout** com menu lateral ou superior mais cartões; seções colapsáveis sempre fechadas. **[v6.9] Acordeão exclusivo:** com mais de um acordeão no mesmo grupo, abrir um fecha o outro (`FenixCore.acordeao.iniciar`, seção 2.31); `data-acordeao-livre` libera vários abertos.
19. **Mobile:** barra de abas fixa embaixo, com o ícone central em destaque.
20. **Áreas de toque** de pelo menos 44 × 44 px.
21. **Mensagens em português claro**, sem jargão, dizendo o que houve e o que fazer; estados de carregando, vazio e erro iguais em todos os apps, alertas em amarelo.
22. **Rodapé padrão:** degradê, texto branco, `{ANO} <Cristiano Fênix/> | © Fênix Soluções Tecnológicas`, com ano automático, links do WhatsApp e do Instagram e a versão do app visível.

### Seção 4. Acesso e login
23. **Layout de login único:** use o `templates/fenix-template-login.html`, sem criar outro.
24. **Endereço do template de login** e como versioná-lo.
25. **O que muda em cada app:** só o nome do app e a ligação da autenticação ao core.
26. **Autenticação** por e-mail ou Google, sem PIN.
27. **Termos de Uso e Política de Privacidade** em `Termos/`, com endereço fixo; a versão acompanha o livro e a data só muda quando o texto muda.
28. **Onboarding** no primeiro acesso: primeiro nome, e-mail e CNPJ opcional (nunca CPF). O CNPJ traz razão social e endereço para conferir. Aparece uma única vez.
29. **Template de onboarding** único, com `FENIX_PERFIL_INICIAL`, `salvarPerfil()` e o evento `fenix:onboarding-concluido`.
30. **Nome do usuário** no lado direito, junto ao avatar.
31. **Avatar** com a inicial do primeiro nome (sem foto); menu com nome, Ajuda e Sair.
32. **Splash de abertura em todos os apps:** tela azul com o ícone do app, nome do sistema, "Fênix Soluções Tecnológicas" e barra animada; some quando a tela certa estiver pronta, com teto de 1,2 s.

### Seção 5. Cadastros e dados
33. **Cadastro PF** completo; o CEP preenche o endereço (`buscarPorCEPSemBanco` com o banco desligado, `buscarPorCEP` com ele ativo).
34. **Cadastro PJ** completo, com responsável ou contato.
35. **Fluxo do CNPJ** em qualquer tela que capture CNPJ: use `consultarCNPJ` e liste Razão Social, Endereço, Número, Bairro, CEP, Cidade e UF; tudo continua editável.
36. **Alternância PF/PJ** mantendo os campos comuns.
37. **Aviso de uso do CPF/CNPJ** sempre abaixo dos campos.
38. **Máscaras automáticas** enquanto digita (CPF e CNPJ no mesmo campo, CEP, telefone, moeda, percentual, data, hora, placa, IP, MAC, número, inscrição estadual, RG, UF), ligadas por `data-mask` e `FenixCore.mascaras.auto()`; validação dos dígitos de CPF e CNPJ à parte. Nunca máscara própria.
39. **Moeda** no padrão `R$ 0.000,00`, na exibição e na digitação (`data-mask="moeda"`; o campo põe a vírgula e os pontos sozinho).
40. **Datas** em dd/mm/aaaa e horas em 24 h; guardar em formato ISO (`data-mask="data"` e `"hora"`).
41. **Pessoas só pelo core:** nenhum app cria coleção própria de clientes; guarda a referência e, no máximo, um cache leve.
42. **Padronização de escrita** ao salvar: nomes em MAIÚSCULAS, demais textos com iniciais maiúsculas, e-mail em minúsculas, UF em maiúsculas.
43. **Ficha de produto ou equipamento:** base sempre Marca, Modelo e Série; campos extras por categoria.
44. **Backup:** alerta após mais de 7 dias, arquivo JSON datado, botão Importar no app (que segue a regra 47); com sincronia ativa, a importação usa `sync.importarLista`. **[v6.9]** O backup leva a marca do teste (`_fenixTeste`) e a importação chama `backup.aplicarTeste`, para que restaurar não reinicie o teste.
45. **PDF** com cabeçalho padrão: logo Azul e dados da empresa do perfil.

### Seção 6. Segurança e qualidade
46. **Regras do Firestore:** nenhuma coleção aberta; cada usuário só lê e grava os próprios dados; as regras seguem junto com a entrega, partindo do arquivo-base `firestore.rules` da biblioteca (veja o quadro "firestore.rules, bloco por bloco" depois da Seção 9), com um checklist de publicação: core e templates no GitHub, testes da pasta `testes/regras/`, backup das regras atuais, Playground, publicar, testar num app real e, se falhar, recolocar o backup.
47. **Ações destrutivas (redação da v6.2):** toda exclusão de um item pede confirmação com o nome do item ("Tem certeza que quer excluir X?"), nunca com um clique só; as ações que apagam muitos dados de uma vez (apagar todos os dados, importar backup que substitui os atuais, excluir a conta) exigem digitar APAGAR. Nunca o `confirm()` do navegador.
48. **Validar o JS** com `node --check` (retorno 0) e chaves balanceadas.
49. **Testar** em tela de 360 px e sem internet.
50. **Funções dos botões** no HTML declaradas com `var` ou `function`, nunca `const` nem seta.
51. **Evitar regressão:** conferir o escape do Python em template literals e blocos órfãos depois de refatorar.

### Seção 7. Processo
52. **Livro vivo e Ficha de aplicação:** em app novo, ou existente trazido para alteração, preencher a Ficha com o Cristiano antes de começar, perguntando sempre se o app terá login com Google (grupo H) se vai funcionar em tempo real em mais de um aparelho (grupo I) e se terá tema escuro opcional (grupo J).
53. **Selo do Livro:** o app declara `fenix-livro` (versão aplicada) e `fenix-ficha` (grupos marcados) no `<head>` e mostra "Padrão: Livro das Regras Fênix vX.Y" na Sobre. Selo igual à versão do livro significa que já está aplicado; selo antigo, aplicar só o que o Histórico indica; sem selo, aplicar tudo.

### Seção 8. Dashboard
54. **Dashboard clicável:** todo indicador com dados abre os registros que o formam, com o mesmo número; zerado mostra "Nenhum registro"; vale também para gráficos e valores em R$. Use `dashboard.montar`.

### Seção 9. Trazer um app antigo ao padrão
55. **Roteiro do app antigo:** quando um app existente vem para alteração: (a) ler o selo (sem selo, aplicar tudo; selo antigo, só o que o Histórico indica); (b) preencher a Ficha; (c) fazer o inventário do que o app cumpre e do que falta, regra por regra, e mostrar antes de mexer; (d) proteger os dados: chaves e formatos do localStorage e das coleções não mudam sem migração e backup; (e) aplicar em cinco etapas, cada uma testada: 1) core, banco desligado e selo, 2) identidade, 3) acesso, 4) cadastros e máscaras, 5) qualidade (Changelog e Manual, Sobre, backup, PDF e dashboard); (f) não mexer em telas que não foram pedidas e avisar quando uma regra conflitar com algo do app; (g) entregar pelo Como entregar, com a sequência de versões do próprio app e a Ficha no Changelog; (h) anotar o app em Apps já no padrão.

### Seção 10. Login com Google e sincronia entre aparelhos
56. **Login com Google (grupo H):** botão "Entrar com Google" do template ligado a `criarModuloAuth(app).entrarComGoogle()`, nunca código de login próprio; `resultadoRedirecionamento()` ao abrir; `redefinirSenha(email)` na tela de esqueci a senha; domínio do app autorizado no Firebase Authentication.
57. **Sincronização entre aparelhos (grupo I):** exige banco ativo e login; usa só o core (`criarModuloDadosPessoais`, `criarSincronia`); comportamento obrigatório: tempo real, offline com fila, conflito pela alteração mais recente, exclusão que vale em todos, primeiro uso sem duplicar, indicador de conexão com `aoMudarEstado`, backup passando pelo `sync.importarLista`; testar com dois aparelhos.

### Seção 11. Licença definitiva, animações, toque e preferências
58. **Licença definitiva (grupo H):** o botão Entrar com Google só aparece com a licença definitiva (campo `licenca = "definitiva"` na empresa, gravado só pelo console, mais o espelho `licencas/{SHA-256 do e-mail}` para a tela de login); `liberaGoogle` decide o botão e `confirmarAposGoogle` confirma depois do login; a licença pode ter validade (`licencaAte`) e, quando o Google é negado, o texto é sempre `MENSAGEM_GOOGLE`. **Exceção do cliente final (v6.2):** em app com cliente final (hoje, o Fênix | Go), o passageiro entra com Google sem licença definitiva (`{ clienteFinal: true }`); o dono ou motorista continua sob esta regra.
59. **Animações e toque (todos os apps):** farol passando ao fundo do login e holofotes duplos de baixo para cima no splash (templates prontos, só CSS, respeitam reduzir movimento); toque Asas (Lá, Ré, Lá) sintetizado pelo core, que toca no login que deu certo e, no splash, só se o navegador já permitir; chave Som no login.
60. **Preferências e tema escuro:** controles Som de abertura e Reduzir animações na tela Sobre ou no menu do avatar (`FenixCore.preferencias.montarTela`); tema escuro opcional no grupo J, só com a paleta Fênix, por variáveis CSS e `data-tema`; o claro segue como padrão.
61. **Selo de versões:** todo app mostra `v3.2 | c 4.6` (app e core) ao lado da versão e na Sobre, com `FenixCore.versoes.montarSelo`; a Sobre mostra também Core e Livro; com internet o core lê o `versao.json` e avisa com ponto amarelo quando existe core mais novo (vermelho se o core for menor que o `coreMinimo` do app). Vale para todo app, sem grupo na Ficha.
62. **Teste de 15 dias de uso e somente leitura (todos os apps):** 15 dias de uso grátis (só contam os dias em que o cliente abre o app, pelo horário de Brasília; teto de 45 dias corridos desde o primeiro acesso, `testeInicio`, gravado pelo servidor; contador `empresas_uso`, v6.9); depois, só licença por tempo ou definitiva dá direito a criar, editar e apagar; sem ela o app só lê e exporta o backup. O app chama `licenca.carregar`, mostra `licenca.montarAviso` e trata o erro `FENIX_SOMENTE_LEITURA`; as regras do Firestore recusam a gravação de qualquer jeito. Empresas antigas ficam liberadas até o carimbo (regra 63). Cada app só passa a mostrar o aviso na próxima alteração dele (seção 2.19).
63. **Administração Fênix:** página `admin/fenix-admin.html` com login Google; níveis administrador, comercial e suporte; administradores raiz fenicris@gmail.com (Supremo), fenicris.dev@gmail.com, trampodofenix@gmail.com e baudofenix@gmail.com (e-mail verificado, v6.6) e hierarquia de equipe (`criadoPor`, só o Supremo remove administradores); demais colaboradores em `equipe_fenix` no banco do core; depois de publicar as regras da v4.9, carimbar as empresas antigas uma vez (seção 2.20).

### Seção 12. Segurança, dados, qualidade e continuidade (v5.0; regra 71 na v5.2; regras 72 e 73 na v5.3)
64. **Texto de usuário na tela:** texto de usuário, de importação ou do banco é texto, nunca código; use `textContent` ou `FenixCore.seguranca` (seção 2.21); nada de concatenar em `innerHTML`, `onclick` ou `href`.
65. **Versão do esquema dos dados:** todo app registra a versão do formato dos seus dados e migra com `FenixCore.esquema.migrar`, com cópia de segurança antes e registro no Changelog; sem renomear nem trocar formato sem migração. **[v6.9]** A entrega que muda o esquema avisa que todos os aparelhos devem ser atualizados juntos; em dados compartilhados, o app com esquema mais antigo só lê e mostra "Atualize o app" (o app faz a checagem; o core ainda não).
66. **Cota do Firestore (grupo A):** listas com `limit` e paginação; um `onSnapshot` por coleção, só onde o tempo real é necessário, cancelado ao sair da tela; cache do aparelho; gravação em lote. As regras do Firestore também leem documentos para conferir licença e vínculo, então não grave em rajada.
67. **Excluir minha conta e meus dados (grupo B):** Exportar meus dados e Excluir minha conta na Sobre ou no avatar, nesta ordem: backup, apagar os dados pessoais do usuário e só então `excluirConta(senha)`, com a confirmação APAGAR. Conta só com Google pede a exclusão por e-mail. Dados da empresa não se apagam por aqui.
68. **Teste de fumaça:** antes de entregar, `testes/app/fumaca-modelo.mjs` ajustado ao app (abre sem erro, 360 px, toques de 44 px, rótulos, alt, roteiro criar-editar-apagar, texto injetado, sem internet). Falha impede a entrega; aviso é combinado comigo; se não rodar, diga o motivo. Regressão, teste de lógica e o que não foi testado: regra 86.
69. **Acessibilidade básica:** rótulo em todo campo, `alt` em toda imagem, `aria-label` em botão só com ícone, contraste de 4,5 para 1, fonte em `rem`, foco visível e erros em texto, não só em cor.
70. **Plano de volta:** a versão anterior fica guardada com a versão no nome; se a nova falhar depois de publicada, recoloque a anterior primeiro e investigue depois; na entrega, diga a versão de volta; mudança de esquema ou de regra do Firestore exige o backup antes.
71. **Saída protegida:** nenhuma tela com edição em andamento fecha sem perguntar Continuar editando ou Sair sem salvar (Voltar, Cancelar, janela, Voltar do celular, fechar ou recarregar a aba; puxar para atualizar desligado); consulta sem alteração fecha direto; assistentes e configurações perguntam sempre; use `FenixCore.saida` (seção 2.22), nunca `confirm()`.
72. **Conferência de entrega de app:** toda entrega de app termina com a linha "Conferência de entrega" (versão no nome, cópia `index.html`, zip com `LEIAME.txt` quando há mais de um arquivo, selo, Changelog e Manual, teste de fumaça, versão de volta, botão Compartilhar e escolha de onde guardar os dados, estrutura de pastas do repositório (regra 78), acordeões exclusivos (regra 18, v6.9) e o que não foi testado mais as pendências declarados (regra 86, v6.9), Termos e Política conforme o perfil do app (v7.0) e arquivos por destino (regra 91, v7.0), cada item com sim ou não); sem a linha a entrega é incompleta.
73. **Quando não dá para abrir os links:** se o ambiente de quem constrói o app (colaborador ou IA) bloqueia o GitHub Pages, ele diz que não abriu, tenta o endereço alternativo `raw.githubusercontent.com/fenicris-dev/Fenix-Core/main/` (só para ler) e, se nem esse abrir, pede os arquivos anexados (zip da biblioteca, livro, guia, core, ícones) e usa só o que foi anexado; o app publicado funciona mesmo assim, porque quem carrega o core é o navegador do cliente.

### Seção 13. Compartilhar e indicar (v5.4)
74. **Compartilhar o app:** todo app novo ou alterado traz o botão Compartilhar (WhatsApp, e-mail, copiar link e opções do aparelho), montado pelo core com `compartilhar.iniciar` (seção 2.23); o app não lê contatos nem monta mensagem própria.
75. **Compartilhe e ganhe:** campanha que o Cristiano liga e desliga na página administrativa (chave `config/indicacoes`); ligada, o core mostra na abertura "Compartilhe e ganhe acesso de 1 ano a um dos nossos aplicativos" com a lista de apps (manual, no core). O prêmio nunca é em dinheiro (seção 2.24).
76. **Prêmio só com a efetivação do indicado:** o prêmio só é liberado depois que o indicado contratar a licença, de forma manual, pelo administrador; um prêmio por indicado, auto-indicação inválida, 1 ano no app escolhido.

### Seção 14. Onde ficam os dados (v5.5)
77. **Onde guardar os dados:** no primeiro acesso o app pergunta se o usuário guarda os dados só neste aparelho (padrão, com o aviso de que formatar, limpar o histórico ou os dados do navegador apaga tudo) ou na nuvem da Fênix, e a escolha pode ser mudada depois em Ajuda ou Configurações; o app consulta `armazenamento.nuvem(app)` antes de sincronizar (seção 2.25). Os Termos e a Política oficiais informam essa escolha.

### Seção 15. Onde ficam os arquivos (v5.7)
78. **Estrutura de pastas do repositório:** na raiz fica só o que precisa estar lá; o resto vai para pastas pela finalidade. Biblioteca: raiz com `index.html`, `fenix-core.js`, `versao.json`, `firestore.rules` e `LEIAME.txt`; pastas `admin/`, `templates/`, `testes/app/`, `testes/regras/`, `MD/`, `DOC/`, `Termos/`, `Icon/`, `Logo/` e `versoes/`. App: raiz com `index.html`, `LEIAME.txt` e, se for PWA, `manifest.json` e service worker (`sw.js` em app novo); pastas `MD/`, `DOC/`, `Icon/` e `versoes/`. Nomes de pasta exatos (o GitHub Pages diferencia maiúsculas); `Icon`, `Logo`, `MD`, `DOC` e `Termos` não mudam de nome. Mover arquivo que app publicado usa só numa versão nova do livro, com Painel atualizado e redirecionamento. O zip de entrega já vem montado assim. App existente segue na próxima alteração (item 9 da Conferência).

79. **Aplicativos de estudo e treino (v5.9):** vale só em app de estudo, treino ou preparação para provas. (a) No primeiro acesso e depois uma vez a cada 7 dias, por membro, o app mostra "O app é uma ferramenta de apoio ao estudo e não garante aprovação em provas ou concursos."; o aviso não se desativa, espera o fim de um treino ou simulado em andamento e o mesmo texto fica na Sobre e nos Termos. (b) Acerto em verde `#1a9e4b` e erro em vermelho `#d32f2f` são cores funcionais permitidas só para o retorno da resposta (exceção à paleta da regra 14). (c) Termos e Política trazem o anexo "Aplicativos de estudo"; o app de estudo pode ter membros menores de 18 anos, cadastrados pelo gestor maior de idade com a autorização do responsável legal. (d) Depois da resposta, o app explica por que a correta está correta; o texto gerado por IA deve ser conferido. Sem função nova no core.
80. **Salas online (v6.0):** vale só em app com salas. (a) Só `FenixCore.salas`, sem conexão própria. (b) Participante entra sem cadastro (login anônimo + apelido), por código, link ou QR Code; nunca se pede nome completo, e-mail ou telefone, e a entrada traz a confirmação de que só o apelido e as respostas ficam na sala e a autorização do responsável para menores. (c) Só o anfitrião (com licença que permite gravar) muda a sala; a resposta certa fica em `gabarito/` e só é lida depois de liberada, o que o bloco das salas do `firestore.rules` garante. (d) A sala tem prazo (24 h padrão, máximo 72) e é apagada com digitação de APAGAR; o relatório fica só no aparelho do anfitrião. (e) Até 50 perguntas por sala. (f) O resto do app segue a escolha da regra 77; a nuvem da sala é à parte. (g) Termos e Política trazem o item de salas. (h) Teste com um anfitrião e dois participantes e publique as regras pelo checklist da regra 46, com "Anônimo" ligado em Authentication.

### Seção 18. Agendamento com página pública e cliente final (v6.2)
- **Regra 81:** vale só em app que ofereça a agenda de um profissional a clientes finais (hoje, o Fênix | Go). (a) Só `FenixCore.reservas`. (b) A página pública abre sem login (perfil, disponibilidade, orçamento); contrato e reserva exigem login (e-mail ou Google, regra 58, exceção do cliente final). (c) Os dados públicos (`go_publico`) não têm dado pessoal: só os blocos ocupados. (d) Reserva atômica: todos os horários da série ou nenhum, em blocos de 15 minutos e com buffer do motorista; horário tomado: "Este horário acabou de ser reservado por outra pessoa. Escolha outro." (e) Valores do motorista (km, taxa base, buffer) gravados na reserva e conferidos pelas regras do Firestore. (f) Contrato sem CPF: identifica o passageiro pela conta e registra data e hora do aceite e a versão do texto. (g) Área de atendimento (raio ou municípios); a busca de endereço ao digitar (Nominatim) é exceção aprovada, com espera de 1 s, mínimo de 4 caracteres e cache. (h) Fuso fixo UTC-3. (i) Termos e Política trazem o anexo "Aplicativos de agendamento" (desde a v6.4). (j) Teste com dois aparelhos e duas contas disputando o mesmo horário e publique o `firestore.rules` pela regra 46.

### Seção 19. Dados dos clientes: core ou meios do cliente (v6.3)
- **Regra 82:** antes de começar um app que guarda dados ou documentos de clientes, pergunta-se ao Cristiano se os dados ficam no core da Fênix ou pelos meios do cliente. No segundo caso o app cifra tudo no aparelho e guarda onde o usuário escolher (aparelho, pasta, Google Drive; depois Firebase próprio e WebDAV). A Fênix não recebe nada, o core é opcional (o app abre sem ele) e só o administrador usa o Firebase da Fênix, com os arquivos sempre cifrados e regras do Storage em arquivo próprio (`storage.rules`).
- **Regra 83:** ao começar um app, ou ao alterar um existente, o Cristiano responde às perguntas da Ficha (letras A a S, catálogo em `FenixCore.funcoes`). O marcador no `<head>` guarda o que ficou marcado (`fenix-ficha`) e o que foi perguntado e não marcado (`fenix-ficha-off`). Ao alterar, leia o marcador, mostre as três listas e aplique só a diferença. Seção 2.28.
- **Regra 84:** CNPJ, ISBN, código de barras, veículo, CEP e dados territoriais se consultam sozinhos, pelo core, em ordem de fontes (primária e secundárias que só completam). CPF só valida. Seção 2.29.
- **Regra 85:** endereço padrão: CEP, código IBGE, logradouro (tipo abreviado), endereço (nome da via), nº, complemento, referência, bairro, cidade, UF e observação, com o CEP como base de pesquisa. Seção 2.30.
- **Regra 86 (v6.9):** (a) toda alteração repete a regressão completa (os testes das versões anteriores, inclusive o de fumaça) e, se o app calcula, o teste de lógica com casos conhecidos; teste falhando impede a entrega. (b) A entrega diz o que NÃO foi testado (instalação real no Android, Firebase com vários aparelhos, serviços externos na rede real, `firestore.rules` no emulador), sem fingir que foi verificado; se nada ficou sem testar, diz isso. (c) As pendências (o que foi combinado e não foi feito) vão em lista na entrega e são retomadas até esvaziar. (d) Mudança de esquema: regra 65.
- **Regra 87 (v6.9):** imposto, alíquota, faixa, salário mínimo, taxa, limite, prazo legal, tarifa, cotação e endereço ou formato de API de terceiros não são fixados como fato no código: ficam em tabela de configuração, com data de referência e fonte, ajustáveis pelo cliente quando fizer sentido; a tela mostra "Confira com o seu contador ou na fonte oficial"; a entrega lista os valores usados, a data e a fonte; serviço de terceiros fora do ar não trava o app (regras 3 e 84).
- **Regra 88 (v7.0):** nuvem exclusiva de assinantes: o app só grava em `dados_pessoais/{uid}/{app}` com licença definitiva ou administrador (`appSoAssinante` e `assinantes_nuvem` no servidor); só vale e-mail verificado (login Google); quem deixou de assinar ainda lê e exporta; a administração usa `admin.assinantes`; nuvem desativada com o motivo na regra 77; ordem segura ao publicar: criar `assinantes_nuvem`, testar, publicar.
- **Regra 89 (v7.0):** região (UF e cidade) opcional e com consentimento (`audiencia.montarSeletor`), no aparelho e, só com Conta Fênix, em `audiencia_acessos`; apagável em Ajustes; só a administração lê; só números somados vão a patrocinador; é declarada, não verificada.
- **Regra 90 (v7.0):** comerciais e patrocínio só por `FenixCore.comerciais` e `config_apps`; cidade, UF, nacional e Fênix; YouTube incorporado (`youtube-nocookie`), link `https` em nova aba, texto por `textContent`; janela com ✕ que não fecha ao tocar fora; portão diário opcional (desligado por padrão, cronômetro só com a página visível); nunca promete conferir o que foi assistido fora do app.
- **Regra 91 (v7.0):** entrega por destino: mudança fora do app (Core, Livro, Firebase e regras, Termos e Política, outro repositório) vai em arquivo separado, `Core-para-<App>-vX.X.md`, `Livro-para-<App>-vX.X.md`, `Firebase-para-<App>-vX.X.md`, ao lado do app e do zip, com o que enviar, a ordem, o texto pronto e como testar; o zip tem as pastas `App-GitHub/`, `Core-para-<App>/`, `Livro-para-<App>/` e `Firebase-para-<App>/`.
- **Exceção à regra 77:** o app tem a sua tela "Onde guardar" em vez da pergunta "aparelho ou nuvem da Fênix".
- **Hoje:** só o Fênix | Cofre Digital. Os demais apps seguem a regra 77.

### firestore.rules, bloco por bloco
O arquivo está na raiz da biblioteca e **parte das regras publicadas no seu console** (as versões registradas no cabeçalho). O que já funcionava foi mantido; o que mudou na v4.0 está marcado com `[v4.0]`. Tudo que não está liberado é negado.

**[v6.9] Ordem desta versão:** o contrário: publique primeiro as regras com a coleção `empresas_uso` (roteiro de pendências da v6.9, no pacote) e depois o core; sem as regras, o core 6.9 continua funcionando, contando por dias corridos. **Ordem para publicar nas demais versões:** 1) o `fenix-core.js` mais novo no GitHub (ele grava o `conviteToken` e, desde a v4.4, o nome da empresa no convite); 2) só depois estas regras no console. Teste antes no "Playground de regras" (roteiro abaixo).

**Checklist de publicação (regra 46):** 1) core e templates no GitHub; 2) no seu computador, rode os testes da pasta `testes/regras/` (`npm install` uma vez e `npm test`) e, se algum falhar, não publique; 3) no console, copie as regras atuais para um arquivo de backup; 4) cole as novas no Playground e rode o roteiro abaixo; 5) publique; 5a) na v4.9, abra o `admin/fenix-admin.html` e use Carimbar início do teste (uma vez); 6) abra um app real, entre e grave um registro; 7) se algo falhar, recoloque o backup e avise.

**Antes do passo de publicar (desde a v6.5):** cole no chat as regras que estão HOJE no console e peça a comparação. O console pode ter blocos que a biblioteca não tem (foi o que aconteceu com o Controle de Compras e a administração raiz); publicar o arquivo da biblioteca sozinho os apagaria e quebraria esses apps.

- **Funções de apoio:** `autenticado`, `pertenceAEmpresa` (vínculo aprovado em `usuarios_empresa`), `souDonoDaEmpresa`, e, novas, `temVinculoAprovado`, `membroComPapel` e `conviteValido` (convite da empresa, não usado e não cancelado).
- **Base compartilhada:** `produtos_servicos` e `cidades` como antes. **[v4.0]** `pessoas_fisicas` e `pessoas_juridicas` (CPF e CNPJ, dados pessoais) só para quem tem vínculo aprovado com uma empresa; antes, qualquer conta Google logada em qualquer app lia a base inteira.
- **`empresas/{id}`:** **[v4.4]** só lê o dono (`donoUid`) e quem tem vínculo aprovado com a empresa; antes, qualquer logado lia. Ninguém altera nem apaga. **[v4.3]** criar exige deixar o campo `licenca` de fora ou usar `teste`: o app nunca cria uma empresa como definitiva; só o console grava `definitiva`.
- **[v4.3] `licencas/{ID}`:** espelho da licença para a tela de login (ID = SHA-256 do e-mail). Leitura só pontual (`get`, sem listar) e sem gravação pelo app; só o console cria.
- **`usuarios_empresa/{uid}`:** leitura e remoção como antes. **[v4.0]** criar o vínculo exige já ter o registro de membro da empresa com o mesmo papel; antes, qualquer logado criava o próprio vínculo como dono de qualquer empresa e passava a ver os dados dela. Atualizar sem trocar empresa nem papel continua livre.
- **`convites/{token}`:** ler um convite pelo token, listar e criar como antes. **[v4.0]** a alteração fica restrita: o titular só cancela; o convidado só marca como usado, uma vez, com o próprio uid. Antes, qualquer logado alterava qualquer campo de um convite não usado.
- **[v4.0] `empresas/{id}/membros/{uid}`:** o dono cria o próprio registro (a empresa tem de ter `donoUid` igual ao uid); o técnico cria o seu com o `conviteToken` de um convite válido da empresa. Só o titular altera; o titular ou o próprio apaga.
- **Dados da empresa** (pessoas, `appData`, materiais, famílias, produtos e serviços e as coleções de cada app): só membros aprovados leem e gravam. **[v4.0]** a gravação não vale para a coleção `membros`. **[v4.8]** nem para a coleção `cidades` da empresa.
- **`dados_pessoais/{uid}`:** como estava (Gestor de Tempo e apps pessoais: cada um só vê o que está sob o próprio uid).
- **[v4.9] Equipe e administradores:** funções `emailVerificado`, `adminRaiz` (os quatro e-mails raiz desde a v6.6, só verificados), `supremo` (v6.6), `temEquipeAtiva`, `nivelDaEquipe`, `equipeAdmin`, `equipeComercial` e `equipeSuporte`. Nova coleção `equipe_fenix/{e-mail}`: o próprio membro lê o seu documento (e o suporte lê qualquer um); só o administrador lista, cria, altera e apaga (nível válido e e-mail igual ao ID).
- **[v4.9] Teste e licença:** funções `licencaEmDia`, `testeEmDia` (360 horas a partir de `testeInicio`; sem esse campo, a empresa fica liberada até o carimbo), `empresaPodeGravar` e `pessoalPodeGravar`. Valem para `pessoas_fisicas`, `pessoas_juridicas`, as coleções da empresa e `dados_pessoais` (o documento `relogio` grava sempre). Vencidos o teste e a licença, só leitura.
- **[v4.9] `empresas/{id}`:** a criação exige `testeInicio` igual à hora do servidor; o administrador altera qualquer campo e o comercial só os de licença e de início do teste (`licenca`, `licencaAte`, `licencaObs`, `licencaPor`, `licencaEm`, `testeInicio`); o suporte lê. Ninguém apaga. **`licencas/{ID}`:** `get` público; listar para o suporte; criar, alterar e apagar para o comercial.
- **[v5.4] Compartilhe e ganhe:** nova coleção `config/{doc}`: qualquer um lê um documento (`get`; listar é negado) e só o administrador grava, e só o documento `indicacoes` com `ativa` verdadeiro ou falso. Em `empresas/{id}`, a criação aceita o campo `indicadoPor` (10 caracteres hexadecimais) e recusa `premios`, `indicacaoPremiada`, `indicacaoPremioApp`, `indicacaoPremioEm` e `indicacaoPremioPor`; só o administrador grava esses campos (o comercial continua só com os de licença). Novas funções `premioEmDia(empresa, app)` e `pessoalPodeGravarEm(app)`: em `dados_pessoais/{uid}/{colecao}`, a gravação vale também quando a empresa tem prêmio vigente para o app (o nome do app é o trecho da coleção antes do primeiro `_`).
- **Custo:** cada gravação agora faz leituras extras nas regras (empresa e vínculo); isso conta na cota do Firestore, mas é pequeno.

**Roteiro de teste no Playground de regras** (todos com usuário logado de teste):
1. Dono cria empresa (grava a empresa, o registro de membro dono e o vínculo): permitido.
2. Usuário comum cria vínculo como dono de uma empresa que não é dele: negado.
3. Técnico aceita convite válido (grava membro com `conviteToken`, depois o vínculo, depois marca o convite como usado): permitido.
4. Técnico grava o registro de membro sem `conviteToken`, ou com convite cancelado ou já usado: negado.
5. Técnico lê os dados da empresa: permitido; grava na coleção `membros`: negado.
6. Usuário sem vínculo lê `pessoas_fisicas`: negado; com vínculo aprovado: permitido.
7. Gestor de Tempo grava em `dados_pessoais/{o próprio uid}`: permitido; no de outro usuário: negado.
8. Criar uma empresa com `licenca: "definitiva"`: negado; sem o campo, ou com `"teste"`: permitido.
9. Ler `licencas/{ID}` (get) sem estar logado: permitido; listar a coleção ou gravar nela: negado.
10. **[v4.4]** Usuário logado, sem vínculo e que não é o dono, lê `empresas/{id}`: negado; o dono, ou um membro aprovado: permitido.
11. **[v4.4]** Técnico aceita convite: o convite tem `empresaNome`, e depois de aceitar ele lê a empresa: permitido.
12. **[v4.9]** Criar empresa sem `testeInicio`, ou com data no passado: negado; com a hora do servidor: permitido.
13. **[v4.9]** Empresa com `testeInicio` de 3 dias atrás: o técnico grava; de 20 dias atrás, sem licença: negado (mas lê); com licença por tempo válida ou definitiva: permitido.
14. **[v4.9]** E-mail raiz verificado altera a licença da empresa: permitido; o mesmo e-mail sem verificação, ou `fenicris@gmail.com.evil`: negado.
15. **[v4.9]** Comercial altera só campos de licença; suporte lê e não grava; colaborador inativo perde o acesso; só administrador cria colaborador.
16. **[v5.4]** Ler `config/indicacoes` sem estar logado: permitido; gravar como administrador com `ativa: true`: permitido; como comercial ou cliente: negado.
17. **[v5.4]** Criar empresa com `indicadoPor: "abcdef0123"`: permitido; com texto fora do formato, ou já com `premios`: negado.
18. **[v5.4]** Empresa com teste de 20 dias e `premios.fenix-gestor-do-tempo` vigente: o técnico grava em `dados_pessoais/{uid}/fenix-gestor-do-tempo/...`: permitido; em outro app, ou com o prêmio vencido: negado.

**Pontos de atenção**
- Um app com o core antigo guardado no cache do aparelho não grava o `conviteToken`, então não consegue aceitar convite até abrir com internet e baixar o core novo.
- Pelas regras que estavam publicadas, o `criarEmpresa` do core gravava o registro de membro antes de existir o vínculo e era negado; agora passa. Se o Fênix Ativos tem fluxo próprio para criar empresa, ele segue funcionando.
- **[v4.4]** Convites criados antes da v4.4 não têm `empresaNome`: a tela do convite mostra só o código até o convite ser aceito. O app que mostrava o nome da empresa antes de aceitar deve ler `convite.empresaNome`, não `empresas/{id}`.
- **[v4.8] `empresas/{id}/cidades`:** a regra `write: false` agora vale de verdade: o curinga das coleções da empresa passou a deixar essa coleção de fora da gravação (antes ele a liberava para qualquer membro aprovado). O core grava cidades na raiz (`cidades/…`), então nenhum app é afetado; a leitura por membros e a gravação de `bairros` abaixo dela continuam como estavam.

- **[v6.5] Blocos que vieram do console (mescla):** `ambientes_compartilhados` (Controle de Compras: ambiente compartilhado com papéis gestor, cuidador e leitor, convites de uso único válidos por 7 dias; o estoque e a lista em `dados`), `catalogo_produtos` (catálogo de produtos por código de barras: logado lê e cria código novo com formato validado e só os campos permitidos; alterar, apagar e gravar foto é só de administrador) e `catalogo_denuncias` (logado cria; só administrador lê e trata). **Administração raiz [v5.9]:** funções `fxVerificado`, `fxEmail`, `fxRaiz` (3 e-mails, só com e-mail verificado) e `fxAdmin` (raiz ou administrador ativo guardado no banco); `dados_pessoais/_fenix_equipe/admins/{e-mail}` (só raiz cria, e sempre vinculado a um raiz) e `dados_pessoais/_fenix_admin/arquivo/{chave}` (cópia dos itens de quem usa a nuvem em app privado; o usuário cria e atualiza só a dele, nunca lê). Os nomes `_fenix_*` ficam fora do curinga de `dados_pessoais`.
- **[v6.5] Reforços [v5.9] mesclados:** CPF/CNPJ só com dígitos no ID (11 e 14) e só administrador apaga; `produtos_servicos` só administrador apaga; `cidades` e `bairros` criados por logado, alterados e apagados só por administrador; a empresa só pode ser criada pelo próprio dono. A gravação de pessoas continua exigindo licença ou teste em dia [v4.9]. `souAdmin` é a da biblioteca (documento `admins/{uid}` OU equipe Fênix). A regra final `match /{document=**}` nega todo o resto.
- **[v6.5] `verificacoes_laudos/{codigo}`:** verificação por QR Code do app Laudos Técnicos. Cada laudo emitido grava uma cópia MASCARADA (sem fotos) sob um código aleatório de 20 a 40 caracteres; `get` é público (quem tem o código lê), listar é negado, só o dono cria (campos limitados, hash de 64 caracteres, `html` até 600.000 caracteres, status vigente, substituído, arquivado ou revogado, e licença ou teste em dia), depois só muda `status`, `substituidoPor` e `atualizadoEm`, e ninguém apaga. Ponto de atenção: quem tem o código lê a cópia; informe isso na Política do app e não grave dado desnecessário na cópia.

### Regras das salas (bloco dentro do `firestore.rules`, v6.0; no arquivo desde a v6.1)
O bloco `match /salas/{codigo}` fica no fim do `firestore.rules`, dentro de `match /databases/{database}/documents` (na v6.0 era um arquivo à parte, `firestore.rules-salas`, para colar à mão; a v6.1 o trouxe para o arquivo oficial, e o arquivo à parte deixou de existir: se você o subiu para a raiz do repositório, apague-o). Cobre `salas/{codigo}` e as subcoleções: leitura só de quem está logado (anônimo também) e sem listar salas; o anfitrião muda e apaga; `perguntas` sem a resposta; `gabarito` só depois de `liberadas > n`; `jogadores` com o próprio apelido editável pelo dono e os pontos só pelo anfitrião; `respostas` com `ts == request.time`, dentro da janela da pergunta (jogo) ou do tempo do simulado (`inicioPerg + tempoTotalMin`). **Ponto de atenção:** pelas regras, qualquer pessoa logada, inclusive anônima, pode CRIAR uma sala (até 50 perguntas); a exigência de licença do anfitrião (regra 80c) é feita hoje pelo app, não pelo Firestore. Isso é decisão pendente do Cristiano (limitar a criação a quem tem licença). **O bloco foi escrito sem emulador de regras:** em `testes/regras/` há casos das salas (`teste-regras.mjs`, seção v6.0); rode `npm test` e teste também no Playground (anfitrião, participante, outro usuário) antes de publicar.

### Seções finais do livro
- **Ficha de aplicação:** sempre valem as regras 1 a 3, 5 a 22, 32, 39, 40, 47 a 53, 55, 59, 60, 61, 62, 64, 65, 68 a 75, 77, 78 e 83 (a 79 só em app de estudo, a 80 só em app com salas, a 81 só em app de agendamento com cliente final e a 82 só em app marcado como "meios do cliente"; a 32, splash, vale em todo app, até sem login; a 76 é administrativa). Grupos marcáveis: A banco ativo (4, 46, 66), B login (23 a 31 e 67), C PF/PJ (33 a 38, 41, 42), D produto (43), E backup (44), F PDF (45), G dashboard (54), H login com Google (56 e 58), I sincronização entre aparelhos (57), J tema escuro opcional (60). Os grupos H, I e J vêm desmarcados e são perguntados sempre.
- **Histórico do livro:** diz o que cada versão muda para os apps e se afeta ou não.
- **Endereços oficiais:** a lista única de endereços; só use os dela.
- **Como entregar:** declarar a versão; nome padrão; selo e Ficha no Changelog; manual MD e PDF; duas cópias; guia da biblioteca atualizado; rodar o Painel e tocar em "Testar tudo"; teste com dois aparelhos para o grupo I; checklist de publicação quando houver `firestore.rules`; zip com `LEIAME.txt` quando houver mais de um arquivo (a pasta `versoes/` nunca sobe para a raiz do repositório); avisar se um pedido contrariar o livro.
- **Apps já no padrão:** anotação numerada dos apps que já seguem o livro.

## PARTE 4. CHANGELOG DA BIBLIOTECA

Cada linha diz o que mudou e o que isso exige dos apps. As versões v1.x e v2.x do core vieram antes do livro atual; as versões v3.x são niveladas entre livro, core, templates e documentos legais.

### Versões v3.x (niveladas)
- **v7.0**: regras 88 (nuvem exclusiva de assinantes), 89 (região UF e cidade), 90 (comerciais e patrocínio) e 91 (entrega por destino); ajustes nas regras 46, 58, 62 (prazo configurável em app sem empresa, portão diário opcional), 72 (itens 12 e 13 da Conferência) e 77 (`motivoSemNuvem`); Core 7.0 (seções 2.32 a 2.35); Termos e Política com os anexos "Perfil de cada aplicativo" e "Aplicativos de cálculo pessoal" (sem revisão de advogado); `firestore.rules` v7.0 (as regras da v6.9 mais a leitura de empresas, a gravação dos campos de licença e do espelho `licencas` pela administração e os blocos `go_publico` e `go_reservas` do Fênix | Agenda de Viagens, regra 81); Painel da biblioteca e Painel administrativo na 7.0, com as abas novas.
- **v6.9**: regras 86 (regressão, o que não foi testado, pendências) e 87 (regra externa configurável), aviso de esquema (65), versão no cache do service worker (9), `sw.js` e entrega só da versão atual (78 e Como entregar), item 11 na Conferência de entrega (72); acordeão exclusivo (regra 18; `FenixCore.acordeao`, seção 2.31) e teste por dias de uso (regra 62: 15 dias de uso, teto de 45 corridos; contador `empresas_uso`; `licenca.lerUso` e `registrarUso`; `acessoLocal` por dias de uso; marca `_fenixTeste` no backup com `backup.aplicarTeste`; `prorrogarTeste` e `reiniciarTeste` em dias de uso); regra 10 reforçada (nome sempre em minúsculas); item 10 na Conferência de entrega (regra 72). Termos de Uso e Política de Privacidade com texto novo do teste (redigido sem revisão de advogado). Exige `firestore.rules` com `empresas_uso` e o Painel administrativo ajustado (roteiro de pendências no pacote). `firestore.rules` v6.9 (a partir do arquivo do console, v6.8): contador `empresas_uso`, `empresaPodeGravar` e teste imposto no servidor, que antes só o core travava. Resumo do livro e templates na 6.9; `teste-regras.mjs` com 40 casos novos da v6.9 (não executados). Apps: o teste vale sem alteração do app, assim que o core for publicado; o acordeão, na próxima alteração de cada app.
- **v6.8**: Ficha de funções (regra 83, letras A a S e marcador `fenix-ficha-off`), consultas por API (regra 84) e endereço padrão (regra 85): três módulos novos no core (`funcoes`, `consultas`, `endereco`, seções 2.28 a 2.30), só acréscimos; sem mudança no `firestore.rules`. Apps: sem correção imediata; ao alterar um app, passar pela Ficha ampliada e usar as funções novas nos campos de CNPJ, ISBN e endereço. Testes: `testes/app/teste-consultas.mjs` (60 casos, com APIs simuladas).
- **v6.7**: máscaras e validadores: 24 tipos novos de `data-mask`, `mascaras.validar`, `isbn10para13`, `isbn13para10`, `pixTipo`, CNPJ alfanumérico (`cnpjalfa`, `cpfcnpjalfa`); `valorLimpo` entende os tipos novos; só acréscimos no core; sem mudança no `firestore.rules`. Apps: NÃO exige ação; use nos campos novos (seção 2.13). Testes: `testes/app/teste-mascaras.mjs`.
- **v6.6**: administração: 4 e-mails raiz e hierarquia com Supremo (fenicris@gmail.com): `firestore.rules` v24 (`supremo()`, `equipe_fenix` com `criadoPor`, delete de `_fenix_equipe/admins` só pelo Supremo); core só acréscimos (`admin.SUPREMO`, `ehSupremo`, `equipe.podeGerir`, `salvar(db, membro, por)`); painel ajustado; testes novos das regras (não executados aqui). Apps: NÃO. Biblioteca: PUBLICAR o `firestore.rules`.
- **v6.5**: `firestore.rules` mesclado: biblioteca v6.4 + regras publicadas no console (Controle de Compras, administração raiz, reforços v5.9) + bloco `verificacoes_laudos` (Laudos Técnicos); descrição em "firestore.rules, bloco por bloco". Regra 46 e checklist: comparar com o console antes de publicar. Core, Termos e Política só sobem a versão. Testes novos em `testes/regras/` (não executados por mim). Apps: este `firestore.rules` PRECISA ser publicado; ao publicar, teste de 15 dias com somente leitura, equipe e prêmios passam a valer no banco (o console de hoje não os aplica): confira o selo de core dos apps antes. Ainda fora: `go_publico`/`go_reservas` (regra 81) e `storage.rules` (regra 82e).
- **v6.4**: consolidação das versões 6.2 e 6.3, feitas em outro app, com o pacote: este Guia ganha a seção 2.27 (`FenixCore.reservas`), a Seção 18 (regra 81), a redação nova das regras 47 e 58 e a entrada v6.2 abaixo, que faltavam. Termos de Uso e Política ganham o anexo "Aplicativos de agendamento" (regra 81i; texto sem advogado; "Atualizado em" 25/11/2026). Core: só a versão sobe e saem marcas de edição dos comentários. PENDENTE: o bloco `go_publico`/`go_reservas` do `firestore.rules` e o `storage.rules` (regra 82e) não foram enviados e não estão no pacote. Apps: NÃO para os já publicados.
- **v6.3**: nova regra 82 e seção 19 (dados dos clientes: core ou meios do cliente). O core só muda de versão (nenhuma função nova) e o `firestore.rules` não muda. Exige dos apps: nada, exceto os marcados como "meios do cliente".
- **v6.2**: regra 81 (agendamento com página pública e cliente final) e módulo `FenixCore.reservas` (seção 2.27); regra 47 reescrita (excluir um item pede "Tem certeza que quer excluir X?"; APAGAR só nas ações em massa); regra 58 ganha a exceção do cliente final (`clienteFinal: true` em `licenca.liberaGoogle` e `licenca.confirmarAposGoogle`). Só acréscimos no core. Exige o bloco `go_publico`/`go_reservas` no `firestore.rules` (não incluído no pacote da v6.4). Apps: NÃO para os já publicados; a regra 47 nova vale na próxima alteração de cada app.
- **v6.1**: consolidação do pacote do colaborador (v5.9 e v6.0) com a biblioteca, tudo no mesmo número: Painel, página administrativa, `firestore.rules`, `testes/`, Resumo, bloco de entrega e manual voltam ao nível do livro. O bloco das salas entra dentro do `firestore.rules` e o arquivo à parte `firestore.rules-salas` deixa de existir. Core: `salas.entrarAnonimo` espera `authStateReady` (correção, sem função nova). Livro: regra 80(f) reescrita (segue a regra 77); Resumo ganha as regras 79 e 80. Termos e Política só sobem a versão (texto e data 16/11/2026 iguais aos da v6.0). Testes das salas acrescentados a `testes/regras/` (não executados por mim: sem emulador). Apps: NÃO para os já publicados. Ponto em aberto: a criação de sala não é limitada por licença nas regras (ver "Regras das salas").
- **v6.0**: regra 80 (salas online) e módulo `FenixCore.salas` no core (seção 2.26): jogo ao vivo, estudo em grupo e simulado cronometrado da turma, com entrada sem cadastro por login anônimo e apelido; novo `firestore.rules-salas` (bloco para somar às regras, escrito sem emulador); Termos de Uso e Política de Privacidade ganham o item de salas (A.8 e B.7) e a data "Atualizado em" passa a 16/11/2026; templates e documentos só sobem a versão. Apps: NÃO para os já publicados; só quem abrir salas precisa do core 6.0 (o app testa `FenixCore.salas.disponivel()`). Exige ligar "Anônimo" em Authentication e publicar as regras das salas.
- **v5.9**: regra 79 (aplicativos de estudo e treino): aviso de apoio ao estudo no primeiro acesso e a cada 7 dias, cores funcionais de acerto e erro (exceção à paleta) e explicação da resposta correta; Termos de Uso e Política de Privacidade ganham o anexo "Aplicativos de estudo" e a data "Atualizado em" passa a 15/11/2026 porque o texto mudou (redigido sem advogado, por decisão do Cristiano; ponto de atenção: menores de idade, LGPD art. 14); core, templates e documentos só sobem a versão (nenhuma função nova no core); `versao.json` passa a `{"core":"5.9","livro":"5.9"}`. Apps: NÃO para os já publicados; a regra só vale em app de estudo. O módulo de IA do Banco de Questões fica dentro do app e só sobe para o core se outro app precisar.
- **v5.8**: correções no Livro, sem função nova: a Ficha de aplicação passa a listar a regra 32 (splash de abertura) entre as que valem sempre, como o texto da regra já dizia (o grupo B vira regras 23 a 31 e 67), e a regra 62 passa a dizer que o aviso automático nos apps antigos vale desde a v5.1 (antes dizia v5.6). Core, regras do Firestore (mesmo conteúdo da v16), Painel, página administrativa, templates, Termos e Política só sobem a versão. Apps: NÃO nos já publicados.
- **v5.7**: regra 78 (estrutura de pastas do repositório, para a biblioteca e para todos os apps): `fenix-admin.html` foi para `admin/`, os templates para `templates/` e os testes para `testes/app/` e `testes/regras/`; a raiz fica com `index.html`, `fenix-core.js`, `versao.json`, `firestore.rules` e `LEIAME.txt` (mais um redirecionamento transitório do `fenix-admin.html`). Regra 72 com o item 9 (estrutura de pastas); regra 73 com o endereço alternativo `raw.githubusercontent.com` para o assistente de IA ler os arquivos. A Política de Privacidade informa o código de indicação da campanha. O core só sobe a versão. Apps: NÃO nos já publicados; a partir da próxima alteração de cada um, estrutura de pastas do repositório.
- **v5.6**: Termos de Uso e Política de Privacidade passam a informar a escolha da regra 77 (onde guardar os dados e o risco de perda quando ficam só no aparelho); a data "Atualizado em" dos dois passa a 09/11/2026 porque o texto mudou; o restante só sobe a versão. Apps: NÃO.
- **v5.5**: regra 77 (onde guardar os dados: neste aparelho por padrão ou na nuvem, perguntado no primeiro acesso e mudável em Ajuda ou Configurações); core com `FenixCore.armazenamento` (seção 2.25); Conferência de entrega (regra 72) ganha o item escolha de onde guardar os dados; as regras do Firestore não mudam (só a versão). Apps: SIM, na próxima entrega de cada um (chamar `armazenamento.iniciar`).
- **v5.4**: regras 74 a 76 (compartilhar o app e campanha Compartilhe e ganhe); core com `FenixCore.compartilhar`, `FenixCore.indicacoes` e `admin.indicacoes` (seções 2.23 e 2.24) e `licenca.acesso` com o prêmio; aba Indicações na página administrativa; **as regras do Firestore mudam (v16)**; Conferência de entrega (regra 72) ganha o item botão Compartilhar; a pasta `testes-regras/` agora copia o `firestore.rules` antes de testar. Apps: SIM, na próxima entrega de cada um (chamar `compartilhar.iniciar`).
- **v5.3**: regra 72 (conferência de entrega de app), regra 73 (quando os links não abrem para quem constrói) e o arquivo `fenix-bloco-entrega-de-apps.md` para colar no começo do chat de cada app. As regras do Firestore e o core não mudam de conteúdo. Apps: SIM, na próxima entrega de cada um.
- **v5.2**: regra 71, saída protegida (seção 2.22); core com `FenixCore.saida`. As regras do Firestore não mudam. Apps: SIM, na próxima alteração de cada um.
- **v5.1**: aviso automático do teste de 15 dias e do somente leitura nos apps com login pelo `criarModuloAuth`, inclusive nos antigos e sem alteração (regra 62, seção 2.19); só o core muda de conteúdo. As regras do Firestore não mudam. Apps: SIM, sem alteração deles; avise os clientes antes de publicar.
- **v5.0**: seção 12 do livro com as regras 64 a 70 (texto seguro, esquema dos dados, cota do Firestore, excluir conta, teste de fumaça, acessibilidade e plano de volta); core com `seguranca` e `esquema` (seção 2.21); pasta `testes-app/` com o modelo do teste de fumaça; esclarecimentos sobre as regras 53 e 61, 58 e 62 e 7 a 11, sem renumerar. As regras do Firestore não mudam de conteúdo (só o cabeçalho): não precisam ser republicadas. Apps: SIM, na próxima alteração de cada um.
- **v4.9**: teste de 15 dias, licença e somente leitura em todos os apps (regra 62, seção 2.19); administração por `fenix-admin.html` e `FenixCore.admin` (regra 63, seção 2.20); regras do Firestore com equipe, teste e licença; Termos e Política com o texto do teste e do somente leitura (data 30/10/2026); testes das regras ampliados. Apps: SIM, na próxima alteração de cada um (`licenca.carregar`, `montarAviso`, `FENIX_SOMENTE_LEITURA`).
- **v4.8**: regras do Firestore fecham a gravação em `empresas/{id}/cidades` (o curinga da empresa a liberava); novo teste em `testes-regras/`; checklist de publicação do guia alinhado ao da regra 46. O core só muda de versão. Afeta apps: não.
- **v4.7**: Resumo do livro (uma folha); pasta `testes-regras/` com testes automáticos das regras do Firestore; Painel com Teste de aparelho; varredura de versões em Como entregar; checklist da regra 46 com o passo dos testes. O core só muda de versão. Afeta apps: não.
- **v4.6**: selo de versões `v | c` em todo app e aviso de core novo (regra 61); novo arquivo `versao.json`; a Sobre ganha Core e Livro; Painel testa o `versao.json` e teve a conferência de versão corrigida; a regra 61 vale sempre, sem grupo na Ficha. Afeta apps: sim, leve.
- **v4.5**: o core oficial ganha as funções da linhagem v2.x (`initFirebaseComCache`, `criarModuloSincronia`, `criarModuloAcesso`, `recuperarSenha`, `reautenticar`, `excluirConta`), para o Gestor do Tempo e o Controle de Compras tirarem as cópias embutidas; regras 55 e 57 esclarecidas; regras do Firestore com os blocos `perfis` e `admins`. Apps: SIM, os três apps em andamento seguem o roteiro da regra 55.
- **v4.4**: leitura de `empresas/{id}` só para o dono e membros (convite leva `empresaNome`); licença com validade (`licencaAte`, `situacao`) e `MENSAGEM_GOOGLE`; `sync.importarLista`; `FenixCore.preferencias` (som, animações, tema claro/escuro/automático); regra 60 e grupo J; checklist de publicação das regras, teste com dois aparelhos e aviso da pasta `versoes/` em Como entregar; Termos (cláusula 3, licença de uso) e Política (dados de licença e preferências) atualizados em 23/10/2026. Apps: SIM, na próxima alteração.
- **v4.3**: login com Google só com a licença definitiva (regra 58); farol passando ao fundo do login e holofotes duplos no splash, que ganha `fenix-template-splash.html` (regra 59); toque Asas; core com `FenixCore.licenca` e `FenixCore.som`; regras do Firestore com o campo `licenca` protegido e a coleção `licencas`. Apps: SIM, na próxima alteração.
- **v4.2**: Ficha com os grupos H (login com Google) e I (sincronização entre aparelhos), perguntados sempre; regras 56 e 57 (seção 10); core com `entrarComGoogle`, `resultadoRedirecionamento`, `redefinirSenha`, `criarModuloDadosPessoais`, `criarSincronia` e `escutar` nos dados por empresa. Apps: SIM, na próxima alteração.
- **v4.1**: placa sempre com hífen depois das três letras (`ABC-1D23`, `ABC-1234`) e RG no formato `00.000.000-0`. Apps: SIM, só quem usa essas máscaras.
- **v4.0**: moeda no padrão definido (1 dígito `R$ 1`, 2 `R$ 1,0`, 3 `R$ 1,00`, 4 `R$ 10,00`; com zero na frente vêm os decimais); máscaras novas `ie`, `rg` e `uf`; logos com nome com sublinhado (`Fenix_Logo_Silver.png`, `Fenix_Logo_Gray.png`); `firestore.rules` parte das regras publicadas e fecha três brechas (vínculo com qualquer empresa, alteração livre de convites e base de CPF/CNPJ aberta a qualquer logado); core grava `conviteToken` e recusa convite cancelado. Apps: SIM, na próxima alteração.
- **v3.9**: máscaras automáticas em todo campo com formato fixo (regras 38 a 40): novo `FenixCore.mascaras`, ligado por `data-mask` e `mascaras.auto()`; CPF e CNPJ no mesmo campo, moeda pelos centavos, telefone, CEP, data, hora, placa, IP, MAC, percentual e número. O Painel testa as máscaras e tem um grupo para digitar. Apps: SIM, na próxima alteração cada app troca as máscaras próprias pelas do core.
- **v3.8**: nova regra 55 (roteiro para trazer um app antigo ao padrão, seção 9). Novo arquivo-base `firestore.rules` (proposta de regras do Firestore para as coleções do core), com duas cópias, nos Endereços oficiais e no Painel; a regra 46 aponta para ele. Apps: nada.
- **v3.7**: o Guia da biblioteca entra no conjunto (mesma versão, duas cópias, endereços oficiais, Como entregar e Painel). O Painel ganha testes ao vivo de CNPJ e CEP, que rodam `consultarCNPJ`, `buscarPorCEPSemBanco` e `buscarPorCEPBrasilAPI` com a internet real, sem gravar no banco. Apps: nada.
- **v3.6**: entrega com mais de um arquivo leva também um `.zip` com `LEIAME.txt`. Este guia nasce nesta versão. Apps: só na entrega.
- **v3.5**: nova função `localidades.buscarPorCEPSemBanco` (ViaCEP sem gravar no banco). A data dos Termos e da Política só muda quando o texto muda. Entrega termina com o Painel e "Testar tudo". Apps: troque para `buscarPorCEPSemBanco` se consultam CEP com o banco desligado.
- **v3.4**: `index.html` vira o Painel da biblioteca. O template de login fica só em `fenix-template-login.html`. Apps: nada.
- **v3.3**: endereços conferidos: repositório `Fenix-Core` (com hífen), pastas `Icon/`, `Logo/`, `Termos/`, `MD/` e `DOC/`; logos oficial e auxiliares; criado o `Fenix_Icone_128.png`. A v3.2 (Fenix_Core com sublinhado) foi cancelada. Apps: apontar para os endereços novos na próxima alteração.
- **v3.2**: cancelada (endereço com sublinhado que não existe).
- **v3.1**: ícone provisório para app sem ícone ou com o "F"; splash em todos os apps. Apps: aplicar na próxima alteração.
- **v3.0**: nivelamento: livro, core, templates e documentos legais passam a ter o mesmo número; duas cópias de tudo que tem versão. Apps: passam a sair também com a cópia neutra.

### Livro das Regras, antes do nivelamento
- **v2.9**: consulta de CNPJ com endereço completo; ícone provisório; app nasce pronto para o banco. Apps: sim.
- **v2.8**: regras 12, 13 e 54 passam a indicar as funções prontas do core. Apps: não.
- **v2.7**: Manual em MD e PDF com prints; Changelog com datas na tela Sobre; dashboard clicável (regra 54). Apps: sim.
- **v2.6**: banco pré-configurado e desligado em todo app (chave `FENIX_BANCO_ATIVO`). Apps: sim.
- **v2.5**: Ficha de aplicação das regras e Selo do Livro. Apps: sim.
- **v2.4**: seção Endereços oficiais. Apps: não.
- **v2.3**: templates sem versão no nome. Apps: não.
- **v2.2**: removidas as regras do aviso de nova versão e do template de layout com menu. Apps: não.
- **v2.1**: anotação dos apps já no padrão. Apps: não.

### Fênix Core, funções acrescentadas (nada foi removido)
- **v7.0**: `FenixCore.configRemota` (`carregar`, `validar`, `mesclar`, `lerCache`, `opcoesTeste`), `FenixCore.audiencia` (`registrar`, `revogar`, `contar`, `lerLocal`, `salvarLocal`, `limparLocal`, `recusar`, `jaRespondeu`, `montarSeletor`), `FenixCore.comerciais` (`escolherPatrocinador`, `montarComercial`, `liberadoHoje`, `jaMostradoHoje`, `marcarMostrado`), `admin.assinantes`, `admin.configApps`, `admin.audiencia`; `licenca.acesso` e `acessoLocal` com `opcoes`; `armazenamento` com `motivoSemNuvem`; `definirLicenca` concede e revoga `assinantes_nuvem`.
- **v6.9**: `FenixCore.acordeao` (`iniciar`; seção 2.31); `licenca.lerUso`, `licenca.registrarUso`, `licenca.DIAS_TETO_TESTE`, `licenca._usoLocal` (interno); `backup.marcaTeste`, `backup.aplicarTeste`; `licenca.acesso` devolve `diasUsados`, `prazoMaximo` e `encerradoPor`; mudam `licenca.carregar`, `acessoLocal`, `mensagem`, `backup.baixarJSON`, `admin.clientes.prorrogarTeste` e `reiniciarTeste`.
- **v6.2**: `FenixCore.reservas` (`blocoDe`, `inicioDoBloco`, `inicioDoDia`, `diaDaSemana`, `blocos`, `serie`, `iniciosLivres`, `ocupados`, `ouvirOcupados`, `livre`, `perfil`, `salvarPerfil`, `reservar`, `bloquear`, `cancelar`, `doPassageiro`, `doMotorista`, `ouvirDoMotorista`) e `clienteFinal` em `licenca.liberaGoogle` e `licenca.confirmarAposGoogle`; só acréscimos.
- **v6.0**: `FenixCore.salas` (`disponivel`, `entrarAnonimo`, `uid`, `agora`, `criar`, `obter`, `ouvir`, `ouvirJogadores`, `ouvirRespostas`, `lerPerguntas`, `lerGabarito`, `entrar`, `atualizarSala`, `iniciarPergunta`, `liberar`, `iniciarSimulado`, `encerrar`, `gravarPlacar`, `responder`, `apagar`; seção 2.26).
- **v5.5**: `FenixCore.armazenamento` (`iniciar`, `perguntar`, `montarConfig`, `modo`, `nuvem`, `escolheu`, `definir`, `AVISO_LOCAL`, `AVISO_NUVEM`, `AVISO_PARA_LOCAL`, `AVISO_PARA_NUVEM`; seção 2.25).
- **v5.4**: `FenixCore.compartilhar` (`iniciar`, `montarBotao`, `abrir`, `links`), `FenixCore.indicacoes` (`ativa`, `definirAtiva`, `avisoAbertura`, `codigo`, `capturar`, `codigoCapturado`, `APPS_PREMIO`, `PREMIO_DIAS`, `TEXTO`), `FenixCore.admin.indicacoes` (`listar`, `liberarPremio`) e o 3º parâmetro de `licenca.acesso` (seções 2.23, 2.24 e 2.19); `criarEmpresa` grava `indicadoPor`.
- **v5.3**: nenhuma função nova; só a versão sobe.
- **v5.2**: `FenixCore.saida` (`confirmar`, `guardar`, `proteger`, `formulario`) (seção 2.22).
- **v5.1**: `licenca.automatico(ligado)`; o `criarModuloAuth(...).aoMudarEstado` passa a ler o acesso e mostrar a faixa de aviso sozinho (seção 2.19).
- **v5.0**: `FenixCore.seguranca` (`escaparHTML`, `html`, `bruto`, `urlSegura`) e `FenixCore.esquema` (`versao`, `migrar`) (seção 2.21).
- **v4.9**: `licenca.acesso`, `carregar`, `acessoAtual`, `definirAcesso`, `podeGravar`, `exigirGravacao`, `mensagem`, `montarAviso`, `acessoLocal`, `ativarLocal`; `FenixCore.admin` (`ehRaiz`, `meuNivel`, `pode`, `equipe`, `clientes`); `criarEmpresa` grava `testeInicio`; as gravações do core recusam em somente leitura (seções 2.19 e 2.20).
- **v4.8**: nenhuma função nova; só a versão (`versoes.core` passa a `"4.8"`).
- **v4.7**: nenhuma função nova; só a versão (`versoes.core` passa a `"4.7"`).
- **v4.6**: `FenixCore.versoes` (`core`, `selo`, `montarSelo`, `verificar`, `comparar`); `sobre.montarTela` aceita `livro` e `coreMinimo` e mostra Core e Livro.
- **v4.5**: `initFirebaseComCache`, `criarModuloSincronia`, `criarModuloAcesso`; `criarModuloAuth`: `recuperarSenha`, `reautenticar`, `excluirConta` (seção 2.17).
- **v4.4**: `licenca.situacao`, `licenca.dataLimite`, `licenca.MENSAGEM_GOOGLE` (e `ehDefinitiva` passa a respeitar `licencaAte`); `FenixCore.preferencias` (`montarTela`, `aplicar`, `animacoesReduzidas`, `animacoesReduzidasEscolhidas`, `definirAnimacoesReduzidas`, `tema`, `definirTema`); `criarSincronia().importarLista`; `criarConvite` com o 5º parâmetro `nomeEmpresa` (seções 2.7, 2.14, 2.15 e 2.16).
- **v4.3**: `FenixCore.licenca` (`ehDefinitiva`, `daEmpresa`, `hashEmail`, `porEmail`, `lembrar`, `lembrada`, `liberaGoogle`, `confirmarAposGoogle`) e `FenixCore.som` (`tocarAbertura`, `ligado`, `definir`, `sintetizar`), seção 2.15.
- **v4.2**: `criarModuloAuth`: `entrarComGoogle`, `resultadoRedirecionamento`, `redefinirSenha`; `criarModuloDadosPessoais`; `criarSincronia`; `criarModuloAppData.escutar` (seção 2.14).
- **v6.7**: `mascaras.validar`, `isbn10para13`, `isbn13para10`, `pixTipo` e 24 tipos novos em `mascaras.tipos` (seção 2.13).
- **v4.1**: ajuste de `mascaras.placa` (hífen sempre) e `mascaras.rg` (formato `00.000.000-0`); `valorLimpo("rg")` devolve números e X.
- **v4.0**: `mascaras.ie`, `rg`, `uf`; regra nova da moeda; `moedaParaNumero` lê a vírgula decimal; `aceitarConvite` grava `conviteToken` e recusa convite cancelado.
- **v3.9**: `FenixCore.mascaras` (máscaras automáticas e funções de apoio, seção 2.13).
- **v3.5**: `localidades.buscarPorCEPSemBanco`.
- **v2.5**: `pessoas.consultarCNPJ` e `localidades.buscarPorCEPBrasilAPI`.
- **v2.4**: `sobre.montarTela`, `changelogHTML`, `ordenarChangelog`, `datasDoApp`, `baixarChangelogPDF`; módulo `manual` (`paraHTML`, `montarTela`, `baixarPDF`); `dashboard.montar`.
- **v2.3**: `EMPRESA.razaoSocial` e e-mail corrigido para `trampodofenix@gmail.com`; texto de uso atualizado para o carregador oficial.
- **v2.2**: módulo `sobre` (`registrarAcesso`, `obter`, `formatarData`).
- **v2.1**: `EMPRESA`; módulo `backup`; padronização de escrita ao salvar (`formatarTitulo`, `formatarNomeMaiusculo`).
- **v2.0**: `pessoas.buscarPorNome` corrigido com o campo `nomeBusca`; documentação corrigida.
- **v1.9**: correção grave: o vínculo usuário e empresa passou a usar a coleção `usuarios_empresa`, a mesma das regras do banco.
- **v1.8**: `criarModuloCatalogoEmpresa` e `excluir` no catálogo por empresa.
- **v1.7**: reconstrução dos módulos multiempresa, alinhada ao uso real do Fênix Ativos.
- **v1.3 a v1.6**: módulos de login, empresas, convites, equipe, dados do app, catálogos e pessoas por empresa.
- **v1.2**: `pessoas.buscarNaReceita` (consulta de CNPJ).
- **v1.1**: `localidades.buscarPorCEP` (ViaCEP).
- **v1.0**: módulo base: pessoas, produtos e serviços, localidades.

### Se um endereço oficial não abrir (v5.3)
Quase sempre o endereço está certo e o problema está em quem tenta abrir: o ambiente do assistente ou do colaborador bloqueia o GitHub Pages; o arquivo foi publicado há pouco (de 1 a 10 minutos) ou o navegador guardou a versão antiga; o caminho tem maiúscula ou hífen diferente (o repositório é `Fenix-Core`); o `.md` é baixado em vez de aberto; ou o repositório ficou privado. O Painel da biblioteca testa pelo navegador comum: se ele mostra OK, o endereço está no ar.

## PARTE 5. RECEITA RÁPIDA: APP NOVO EM 10 PASSOS

1. Preencha a Ficha de aplicação com o Cristiano (regras 52 e 83, letras A a S) e grave o marcador `fenix-ficha` e `fenix-ficha-off` no `<head>`, perguntando sempre se terá login com Google e se vai funcionar em mais de um aparelho, e escolha o nome do arquivo `fenix-nome-do-app` (regra 10).
2. Ponha o carregador oficial do core no `<head>` (regra 2) e chame `FenixCore.init("fenix-nome-do-app")`.
3. Crie a chave `FENIX_BANCO_ATIVO = false` e escreva as leituras e gravações do banco atrás dela (regra 1).
4. Monte o login e o onboarding a partir dos templates (regras 23 e 29), o splash (32), o avatar (30 e 31) e o rodapé padrão (22).
5. Use a paleta, o ícone e os logos oficiais; se não houver ícone próprio, use a águia (regras 14 a 17).
6. Cadastros: campos com `data-mask` e `FenixCore.mascaras.auto()` (CPF/CNPJ, CEP, telefone, moeda), validação de CPF e CNPJ, `consultarCNPJ`, CEP com `buscarPorCEPSemBanco` (regras 33 a 38).
7. Moeda e datas no padrão brasileiro (39 e 40); ações destrutivas com palavra de confirmação (47).
8. Backup com `verificarLembrete` e `baixarJSON` (44), importação chamando `backup.aplicarTeste`, acordeões com `acordeao.iniciar` (18); Sobre com `registrarAcesso` e `montarTela` (13); dashboard com `dashboard.montar` (54).
9. Escreva o Changelog e o Manual (com prints a 360 px), declare o selo e a ficha no `<head>` (12 e 53) e valide o JS e o app sem internet (48 e 49).
10. Entregue o app nas duas cópias, o manual em MD e PDF e o zip; depois rode o Painel e toque em "Testar tudo".

App que já existe? Em vez desta receita, siga o roteiro da regra 55 (selo, Ficha, inventário, proteção dos dados e cinco etapas).
