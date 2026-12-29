/**
 * ============================================================================
 * FÊNIX CORE v7.0
 *
 * CONVENÇÃO DE NOME (DUAS CÓPIAS A CADA ENTREGA):
 * O endereço oficial é SEMPRE fenix-core.js (sem número de versão no nome nem
 * na URL): é a cópia publicada e referenciada por todos os apps. A cada nova
 * versão é entregue também uma cópia idêntica com a versão no nome (ex:
 * fenix-core-v2.1.js), usada só para controle temporal/histórico — nenhum app
 * deve apontar para ela. O mesmo vale para o index.html (Painel da biblioteca):
 * index.html (publicado) + cópia com a versão no nome (histórico). A versão
 * também é registrada aqui, no comentário de topo (ver Histórico de Versões
 * abaixo). Assim, cada app aponta para o endereço UMA vez, pra sempre, e
 * nunca mais precisa mudar.
 *
 * URL ÚNICA E CENTRALIZADA (usar sempre com barra simples):
 *   https://fenicris-dev.github.io/Fenix-Core/fenix-core.js
 *
 * Módulo central de dados compartilhados entre todos os apps Fênix
 * ============================================================================
 *
 * O QUE É:
 * Este arquivo conecta seu app a um projeto Firebase SEPARADO ("fenix-core"),
 * dedicado exclusivamente a dados que são comuns entre todos os aplicativos:
 *   - Pessoas Físicas (CPF)
 *   - Pessoas Jurídicas (CNPJ)
 *   - Produtos / Serviços / Soluções
 *   - Cidades / UF / Bairros
 *   - Autenticação, Empresas, Convites, Equipe (multiempresa)
 *   - Coleções próprias por app, isoladas por empresa (catálogo genérico)
 *
 * COMO USAR EM QUALQUER APP:
 * Este arquivo é um MÓDULO ES (usa import/export). Não funciona colado como
 * <script> comum. Em qualquer app, use um bloco <script type="module">:
 *
 *   <script type="module">
 *     import { FenixCore } from "https://fenicris-dev.github.io/Fenix-Core/fenix-core.js";
 *     FenixCore.init("nome-do-seu-app");   // uma vez só, no carregamento do app
 *     // depois use: FenixCore.pessoas.buscar(cpfOuCnpj), etc.
 *   </script>
 *
 * RECOMENDADO (Livro das Regras, regra 2): em vez do import direto, use o
 * carregador oficial do Livro das Regras, que carrega este módulo a partir de
 * uma cópia guardada no cache do aparelho e permite abrir o app sem internet:
 *
 *   window.fenixCoreReady.then(function (FenixCore) {
 *     FenixCore.init("fenix-nome-do-app");   // uma vez só, no carregamento do app
 *   });
 *
 * Não é preciso preencher credenciais: o firebaseConfig do projeto
 * "fenix-core" já está definido neste arquivo (seção 1).
 *
 * REGRA DE BACKUP (todos os apps):
 * Se o usuário ficar mais de 7 dias sem fazer backup, o app abre um alerta
 * perguntando se ele quer fazer uma cópia de segurança dos dados agora.
 * Chame uma vez, depois do boot do app:
 *   FenixCore.backup.verificarLembrete("nome-do-seu-app", {
 *     aoFazerBackup: () => minhaFuncaoQueExportaOsDados()   // exporta/baixa o JSON
 *   });
 * Quando o usuário fizer backup manualmente (botão do app), chame
 * FenixCore.backup.registrar("nome-do-seu-app") para zerar a contagem. A
 * função FenixCore.backup.baixarJSON(nomeApp, dados) já baixa o arquivo e
 * registra o backup. Na primeira abertura de um app, a contagem dos 7 dias
 * começa a partir desse dia.
 *
 * TELA "SOBRE" (todos os apps):
 * Chame uma vez no boot, ANTES do alerta de backup, informando a versão do app:
 *   const info = FenixCore.sobre.registrarAcesso("nome-do-seu-app", "v1.0");
 * Isso conta 1 acesso por abertura do app (recarregar a página não conta de
 * novo) e devolve tudo pronto para exibir:
 *   info.acessos                -> número de acessos neste aparelho
 *   info.primeiroAcessoTexto    -> "02/10/2026 14:30"
 *   info.ultimaAtualizacaoTexto -> "v1.0 instalada em 02/10/2026"
 * "Última atualização" = data em que a versão atual foi instalada NESTE
 * aparelho (muda sempre que a versão informada muda). Os números são por
 * aparelho/navegador: trocar de aparelho ou limpar os dados zera o contador.
 * Apps que já estavam em uso começam a contar no dia em que adotarem este módulo.
 *
 * REGRA DE ESCRITA DOS TEXTOS (todos os apps):
 *  - Nome de Pessoa Física e de Pessoa Jurídica (razão social e nome
 *    fantasia): sempre em MAIÚSCULAS, por completo.
 *  - Demais campos de texto (endereço, bairro, cidade, produtos, etc.):
 *    primeira letra de cada palavra em maiúscula, exceto preposições, artigos
 *    e "e" (de, da, do, das, dos, em, na, no, para, por, com, e...).
 *  - Ficam de fora da regra: e-mail (minúsculas), UF (maiúsculas), CEP,
 *    telefone, números e textos livres longos (descrição, observações).
 *  O Core já aplica isso ao salvar. Nos campos próprios do app, use
 *  FenixCore.formatarTitulo(texto) e FenixCore.formatarNomeMaiusculo(texto).
 *
 * OBSERVAÇÃO SOBRE O PADRÃO "SEM CDN EXTERNO":
 * Este módulo importa o Firebase SDK de gstatic.com (servidor do Google).
 * É uma exceção fixa do Core ao padrão "sem CDN externo": os apps que usam o
 * Core precisam de internet para carregar essa parte (o service worker do PWA
 * pode guardar uma cópia para uso offline). O restante de cada app continua
 * sem dependências externas.
 *
 * IMPORTANTE:
 * Este módulo NÃO substitui o Firebase do seu app operacional (fenix-rat,
 * fenix-frotas, etc.). Ele roda EM PARALELO. Seu app continua com seu banco
 * próprio para dados específicos (boletins, veículos, aulas...) e usa o
 * fenix-core só para os dados de cadastro comuns.
 *
 * REGRA DE OURO:
 * Nenhum app deve mais ter sua própria coleção de "pessoas" ou "clientes"
 * completa. Ele guarda apenas a referência (CPF/CNPJ) + um cache leve opcional
 * (nome, cidade) pra exibição rápida em listas, sem duplicar o cadastro.
 *
 * HISTÓRICO DE VERSÕES:
 * v1.0 — Módulo base: Pessoas (PF/PJ), Produtos/Serviços, Localidades com
 *        aprendizado orgânico de bairro.
 * v1.1 — Adicionada localidades.buscarPorCEP() via ViaCEP: CEP passa a ser a
 *        fonte primária de logradouro/bairro/cidade/UF, com criação automática
 *        de cidade sob demanda. Bairro manual vira fallback, não regra.
 * v1.2 — Adicionada pessoas.buscarNaReceita() via BrasilAPI: CNPJ passa a ser
 *        consultado automaticamente na Receita Federal (razão social, nome
 *        fantasia, situação cadastral, endereço, CNAE).
 * v1.3–v1.6 — Módulos de Auth/Empresas/Convites/Equipe/AppData/Materiais/
 *        ProdutosServicos/FamiliasMateriais/Pessoas por empresa, construídos
 *        para suportar o Fênix Ativos (multiempresa).
 * v1.7 — Reconstrução completa dos módulos acima após bug fatal de import
 *        duplicado ter quebrado o arquivo publicado; API realinhada com o
 *        uso real do Fênix Ativos.
 * v1.8 — Adicionado excluir() ao helper interno de catálogo por empresa, e
 *        exposta a função pública criarModuloCatalogoEmpresa(db, empresaId,
 *        nomeColecao, campoChave), permitindo que qualquer app crie sua
 *        própria coleção isolada por empresa sem alterar o fenix-core a cada
 *        novo app (usado pela primeira vez pelo Fênix Controle de Obras
 *        Terceirizadas). Puramente aditivo — nenhuma função existente mudou.
 * v1.9 — BUG CRÍTICO CORRIGIDO: todo o módulo de Empresas (criarEmpresa,
 *        obterEmpresaDoUsuario, repararVinculo, aceitar convite, remover
 *        membro) gravava/lia o vínculo usuário→empresa na coleção
 *        "usuariosEmpresa" (camelCase), mas o firestore.rules e os dados
 *        reais em produção usam "usuarios_empresa" (com underline). Como não
 *        existe regra nenhuma pra "usuariosEmpresa", toda leitura/escrita
 *        nela sempre falhava com permission-denied, silenciosamente — é
 *        provável que isso nunca tenha funcionado de verdade em nenhum app
 *        (Ativos incluído). Corrigido pra usar "usuarios_empresa" em todo
 *        lugar, batendo com o que já existe no banco e nas regras.
 * v2.0 — (1) Documentação do topo e exemplo de uso corrigidos: o arquivo é
 *        módulo ES (<script type="module">), a URL é única e com barra
 *        simples, e o exemplo não aponta mais para fenix-core-v1.0.js.
 *        (2) pessoas.buscarPorNome() corrigido: a busca por prefixo agora usa
 *        o campo normalizado "nomeBusca" (maiúsculas, sem acentos), gravado
 *        automaticamente por salvarFisica/salvarJuridica. Antes, a busca
 *        comparava com o termo em maiúsculas, mas o nome era salvo como
 *        digitado, então nomes como "João da Silva" nunca eram encontrados.
 *        ATENÇÃO: cadastros criados antes da v2.0 não têm "nomeBusca" e só
 *        aparecem na busca por nome depois de serem salvos novamente (a
 *        busca por CPF/CNPJ não é afetada). Puramente aditivo — nenhuma
 *        outra função mudou.
 * v2.1 — (1) Dados da Fênix expostos em FenixCore.EMPRESA (nome, CNPJ
 *        60.292.878/0001-70 e e-mail trempodofenix@gmail.com).
 *        (2) Novo módulo FenixCore.backup: alerta de backup após mais de 7
 *        dias sem cópia de segurança (verificarLembrete, registrar,
 *        diasSemBackup, baixarJSON).
 *        (3) Padronização de escrita ao salvar: nome de PF/PJ (razão social
 *        e nome fantasia) em MAIÚSCULAS; demais campos de texto com a
 *        primeira letra de cada palavra em maiúscula, exceto preposições
 *        (novas funções formatarTitulo e formatarNomeMaiusculo); e-mail em
 *        minúsculas e UF em maiúsculas. Vale para pessoas, produtos e
 *        localidades. ATENÇÃO: registros já salvos só são padronizados
 *        quando salvos novamente.
 *        (4) Correção: salvar com merge parcial (sem "nome"/"razaoSocial")
 *        não apaga mais o campo "nomeBusca".
 * v2.2 — Novo módulo FenixCore.sobre para a tela "Sobre" de todos os apps:
 *        contador de acessos (1 por abertura do app), data e hora do primeiro
 *        acesso e data de instalação da versão atual no aparelho (última
 *        atualização), com histórico das últimas 20 versões instaladas. O
 *        primeiro acesso também passa a ser o início da contagem de 7 dias do
 *        alerta de backup. Puramente aditivo — nenhuma função existente mudou.
 * v2.3 — (1) FenixCore.EMPRESA ganha "razaoSocial" ("60292 CRISTIANO
 *        RODRIGUES", como consta na Receita Federal); "nome" continua sendo o
 *        nome fantasia "Fênix Soluções Tecnológicas".
 *        (2) Correção do e-mail em FenixCore.EMPRESA.email:
 *        trampodofenix@gmail.com (a v2.1 e a v2.2 traziam "trempodofenix",
 *        com erro de digitação).
 *        (3) Texto de uso atualizado: os apps carregam o core pelo carregador
 *        oficial do Livro das Regras (regra 2), que carrega este módulo a
 *        partir de uma cópia em cache e funciona offline; o import direto da
 *        URL continua funcionando.
 *        Nenhuma função mudou.
 * v2.4 — Três módulos NOVOS, para os apps montarem sem repetir código
 *        (Livro das Regras v2.7, regras 12, 13 e 54). Puramente aditivo:
 *        nenhuma função existente foi alterada ou removida.
 *        (1) FenixCore.sobre ganha: montarTela (tela Sobre completa, com o
 *        Changelog), changelogHTML, ordenarChangelog, datasDoApp (data de
 *        criação do app e da última modificação) e baixarChangelogPDF. Cada
 *        versão do Changelog traz "criadaEm" e "modificadaEm".
 *        (2) FenixCore.manual: paraHTML, montarTela e baixarPDF. O manual do
 *        usuário é escrito em Markdown (prints em base64), consultado dentro
 *        do app e baixado em PDF.
 *        (3) FenixCore.dashboard.montar: indicadores clicáveis que expandem
 *        os registros que os formam (ver exemplo na seção 17).
 *        Os PDFs usam o jsPDF que o app já embute (window.jspdf).
 * v2.5 — Consulta de CNPJ com endereço completo (Livro das Regras v2.9,
 *        regra 35). Puramente aditivo: nenhuma função existente foi alterada.
 *        (1) FenixCore.pessoas.consultarCNPJ(cnpj): devolve Razão Social,
 *        Endereço, Número, Bairro, CEP, Cidade e UF; se a API do CNPJ trouxer
 *        só o CEP, completa pela BrasilAPI (consulta de CEP), sem o usuário
 *        redigitar.
 *        (2) FenixCore.localidades.buscarPorCEPBrasilAPI(cep): consulta de CEP
 *        pela BrasilAPI. As duas funções não usam o Firestore.
 * v3.0 — Nivelamento de versões (Livro das Regras v3.0, regras 7 e 11).
        Livro, core, templates e documentos legais passam a andar juntos, com
        o mesmo número; por isso o core salta da 2.5 para a 3.0 (exceção única,
        registrada no Histórico do livro). Nenhuma função foi alterada: o
        código é idêntico ao da v2.5.
 * v3.1 — Nivelamento com o Livro das Regras v3.1 (ícone provisório e splash
        em todos os apps, regras 17 e 32). Nenhuma função foi alterada.
 * v3.2 — (cancelada: endereço com sublinhado, Fenix_Core, que não existe.)
 * v3.3 — Endereço oficial confirmado: https://fenicris-dev.github.io/Fenix-Core/
        fenix-core.js (hífen). Nenhuma função foi alterada.
 * v3.4 — Nivelamento com o Livro das Regras v3.4 (index.html vira o Painel da
        biblioteca). Nenhuma função foi alterada.
 * v3.5 — Puramente aditivo (Livro das Regras v3.5): novo
        FenixCore.localidades.buscarPorCEPSemBanco(cep), que consulta o ViaCEP
        e devolve o endereço SEM gravar nada no Firestore (para apps com o banco
        ainda desligado). buscarPorCEP continua igual, para quem usa o banco.
 * v3.6 — Nivelamento com o Livro das Regras v3.6 (entrega também em .zip).
        Nenhuma função foi alterada.
 * v3.7 — Nivelamento com o Livro das Regras v3.7 (Guia da biblioteca e testes ao
        vivo no Painel). Nenhuma função foi alterada.
 * v3.8 — Nivelamento com o Livro das Regras v3.8 (roteiro de app antigo, regra 55,
        e firestore.rules na biblioteca). Nenhuma função foi alterada.
 * v3.9 — NOVO FenixCore.mascaras: máscaras automáticas enquanto o usuário digita
        (CPF/CNPJ no mesmo campo, CEP, telefone, moeda pelos centavos, percentual,
        data, hora, placa, IP, MAC e número), ligadas por data-mask + mascaras.auto().
        Nada foi removido nem alterado nas funções existentes.
 * v4.0 — (1) Moeda e percentual passam a seguir a regra do Cristiano: 1 dígito
        = "1"; 2 = "1,0"; 3 = "1,00"; 4 = "10,00"; 6 = "1.000,00"; começando
        com zero: "01" = "0,1" e "010" = "0,10". moedaParaNumero agora lê o
        texto mostrado (vírgula decimal). (2) Novos tipos de máscara: ie
        (inscrição estadual, com data-mask-uf; SE, BA e SP têm formato próprio),
        rg (só dígitos e X) e uf (2 letras). (3) Convites: aceitarConvite grava
        "conviteToken" no registro de membro (o firestore.rules v4.0 usa isso
        para provar o convite) e recusa convite cancelado. Só acréscimos e
        correções; nenhuma função foi removida.
 * v4.1 — Ajustes das máscaras a pedido do Cristiano: placa sempre com hífen
        depois das três letras (ABC-1D23 Mercosul e ABC-1234 antiga); RG no
        formato 00.000.000-0 (o último caractere pode ser X). valorLimpo("rg")
        devolve só números e X.
 * v4.2 — NOVO: (1) criarModuloAuth ganha entrarComGoogle(), resultadoRedirecionamento()
        e redefinirSenha(email). (2) criarModuloDadosPessoais(db, uid, nomeApp):
        dados do usuário sem empresa em dados_pessoais/{uid}/{nomeApp}/{chave}
        (salvar, carregar, excluir, listar, escutar, escutarTudo). (3)
        criarSincronia(db, opcoes): sincroniza uma tabela entre aparelhos em
        tempo real, com fila offline, exclusão e conflito por última alteração,
        no escopo pessoal ou de empresa. (4) criarModuloAppData ganha escutar().
        Só acréscimos; nenhuma função foi removida.
 * v4.3 — NOVO: (1) FenixCore.licenca: licença definitiva de uso (campo
        licenca = "definitiva" em empresas/{id}); o botão Entrar com Google só
        aparece com ela (ehDefinitiva, daEmpresa, porEmail, hashEmail, lembrar,
        lembrada, liberaGoogle, confirmarAposGoogle). (2) FenixCore.som: toque
        de abertura "Asas" (Lá, Ré, Lá), sintetizado no navegador, sem arquivo
        de áudio (tocarAbertura, ligado, definir, sintetizar). Só acréscimos;
        nenhuma função foi removida.
 * v4.4 — NOVO: (1) licenca: validade opcional (campo licencaAte, "AAAA-MM-DD"
        ou Timestamp), situacao(dados) com tipo definitiva/teste/vencida e dias
        restantes, e MENSAGEM_GOOGLE (texto único quando o Google é negado).
        (2) FenixCore.preferencias: som, animações reduzidas e tema claro/escuro/
        automático (aplicar, montarTela). (3) criarSincronia ganha
        importarLista(lista): importa registro a registro pelo caminho da
        sincronia (backup, regra 44). (4) criarConvite aceita o nome da empresa
        (5º parâmetro), para o convite não depender da leitura de empresas/{id}.
        Só acréscimos; nenhuma função foi removida.
 * v4.5 — NOVO (traz para o core oficial a linhagem v2.0-v2.4 que o Gestor do
        Tempo e o Controle de Compras carregavam embutida nos apps, regra 1):
        (1) initFirebaseComCache(config): como initFirebase, com cache offline
        do Firestore. (2) criarModuloSincronia(db, uid, nomeApp): sincronia
        pessoal por coleção em dados_pessoais/{uid}/{nomeApp}_{colecao}/{id}
        (ouvir, salvar, salvarVarios, excluir, apagarTudo, agora, relogio,
        medirRelogio). (3) criarModuloAcesso(db, colecao): cadastro com
        aprovação do administrador (obter, ouvir, solicitar, ehAdmin, listar,
        definirStatus, excluir). (4) criarModuloAuth ganha recuperarSenha
        (igual a redefinirSenha), reautenticar(senha) e excluirConta(senha).
        Só acréscimos; nenhuma função foi removida.
 * v4.6 — NOVO (selo de versões, regra 61): FenixCore.versoes. (1) core: a
        versão deste arquivo ("4.6"). (2) selo(versaoApp): texto "v3.2 | c 4.6",
        onde v = versão do app e c = versão do core em uso. (3) montarSelo(
        container, versaoApp, { coreMinimo, livro }): desenha o selo no app e,
        com internet, consulta versao.json no GitHub Pages e acrescenta um
        indicador amarelo quando existe core mais novo (ou vermelho quando o
        core em uso é menor que o mínimo exigido pelo app). (4) verificar():
        a mesma consulta, sem desenhar nada. Sem internet não mostra aviso
        nem erro. FenixCore.sobre.montarTela ganha as linhas Core e Livro e o
        selo (opções livro e coreMinimo). Só acréscimos.
 * v4.7 — Só a versão sobe (a biblioteca anda nivelada, regra 7). Nenhuma função
        foi criada, alterada ou removida; o Painel ganhou o Teste de aparelho,
        o livro ganhou o Resumo e as regras do Firestore ganharam testes.
 * v4.8 — Só a versão sobe (a biblioteca anda nivelada, regra 7). Nenhuma função
        foi criada, alterada ou removida; as regras do Firestore fecharam a
        gravação em empresas/{id}/cidades (o core grava cidades em cidades/…).
 * v4.9 — NOVO (regras 62 e 63): teste de 15 dias, licença e somente leitura, e
        administração. (1) FenixCore.licenca ganha acesso(dados) (teste, ativa
        ou somente-leitura), carregar(db, uid), definirAcesso, acessoAtual,
        podeGravar, exigirGravacao, mensagem, montarAviso, acessoLocal e
        ativarLocal; o novo campo testeInicio da empresa marca o começo dos 15
        dias e criarEmpresa o grava. Os módulos de gravação do core (sincronia,
        dados pessoais, appData, catálogos, pessoas) recusam gravar quando o
        acesso é somente-leitura (só depois de licenca.carregar/definirAcesso;
        sem isso nada muda). (2) FenixCore.admin: níveis (admin, comercial,
        suporte), meuNivel, equipe (equipe_fenix/{e-mail}) e clientes (listar,
        definirLicenca, prorrogarTeste, reiniciarTeste, carimbarSemInicio),
        usados pela página fenix-admin.html. Só acréscimos.
 * v5.0 — NOVO (regras 64 e 65): (1) FenixCore.seguranca (escaparHTML, html``,
        bruto, urlSegura) para texto de usuário na tela sem injetar código;
        (2) FenixCore.esquema (versao, migrar) para a versão do formato dos dados
        no aparelho, com cópia de segurança antes de migrar. Só acréscimos.
 * v5.1 — NOVO (regra 62, aviso automático): apps com login pelo
        criarModuloAuth, mesmo antigos e sem nenhuma alteração, passam a ter
        sozinhos (1) a leitura do acesso (licenca.carregar) depois do login,
        com a trava de gravação do core, e (2) uma faixa fixa no rodapé: amarela
        durante o teste de 15 dias (pode ser fechada na sessão) e vermelha, sem
        fechar, em somente leitura, com o botão de WhatsApp. O app que chama
        licenca.montarAviso() assume o aviso e a faixa automática some.
        licenca.automatico(false) desliga tudo isso. Só acréscimos.
 * v5.2 — NOVO (regra 71): FenixCore.saida, para não perder o que está sendo
        editado: confirmar(mensagem) (janela "Continuar editando" ou "Sair sem
        salvar"), guardar(fecharFn, temAlteracoes) (botão Fechar/Voltar/Cancelar
        que pergunta antes), proteger({ temAlteracoes }) (aviso ao fechar a aba,
        botão Voltar do celular e puxar para atualizar desligado) e
        formulario(form) (detecta campos alterados). Só acréscimos.
 * v5.3 — só a versão sobe (nenhuma função nova): nivelamento com o livro.
 * v7.0 — CONFIGURAÇÃO REMOTA, REGIÃO E COMERCIAIS (só acréscimos; pedido do app Autônomo x CLT v1.8): (1) NOVO `FenixCore.configRemota` (`carregar(db, app)` lê `config_apps/_todos` e `config_apps/{app}`, mescla com o do app vencendo, valida, guarda cache no aparelho e funciona offline; também `validar`, `mesclar`, `lerCache` e `opcoesTeste`). (2) NOVO `FenixCore.audiencia` (`registrar`, `revogar`, `contar` só para administrador, `lerLocal`, `salvarLocal`, `limparLocal`, `recusar`, `jaRespondeu` e `montarSeletor`, o seletor de UF e cidade com consentimento opcional). (3) NOVO `FenixCore.comerciais` (`escolherPatrocinador`: cidade, UF, nacional e Fênix; `montarComercial`: comercial curto da Fênix no teste, uma vez por dia, ou "portão diário" depois do teste, com cronômetro que só conta com a página visível; vídeo só por youtube-nocookie; janela com ✕ que não fecha ao tocar fora). (4) `armazenamento.perguntar`, `iniciar` e `montarConfig`: nova opção `motivoSemNuvem` (com "assinantes" o texto diz que a nuvem é exclusiva de quem assina). (5) `licenca.acesso(dados, agora, app, opcoes)` e `licenca.acessoLocal(nomeApp, agora, opcoes)`: `opcoes.diasTeste` (1 a 365; padrão 15) e `opcoes.diasTeto` (padrão 45, ou 3 vezes o prazo quando maior); sem opções, tudo como na v6.9. (6) `admin.assinantes` (`listar`, `conceder`, `revogar`), `admin.configApps` (`ler`, `salvar`) e `admin.audiencia.contar`; `admin.clientes.definirLicenca` grava `assinantes_nuvem` ao conceder licença definitiva e marca `ativo:false` ao voltar para teste. Exige as coleções `config_apps`, `audiencia_acessos` e `assinantes_nuvem` no `firestore.rules` (já estão no da v7.0). Chamadas antigas continuam valendo.
 * v6.9 — ACORDEÃO EXCLUSIVO E TESTE POR DIAS DE USO: (1) NOVO `FenixCore.acordeao.iniciar(container)` (regra 18): quando há mais de um acordeão no mesmo grupo (mesma tela ou mesmo container, no mesmo nível), abrir um fecha o que estava aberto; serve para `<details>` e para cabeçalhos com `aria-expanded` + `aria-controls`; acordeão dentro de acordeão não fecha o de fora; grupo marcado com `data-acordeao-livre` fica de fora. (2) MUDA (regra 62): o teste gratuito passa a contar DIAS DE USO (15 dias em que o cliente abre o app; vários acessos no mesmo dia contam um), com teto de 45 dias corridos desde o primeiro acesso; o dia vale pelo horário de Brasília. `licenca.acesso` devolve também `diasUsados`, `prazoMaximo` e `encerradoPor`; novo contador `empresas_uso/{empresaId}` (`licenca.lerUso`, `licenca.registrarUso`), registrado sozinho por `licenca.carregar`; empresas sem contador continuam contando dias corridos até o primeiro registro; `acessoLocal` guarda os dias de uso no aparelho; `backup.baixarJSON` leva a marca `_fenixTeste` (início e dias usados) e `backup.aplicarTeste(app, dados)` a recupera ao restaurar (vale o mais restritivo, então apagar os dados e restaurar não zera o teste); `admin.clientes.prorrogarTeste` soma dias de uso e `admin.clientes.reiniciarTeste` zera o contador. Exige `firestore.rules` com a coleção `empresas_uso` (ver pendências da v6.9). Chamadas antigas continuam valendo.
 * v6.8 — FICHA DE FUNÇÕES, CONSULTAS POR API E ENDEREÇO PADRÃO (só acréscimos): `FenixCore.funcoes` (catálogo da Ficha A a S, `ler`, `situacao`, `diferenca`, `metaTags`, `texto`; marcador `fenix-ficha` + `fenix-ficha-off` no <head>); `FenixCore.consultas` (`cnpj`, `cep`, `isbn`, `gtin`, `fipe`, `ibge`, `ncm`, `banco`, `ddd`, `cnae`, `ligar`; primária + secundárias que só completam o que falta; cache de 24 h; tempo limite de 8 s; sem Firestore); `FenixCore.endereco` (campos padrão, `html`, `ligar`, abreviação de logradouro, complemento e títulos). CPF só com validação.
 * v6.7 — NOVAS MÁSCARAS E VALIDADORES (só acréscimos): `mascaras.validar(tipo, valor)` (formato e dígito verificador) para cpf, cnpj, pis, titulo, cnh, cns, nfe, boleto, cartao, imei, ean, isbn, issn, renavam etc.; 24 tipos novos de data-mask (pis, titulo, cnh, cns, pix, nfe, boleto, cartao, validadecartao, imei, ean, isbn, issn, ncm, cfop, chassi, renavam, cnpjalfa, cpfcnpjalfa, email, latitude, longitude, duracao, mesano); CNPJ alfanumérico (cnpjalfa); `isbn10para13`, `isbn13para10`, `pixTipo`; `valorLimpo` entende os tipos novos. Os tipos antigos não mudaram.
 * v6.6 — administração (regra 63): os 4 e-mails raiz (entra baudofenix@gmail.com e trampodofenix@gmail.com na lista do core); Supremo = fenicris@gmail.com (`admin.SUPREMO`, `admin.ehSupremo`); hierarquia na equipe: `criadoPor`/`criadoEm`, `admin.equipe.podeGerir`; `admin.equipe.salvar(db, membro, por)` grava quem criou. Só acréscimos; chamadas antigas continuam valendo (o 3º argumento só é exigido ao CRIAR um membro novo).
 * v6.5 — só a versão sobe (nenhuma função nova): nivelamento com o livro; o firestore.rules ganha a mescla com as regras do console e o bloco dos Laudos.
 * v6.4 — só a versão sobe (nenhuma função nova): consolidação das versões 6.2 e 6.3 (regras 81 e 82) com o livro; saem marcas de edição que ficaram nos comentários.
 * v6.3 — só a versão sobe (nenhuma função nova): nivelamento com o livro (regra 82, dados dos clientes: core ou meios do cliente).
 * v6.2 — NOVO (regra 81): FenixCore.reservas — agenda com reserva atômica de horários
 *        para apps com página pública e cliente final (Fênix | Go). Blocos de 15 min,
 *        buffer, série recorrente, bloqueios, cancelamento e perfil público do motorista.
 *        Regra 58: licenca.liberaGoogle e licenca.confirmarAposGoogle aceitam
 *        { clienteFinal: true } (passageiro entra com Google sem licença definitiva).
 *        Só acréscimos. Exige o bloco go_publico/go_reservas no firestore.rules v6.2.
 * v6.1 — correção em FenixCore.salas.entrarAnonimo: espera authStateReady() antes de decidir, para não trocar por anônimo quem já está logado (ex.: o anfitrião). Nenhuma função nova; nivelamento com o livro. O bloco das salas passou para dentro do firestore.rules.
 * v6.0 — NOVO (regra 80): FenixCore.salas — salas ao vivo para apps de estudo (jogo
        estilo quiz, estudo em grupo e simulado cronometrado da turma). Entrada sem
        cadastro por login anônimo (signInAnonymously) + apelido. Funções: disponivel,
        entrarAnonimo, criar, obter, ouvir, ouvirJogadores, ouvirRespostas,
        lerPerguntas, lerGabarito, entrar, atualizarSala, iniciarPergunta, liberar,
        iniciarSimulado, encerrar, gravarPlacar, responder, apagar. Exige ligar
        "Anônimo" em Authentication e publicar o firestore.rules (que traz o bloco das salas desde a v6.1).
        Só acréscimos.
 * v5.9 — só a versão sobe (nenhuma função nova): nivelamento com o livro (regra 79, aplicativos de estudo; Termos e Política com o anexo de apps de estudo).
 * v5.8 — só a versão sobe (nenhuma função nova): nivelamento com o livro (correções na Ficha de aplicação, regra 32, e na data da regra 62).
 * v5.7 — só a versão sobe (nenhuma função nova): nivelamento com o livro (regra 78, estrutura de pastas do repositório; a página administrativa passa a ficar em admin/fenix-admin.html e o core continua na raiz).
 * v5.6 — só a versão sobe (nenhuma função nova): nivelamento com o livro (Termos e Política atualizados).
 * v5.5 — NOVO (regra 77): FenixCore.armazenamento (iniciar, perguntar, montarConfig,
        modo, nuvem, escolheu, definir): no primeiro acesso o usuário escolhe guardar
        os dados só neste aparelho (PADRÃO, com o aviso de que formatar, limpar o
        histórico ou os dados do navegador apaga tudo) ou na nuvem da Fênix; pode mudar
        depois em Ajuda ou Configurações. O core não liga a sincronia sozinho: o app
        consulta armazenamento.nuvem(app). Só acréscimos (a janela do compartilhar
        ganhou o modo fixo, sem mudar o comportamento anterior).
 * v5.4 — NOVO (regras 74 a 76): (1) FenixCore.compartilhar (iniciar, montarBotao,
        abrir, links): botão Compartilhar com WhatsApp, e-mail, copiar link e opções
        do aparelho. (2) FenixCore.indicacoes ("Compartilhe e ganhe"): chave liga e
        desliga no banco (config/indicacoes), aviso na abertura, lista manual de apps
        do prêmio (APPS_PREMIO), código de indicação no link (?ind=). O prêmio, de 1
        ano de acesso a outro app, só é liberado depois que o indicado contratar a
        licença e é liberado à mão (FenixCore.admin.indicacoes). Nunca em dinheiro.
        (3) licenca.acesso(dados, agora, app): um prêmio válido libera a gravação no
        app do prêmio. (4) criarEmpresa grava indicadoPor quando o cadastro veio de um
        link de indicação. Só acréscimos.
 * ============================================================================
 */

import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc,
  collection, getDocs, query, where, orderBy, limit as fsLimit,
  serverTimestamp, onSnapshot,
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  writeBatch, getDocFromServer
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, sendPasswordResetEmail
  , EmailAuthProvider, reauthenticateWithCredential, deleteUser, signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ============================================================================
// 1. CONFIGURAÇÃO — credenciais do projeto Firebase "fenix-core"
// ============================================================================
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDU8pGPVrBOS75Fry9FB3H5nokw6Qk5wpA",
  authDomain: "fenix-core-19e82.firebaseapp.com",
  projectId: "fenix-core-19e82",
  storageBucket: "fenix-core-19e82.firebasestorage.app",
  messagingSenderId: "296658490141",
  appId: "1:296658490141:web:cd2ac556069ded075307f4"
};

const CPF_CNPJ_DISCLOSURE = "O CPF/CNPJ é usado apenas para emissão de Notas Fiscais e/ou Recibos.";

// Dados institucionais da Fênix (use em rodapés, documentos, contato, etc.)
const EMPRESA = Object.freeze({
  nome: "Fênix Soluções Tecnológicas",
  cnpj: "60292878000170",
  cnpjFormatado: "60.292.878/0001-70",
  razaoSocial: "60292 CRISTIANO RODRIGUES",   // como consta na Receita Federal (nome = nome fantasia)
  email: "trampodofenix@gmail.com"
});

let _db = null;
let _nomeAppChamador = "app-desconhecido"; // cada app deve se identificar no init()
let _acessoAtual = null; // v4.9: resultado de licenca.acesso() do usuário logado (null = sem trava no cliente)
function _barrarGravacao() {
  if (_acessoAtual && _acessoAtual.podeGravar === false) {
    const e = new Error(licenca.mensagem(_acessoAtual));
    e.codigo = "FENIX_SOMENTE_LEITURA";
    return Promise.reject(e);
  }
  return null;
}
const _NOME_APP_FIREBASE = "fenix-core-connection";

function _obterAppFirebase(config) {
  const existente = getApps().find(a => a.name === _NOME_APP_FIREBASE);
  if (existente) return existente;
  return initializeApp(config || firebaseConfig, _NOME_APP_FIREBASE);
}

/**
 * Inicializa a conexão com o fenix-core.
 * Chame uma vez só, no boot do app.
 * @param {string} nomeApp - identificador do app chamador, ex: "fenix-frotas", "fenix-financiamentos"
 */
function init(nomeApp) {
  _nomeAppChamador = nomeApp || _nomeAppChamador;
  const app = _obterAppFirebase(firebaseConfig);
  _db = getFirestore(app);
  return _db;
}

/**
 * Alternativa a init(): devolve {app, db} diretamente, sem depender do
 * estado interno _db. Usada por apps (como o Fênix Ativos) que também
 * precisam do objeto `app` pra montar Auth. Reaproveita a MESMA instância
 * do Firebase App que init() usaria, então os dois métodos são
 * intercambiáveis e nunca criam apps Firebase duplicados.
 * @param {object} config - opcional; usa firebaseConfig padrão se omitido
 */
function initFirebaseComCache(config) {
  const app = _obterAppFirebase(config);
  try {
    _db = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
    });
  } catch (e) {
    _db = getFirestore(app);
  }
  return { app, db: _db };
}

function initFirebase(config) {
  const app = _obterAppFirebase(config);
  _db = getFirestore(app);
  return { app, db: _db };
}

function _garantirInit() {
  if (!_db) throw new Error("FenixCore não inicializado. Chame FenixCore.init('nome-do-seu-app') primeiro.");
}

// ============================================================================
// 2. HELPERS DE VALIDAÇÃO E FORMATAÇÃO (CPF / CNPJ)
// ============================================================================

function limparDocumento(valor) {
  return (valor || "").toString().replace(/\D/g, "");
}

/**
 * Normaliza um texto para busca por prefixo: maiúsculas, sem acentos e sem
 * espaços nas pontas. Ex: "  João da Silva " -> "JOAO DA SILVA".
 */
function normalizarBusca(texto) {
  return (texto || "").toString().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
}

// Palavras que ficam em minúsculas no meio do texto (preposições, artigos e "e")
const _PALAVRAS_MINUSCULAS = new Set([
  "a", "o", "as", "os", "e", "ou", "de", "da", "do", "das", "dos",
  "em", "na", "no", "nas", "nos", "ao", "aos", "à", "às", "para", "pra",
  "por", "pelo", "pela", "pelos", "pelas", "com", "sem", "sob", "sobre", "um", "uma"
]);

/**
 * Nome de Pessoa Física/Jurídica: sempre MAIÚSCULAS por completo.
 * Ex: "  joão da   silva " -> "JOÃO DA SILVA".
 */
function formatarNomeMaiusculo(texto) {
  return (texto || "").toString().trim().replace(/\s+/g, " ").toLocaleUpperCase("pt-BR");
}

/**
 * Demais campos: primeira letra de cada palavra em maiúscula, exceto
 * preposições/artigos/"e" (que ficam em minúscula, menos na 1ª palavra).
 * Palavras com número (BR-101, 4º, 12A) são mantidas como foram digitadas.
 * Ex: "RUA DA PAZ" -> "Rua da Paz"; "centro de aracaju" -> "Centro de Aracaju".
 */
function formatarTitulo(texto) {
  const limpo = (texto || "").toString().trim().replace(/\s+/g, " ");
  if (!limpo) return "";
  return limpo.split(" ").map((palavra, i) => {
    if (/\d/.test(palavra)) return palavra;
    const baixa = palavra.toLocaleLowerCase("pt-BR");
    if (i > 0 && _PALAVRAS_MINUSCULAS.has(baixa)) return baixa;
    return baixa.split("-").map(p => p ? p.charAt(0).toLocaleUpperCase("pt-BR") + p.slice(1) : p).join("-");
  }).join(" ");
}

/** Padroniza o objeto de endereço: textos em formatarTitulo, UF em maiúsculas; CEP e número intactos. */
function _formatarEndereco(end) {
  if (!end || typeof end !== "object") return end;
  const out = { ...end };
  ["logradouro", "complemento", "bairro", "cidade"].forEach(c => {
    if (out[c] != null) out[c] = formatarTitulo(out[c]);
  });
  if (out.uf != null) out.uf = out.uf.toString().trim().toUpperCase();
  return out;
}

/**
 * Aplica a regra de escrita aos dados antes de salvar. Só mexe nos campos que
 * vieram preenchidos (não cria campos vazios, para não apagar nada num merge).
 * @param {object} dados
 * @param {string[]} camposNome - campos de nome (MAIÚSCULAS por completo)
 * @param {string[]} camposTitulo - campos de texto curto (Primeira Letra Maiúscula)
 */
function _padronizarCampos(dados, camposNome = [], camposTitulo = []) {
  const out = { ...dados };
  camposNome.forEach(c => { if (out[c] != null) out[c] = formatarNomeMaiusculo(out[c]); });
  camposTitulo.forEach(c => { if (out[c] != null) out[c] = formatarTitulo(out[c]); });
  if (out.email != null) out.email = out.email.toString().trim().toLowerCase();
  if (out.endereco) out.endereco = _formatarEndereco(out.endereco);
  return out;
}

function tipoDocumento(valor) {
  const limpo = limparDocumento(valor);
  if (limpo.length === 11) return "fisica";
  if (limpo.length === 14) return "juridica";
  return null;
}

function validarCPF(cpf) {
  cpf = limparDocumento(cpf);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  let soma = 0, resto;
  for (let i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf.substring(9, 10))) return false;
  soma = 0;
  for (let i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  return resto === parseInt(cpf.substring(10, 11));
}

function validarCNPJ(cnpj) {
  cnpj = limparDocumento(cnpj);
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;
  let tamanho = cnpj.length - 2;
  let numeros = cnpj.substring(0, tamanho);
  const digitos = cnpj.substring(tamanho);
  let soma = 0, pos = tamanho - 7;
  for (let i = tamanho; i >= 1; i--) {
    soma += numeros.charAt(tamanho - i) * pos--;
    if (pos < 2) pos = 9;
  }
  let resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
  if (resultado !== parseInt(digitos.charAt(0))) return false;
  tamanho++;
  numeros = cnpj.substring(0, tamanho);
  soma = 0; pos = tamanho - 7;
  for (let i = tamanho; i >= 1; i--) {
    soma += numeros.charAt(tamanho - i) * pos--;
    if (pos < 2) pos = 9;
  }
  resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
  return resultado === parseInt(digitos.charAt(1));
}

function formatarCPF(cpf) {
  cpf = limparDocumento(cpf);
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function formatarCNPJ(cnpj) {
  cnpj = limparDocumento(cnpj);
  return cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
}

function formatarDocumento(valor) {
  const limpo = limparDocumento(valor);
  return limpo.length === 14 ? formatarCNPJ(limpo) : formatarCPF(limpo);
}

// ============================================================================
// 3. PESSOAS (Físicas e Jurídicas) — coleção unificada por tipo de documento
// ============================================================================

const pessoas = {

  /**
   * Busca uma pessoa (física ou jurídica) pelo CPF/CNPJ.
   * Detecta o tipo automaticamente pelo tamanho do documento.
   * @returns {object|null} dados da pessoa ou null se não encontrada
   */
  async buscar(cpfOuCnpj) {
    _garantirInit();
    const doc_id = limparDocumento(cpfOuCnpj);
    const tipo = tipoDocumento(doc_id);
    if (!tipo) throw new Error("CPF/CNPJ inválido: " + cpfOuCnpj);
    const colecao = tipo === "fisica" ? "pessoas_fisicas" : "pessoas_juridicas";
    const ref = doc(_db, colecao, doc_id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, tipo, ...snap.data() };
  },

  /**
   * Salva (cria ou atualiza) uma pessoa física.
   * Grava também "nomeBusca" (nome normalizado) para a busca por prefixo.
   * @param {object} dados - { cpf, nome, telefone, email, endereco: {cep, logradouro, numero, complemento, bairro, cidade, uf} }
   */
  async salvarFisica(dados) {
    { const b = _barrarGravacao(); if (b) return b; }
    _garantirInit();
    const cpf = limparDocumento(dados.cpf);
    if (!validarCPF(cpf)) throw new Error("CPF inválido: " + dados.cpf);
    const ref = doc(_db, "pessoas_fisicas", cpf);
    const existente = await getDoc(ref);
    const padrao = _padronizarCampos(dados, ["nome"]);
    const payload = {
      ...padrao,
      cpf,
      ...(padrao.nome != null ? { nomeBusca: normalizarBusca(padrao.nome) } : {}),
      atualizadoEm: serverTimestamp(),
      atualizadoPor: _nomeAppChamador,
      ...(existente.exists() ? {} : { criadoEm: serverTimestamp(), criadoPor: _nomeAppChamador })
    };
    await setDoc(ref, payload, { merge: true });
    return { id: cpf, tipo: "fisica", ...payload };
  },

  /**
   * Busca dados oficiais de um CNPJ na Receita Federal (via BrasilAPI, gratuita, sem chave).
   * Use isso ANTES de salvarJuridica, para pré-preencher o formulário automaticamente
   * assim que o usuário digitar o CNPJ — igual ao fluxo de CEP.
   *
   * Nota: API pública com uso razoável, sem SLA garantido. Para volume alto de
   * consultas no futuro, considerar alternativa paga (ReceitaWS, CNPJá).
   *
   * @returns {object|null} { cnpj, razaoSocial, nomeFantasia, situacaoCadastral,
   *   dataAbertura, cnaePrincipal, telefone, email,
   *   endereco: {cep, logradouro, numero, complemento, bairro, cidade, uf}, origem: 'receita' }
   */
  async buscarNaReceita(cnpj) {
    const cnpjLimpo = limparDocumento(cnpj);
    if (!validarCNPJ(cnpjLimpo)) throw new Error("CNPJ inválido: " + cnpj);

    const resp = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpjLimpo}`);
    if (!resp.ok) return null; // CNPJ não encontrado ou API indisponível
    const dados = await resp.json();

    return {
      cnpj: cnpjLimpo,
      razaoSocial: dados.razao_social || "",
      nomeFantasia: dados.nome_fantasia || "",
      situacaoCadastral: dados.descricao_situacao_cadastral || "",
      dataAbertura: dados.data_inicio_atividade || "",
      cnaePrincipal: dados.cnae_fiscal_descricao || "",
      telefone: dados.ddd_telefone_1 || "",
      email: dados.email || "",
      endereco: {
        cep: dados.cep || "",
        logradouro: `${dados.descricao_tipo_de_logradouro || ""} ${dados.logradouro || ""}`.trim(),
        numero: dados.numero || "",
        complemento: dados.complemento || "",
        bairro: dados.bairro || "",
        cidade: dados.municipio || "",
        uf: dados.uf || ""
      },
      origem: "receita"
    };
  },

  /**
   * Salva (cria ou atualiza) uma pessoa jurídica.
   * Grava também "nomeBusca" (razão social normalizada) para a busca por prefixo.
   * @param {object} dados - { cnpj, razaoSocial, nomeFantasia, telefone, email, endereco: {...} }
   */
  async salvarJuridica(dados) {
    { const b = _barrarGravacao(); if (b) return b; }
    _garantirInit();
    const cnpj = limparDocumento(dados.cnpj);
    if (!validarCNPJ(cnpj)) throw new Error("CNPJ inválido: " + dados.cnpj);
    const ref = doc(_db, "pessoas_juridicas", cnpj);
    const existente = await getDoc(ref);
    const padrao = _padronizarCampos(dados, ["razaoSocial", "nomeFantasia"], ["situacaoCadastral", "cnaePrincipal"]);
    const payload = {
      ...padrao,
      cnpj,
      ...(padrao.razaoSocial != null ? { nomeBusca: normalizarBusca(padrao.razaoSocial) } : {}),
      atualizadoEm: serverTimestamp(),
      atualizadoPor: _nomeAppChamador,
      ...(existente.exists() ? {} : { criadoEm: serverTimestamp(), criadoPor: _nomeAppChamador })
    };
    await setDoc(ref, payload, { merge: true });
    return { id: cnpj, tipo: "juridica", ...payload };
  },

  /**
   * Salva automaticamente detectando o tipo pelo tamanho do documento.
   */
  async salvar(dados) {
    const doc_id = limparDocumento(dados.cpf || dados.cnpj);
    const tipo = tipoDocumento(doc_id);
    if (tipo === "fisica") return pessoas.salvarFisica({ ...dados, cpf: doc_id });
    if (tipo === "juridica") return pessoas.salvarJuridica({ ...dados, cnpj: doc_id });
    throw new Error("Não foi possível determinar se é CPF ou CNPJ: " + doc_id);
  },

  /**
   * Busca por nome (prefixo, ignorando maiúsculas/minúsculas e acentos).
   * Usa o campo normalizado "nomeBusca", gravado por salvarFisica/salvarJuridica.
   * Cadastros anteriores à v2.0 só aparecem aqui depois de salvos novamente.
   * Para bases grandes, considerar Algolia/Typesense futuramente.
   */
  async buscarPorNome(termo, tipo = "fisica", max = 10) {
    _garantirInit();
    const colecao = tipo === "fisica" ? "pessoas_fisicas" : "pessoas_juridicas";
    const termoNorm = normalizarBusca(termo);
    if (!termoNorm) return [];
    const q = query(
      collection(_db, colecao),
      orderBy("nomeBusca"),
      where("nomeBusca", ">=", termoNorm),
      where("nomeBusca", "<=", termoNorm + "\uf8ff"),
      fsLimit(max)
    );
    const snaps = await getDocs(q);
    return snaps.docs.map(d => ({ id: d.id, tipo, ...d.data() }));
  },

  disclosure: CPF_CNPJ_DISCLOSURE
};

// ============================================================================
// 4. PRODUTOS / SERVIÇOS / SOLUÇÕES — catálogo comum entre apps
// ============================================================================

const produtos = {

  /**
   * @param {object} dados - { nome, tipo: 'produto'|'servico'|'solucao', categoria, descricao, precoBase, unidade, ativo }
   * Se dados.id vier preenchido, atualiza; senão, cria novo com ID automático.
   */
  async salvar(dados) {
    _garantirInit();
    const id = dados.id || doc(collection(_db, "produtos_servicos")).id;
    const ref = doc(_db, "produtos_servicos", id);
    const existente = await getDoc(ref);
    const payload = {
      ...dados,
      ...(dados.nome != null ? { nome: formatarTitulo(dados.nome) } : {}),
      ...(dados.categoria != null ? { categoria: formatarTitulo(dados.categoria) } : {}),
      id,
      ativo: dados.ativo !== undefined ? dados.ativo : true,
      atualizadoEm: serverTimestamp(),
      atualizadoPor: _nomeAppChamador,
      ...(existente.exists() ? {} : { criadoEm: serverTimestamp(), criadoPor: _nomeAppChamador })
    };
    await setDoc(ref, payload, { merge: true });
    return payload;
  },

  async buscar(id) {
    _garantirInit();
    const snap = await getDoc(doc(_db, "produtos_servicos", id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  /**
   * Lista produtos/serviços, opcionalmente filtrando por tipo e só ativos.
   */
  async listar({ tipo = null, apenasAtivos = true } = {}) {
    _garantirInit();
    const clausulas = [];
    if (tipo) clausulas.push(where("tipo", "==", tipo));
    if (apenasAtivos) clausulas.push(where("ativo", "==", true));
    const q = query(collection(_db, "produtos_servicos"), ...clausulas);
    const snaps = await getDocs(q);
    return snaps.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  async excluir(id) {
    _garantirInit();
    await deleteDoc(doc(_db, "produtos_servicos", id));
  }
};

// ============================================================================
// 5. LOCALIDADES — Cidades/UF (base fixa) + Bairros (aprendizado orgânico)
// ============================================================================

const localidades = {

  /**
   * Busca endereço completo a partir do CEP, usando ViaCEP (base oficial dos Correios).
   * Esta é a fonte PRIMÁRIA de bairro/cidade/UF — sempre prefira isso ao preenchimento manual.
   *
   * Também garante que a cidade exista em `cidades/{codigoIBGE}` (cria automaticamente
   * na primeira vez que aparece) e registra o bairro retornado, se houver.
   *
   * @returns {object|null} { cep, logradouro, bairro, cidade, uf, codigoIBGE, origem: 'cep' }
   *          bairro/logradouro podem vir vazios em cidades pequenas com CEP único —
   *          nesse caso, o app deve liberar o campo de bairro para digitação manual
   *          (use localidades.registrarBairro para gravar o valor digitado).
   */
  async buscarPorCEP(cep) {
    const cepLimpo = limparDocumento(cep);
    if (cepLimpo.length !== 8) throw new Error("CEP inválido: " + cep);

    const resp = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
    const dados = await resp.json();
    if (dados.erro) return null;

    const resultado = {
      cep: cepLimpo,
      logradouro: formatarTitulo(dados.logradouro),
      bairro: formatarTitulo(dados.bairro),
      cidade: formatarTitulo(dados.localidade),
      uf: (dados.uf || "").toString().trim().toUpperCase(),
      codigoIBGE: dados.ibge || null,
      origem: "cep"
    };

    // Garante que a cidade exista na base local (criação automática sob demanda)
    if (resultado.codigoIBGE) {
      _garantirInit();
      const refCidade = doc(_db, "cidades", resultado.codigoIBGE);
      const existeCidade = await getDoc(refCidade);
      if (!existeCidade.exists()) {
        await setDoc(refCidade, {
          nome: resultado.cidade,
          uf: resultado.uf,
          criadoEm: serverTimestamp(),
          criadoPor: _nomeAppChamador,
          origem: "viacep"
        });
      }
      // Se o CEP já trouxe o bairro, registra como oficial (fonte CEP), sem precisar
      // esperar preenchimento manual do usuário.
      if (resultado.bairro) {
        await localidades.registrarBairro(resultado.codigoIBGE, resultado.bairro, "cep");
      }
    }

    return resultado;
  },

  /**
   * Busca cidades por UF (para popular <select>).
   * Populada automaticamente conforme os CEPs vão sendo consultados (buscarPorCEP),
   * sem necessidade de import antecipado.
   */
  async buscarCidadesPorUF(uf) {
    _garantirInit();
    const q = query(collection(_db, "cidades"), where("uf", "==", uf.toUpperCase()), orderBy("nome"));
    const snaps = await getDocs(q);
    return snaps.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  /**
   * Busca bairros já conhecidos de uma cidade (autocomplete).
   * @param {string} codigoIBGE - id do documento da cidade
   */
  async buscarBairros(codigoIBGE) {
    _garantirInit();
    const snaps = await getDocs(collection(_db, "cidades", codigoIBGE, "bairros"));
    return snaps.docs.map(d => d.id.replace(/-/g, " "));
  },

  /**
   * Registra um bairro novo para uma cidade, se ainda não existir.
   *
   * Chame isso em dois cenários:
   *  1) origem='cep' — automaticamente, dentro de buscarPorCEP (já acontece sozinho).
   *  2) origem='manual' — quando o usuário digita o bairro à mão, porque o CEP
   *     dele não retornou bairro (ex: cidade pequena com CEP único).
   *
   * Bairros com origem='cep' são confiáveis (base oficial dos Correios).
   * Bairros com origem='manual' são aprendizado orgânico — úteis para autocomplete,
   * mas não têm garantia de exatidão oficial.
   */
  async registrarBairro(codigoIBGE, nomeBairro, origem = "manual") {
    _garantirInit();
    if (!codigoIBGE || !nomeBairro) return;
    const slug = nomeBairro.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");
    const ref = doc(_db, "cidades", codigoIBGE, "bairros", slug);
    const existente = await getDoc(ref);
    if (!existente.exists()) {
      await setDoc(ref, {
        nomeOriginal: formatarTitulo(nomeBairro),
        origem, // 'cep' (oficial) ou 'manual' (aprendizado orgânico)
        criadoEm: serverTimestamp(),
        criadoPor: _nomeAppChamador
      });
    }
  }
};

// ============================================================================
// 6. AUTENTICAÇÃO (e-mail/senha) — usada por apps multiempresa como o Fênix Ativos
// ============================================================================
/**
 * @param {object} app - o objeto `app` retornado por initFirebase()
 */
function criarModuloAuth(app) {
  const auth = getAuth(app);
  return {
    aoMudarEstado(callback) {
      return onAuthStateChanged(auth, (u, ...resto) => {
        try { licenca._autoUsuario(u); } catch (e) { /* o aviso automático nunca derruba o app */ }
        return callback(u, ...resto);
      });
    },
    entrar(email, senha) {
      return signInWithEmailAndPassword(auth, email, senha).then(cred => cred.user);
    },
    criarConta(email, senha) {
      return createUserWithEmailAndPassword(auth, email, senha).then(cred => cred.user);
    },
    sair() {
      return signOut(auth);
    },
    /**
     * Entrar com Google. Abre a janela do Google; se o navegador bloquear a
     * janela (comum em PWA no celular), cai sozinho para o redirecionamento e
     * devolve null: ao voltar, chame resultadoRedirecionamento(). Para forçar
     * o redirecionamento: entrarComGoogle({ redirecionar: true }).
     * O endereço do app (ex.: fenicris-dev.github.io) precisa estar em
     * Firebase > Authentication > Configurações > Domínios autorizados.
     */
    entrarComGoogle(opcoes) {
      const provedor = new GoogleAuthProvider();
      provedor.setCustomParameters({ prompt: "select_account" });
      if (opcoes && opcoes.redirecionar) return signInWithRedirect(auth, provedor).then(() => null);
      return signInWithPopup(auth, provedor).then(cred => cred.user).catch(e => {
        if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) {
          return signInWithRedirect(auth, provedor).then(() => null);
        }
        throw e;
      });
    },
    /** Chame ao abrir o app: devolve o usuário se ele acabou de voltar do redirecionamento do Google, ou null. */
    resultadoRedirecionamento() {
      return getRedirectResult(auth).then(cred => (cred ? cred.user : null));
    },
    /** Envia o e-mail de redefinição de senha. */
    redefinirSenha(email) {
      return sendPasswordResetEmail(auth, email).then(() => true);
    },
    /** Igual a redefinirSenha (nome usado pelos apps da linhagem v2.x). */
    recuperarSenha(email) {
      return sendPasswordResetEmail(auth, email);
    },
    /** Confirma a senha do usuário logado (útil antes de ações sensíveis). */
    async reautenticar(senha) {
      const u = auth.currentUser;
      if (!u) throw new Error("Nenhum usuário logado.");
      await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, senha));
      return true;
    },
    /** Apaga a conta do usuário logado (pede a senha para confirmar). */
    async excluirConta(senha) {
      const u = auth.currentUser;
      if (!u) throw new Error("Nenhum usuário logado.");
      await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, senha));
      return deleteUser(u);
    },
    usuarioAtual() {
      return auth.currentUser;
    }
  };
}

// ============================================================================
// 7. EMPRESAS — cadastro multiempresa e vínculo usuário↔empresa
// ============================================================================
/**
 * Estrutura no Firestore:
 *   empresas/{empresaId}                -> {nome, donoUid, donoEmail, criadoEm}
 *   empresas/{empresaId}/membros/{uid}  -> {email, papel, status, criadoEm}
 *   usuarios_empresa/{uid}                -> {empresaId, papel, status}  (índice rápido pra achar a empresa de um usuário)
 * @param {object} db - o objeto `db` retornado por initFirebase()
 */
function criarModuloEmpresas(db) {
  return {
    criarEmpresa(uid, email, nome) {
      const ref = doc(collection(db, "empresas"));
      const empresa = { nome, donoUid: uid, donoEmail: email, criadoEm: serverTimestamp(), testeInicio: serverTimestamp() };
      try { const ind = indicacoes.codigoCapturado(); if (ind) empresa.indicadoPor = ind; } catch (e) { /* ok */ }
      return setDoc(ref, empresa).then(() =>
        setDoc(doc(db, "empresas", ref.id, "membros", uid), { email, papel: "dono", status: "aprovado", criadoEm: serverTimestamp() })
      ).then(() =>
        setDoc(doc(db, "usuarios_empresa", uid), { empresaId: ref.id, papel: "dono", status: "aprovado" })
      ).then(() => ({ id: ref.id, nome }));
    },
    obterEmpresa(empresaId) {
      return getDoc(doc(db, "empresas", empresaId)).then(snap => snap.exists() ? { id: snap.id, ...snap.data() } : null);
    },
    obterEmpresaDoUsuario(uid) {
      return getDoc(doc(db, "usuarios_empresa", uid)).then(snap => snap.exists() ? snap.data() : null);
    },
    repararVinculo(uid, dadosParciais) {
      return updateDoc(doc(db, "usuarios_empresa", uid), dadosParciais);
    }
  };
}

// ============================================================================
// 8. CONVITES — convidar técnicos/membros pra uma empresa por link/token
// ============================================================================
/**
 * @param {object} db
 * @param {string} baseUrl - URL base do app (sem query string) usada pra montar o link do convite
 */
function criarModuloConvites(db, baseUrl) {
  function gerarToken() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  return {
    criarConvite(empresaId, criadorUid, criadorEmail, destinatario, nomeEmpresa) {
      const token = gerarToken();
      const convite = {
        empresaId, criadoPorUid: criadorUid, criadoPor: criadorEmail,
        destinatario: destinatario || null, empresaNome: nomeEmpresa || null, usado: false, cancelado: false, criadoEm: serverTimestamp()
      };
      return setDoc(doc(db, "convites", token), convite).then(() => ({ token, link: baseUrl + "?convite=" + token }));
    },
    obterConvite(token) {
      return getDoc(doc(db, "convites", token)).then(snap => snap.exists() ? { token, ...snap.data() } : null);
    },
    aceitarConvite(token, uid, email) {
      const refConvite = doc(db, "convites", token);
      return getDoc(refConvite).then(snap => {
        if (!snap.exists()) throw new Error("Convite não encontrado.");
        const convite = snap.data();
        if (convite.usado) throw new Error("Este convite já foi utilizado.");
        if (convite.cancelado) throw new Error("Este convite foi cancelado.");
        return setDoc(doc(db, "empresas", convite.empresaId, "membros", uid), { email, papel: "tecnico", status: "aprovado", conviteToken: token, criadoEm: serverTimestamp() })
          .then(() => setDoc(doc(db, "usuarios_empresa", uid), { empresaId: convite.empresaId, papel: "tecnico", status: "aprovado" }))
          .then(() => updateDoc(refConvite, { usado: true, usadoPorUid: uid, usadoEm: serverTimestamp() }))
          .then(() => getDoc(doc(db, "empresas", convite.empresaId)))
          .then(empSnap => ({ id: empSnap.id, ...empSnap.data() }));
      });
    },
    listarConvitesPendentes(empresaId) {
      return getDocs(query(collection(db, "convites"), where("empresaId", "==", empresaId), where("usado", "==", false)))
        .then(snap => snap.docs.filter(d => !d.data().cancelado).map(d => ({ token: d.id, ...d.data() })));
    },
    cancelarConvite(token) {
      return updateDoc(doc(db, "convites", token), { cancelado: true });
    }
  };
}

// ============================================================================
// 9. EQUIPE — membros de uma empresa
// ============================================================================
function criarModuloEquipe(db) {
  return {
    listarMembros(empresaId) {
      return getDocs(collection(db, "empresas", empresaId, "membros"))
        .then(snap => snap.docs.map(d => ({ uid: d.id, ...d.data() })));
    },
    removerMembro(empresaId, uidAlvo) {
      return deleteDoc(doc(db, "empresas", empresaId, "membros", uidAlvo))
        .then(() => deleteDoc(doc(db, "usuarios_empresa", uidAlvo)).catch(() => {}));
    }
  };
}

// ============================================================================
// 10. APPDATA — mirror genérico de "tabelas" locais de um app, por empresa
// ============================================================================
/**
 * Guarda arrays inteiros (localStorage-like) na nuvem, um documento por
 * chave. Usado pelo Fênix Ativos pra sincronizar solucoes/ativos/kits/etc.
 * sem precisar de um schema próprio no fenix-core pra cada app.
 * @param {object} db
 * @param {string} empresaId
 * @param {string} nomeApp - namespace do app chamador (evita colisão entre apps na mesma empresa)
 */
function criarModuloAppData(db, empresaId, nomeApp) {
  return {
    salvar(chave, arr) {
      if (_acessoAtual && _acessoAtual.podeGravar === false) return Promise.resolve(false);
      return setDoc(doc(db, "empresas", empresaId, "appData", nomeApp + "_" + chave), {
        dados: arr, atualizadoEm: serverTimestamp()
      }).then(() => true).catch(() => false);
    },
    carregar(chave) {
      return getDoc(doc(db, "empresas", empresaId, "appData", nomeApp + "_" + chave))
        .then(snap => snap.exists() ? (snap.data().dados || []) : null);
    },
    /** Tempo real: chama aoMudar(dados) a cada alteração (de qualquer aparelho). Devolve a função que para de escutar. */
    escutar(chave, aoMudar, aoErro) {
      return onSnapshot(doc(db, "empresas", empresaId, "appData", nomeApp + "_" + chave),
        snap => aoMudar(snap.exists() ? (snap.data().dados || []) : null), aoErro || function () {});
    }
  };
}

// ============================================================================
// 11. CATÁLOGOS POR EMPRESA — materiais, produtos/serviços, famílias de material
// ============================================================================
/** Helper genérico: coleção de catálogo dentro de uma empresa, "salvar" faz upsert pela chave informada. */
function _criarModuloCatalogoEmpresa(db, empresaId, nomeColecao, campoChave) {
  return {
    listar() {
      return getDocs(collection(db, "empresas", empresaId, nomeColecao))
        .then(snap => snap.docs.map(d => ({ id: d.id, ...d.data() })));
    },
    salvar(obj) {
      { const b = _barrarGravacao(); if (b) return b; }
      const chave = obj[campoChave] || obj.id;
      if (!chave) return Promise.reject(new Error(nomeColecao + ": faltou o campo '" + campoChave + "' pra identificar o registro."));
      return setDoc(doc(db, "empresas", empresaId, nomeColecao, String(chave)), {
        ...obj, atualizadoEm: serverTimestamp()
      }, { merge: true }).then(() => true);
    },
    excluir(chave) {
      { const b = _barrarGravacao(); if (b) return b; }
      if (!chave) return Promise.reject(new Error(nomeColecao + ": faltou a chave pra excluir o registro."));
      return deleteDoc(doc(db, "empresas", empresaId, nomeColecao, String(chave)));
    }
  };
}
/**
 * Versão pública do helper acima — permite que QUALQUER app crie sua própria
 * coleção isolada dentro da empresa (empresas/{empresaId}/{nomeColecao}),
 * sem precisar que o fenix-core conheça o schema daquele app.
 * Ex: FenixCore.criarModuloCatalogoEmpresa(db, empresaId, "obras_terceirizadas", "id")
 * @param {object} db
 * @param {string} empresaId
 * @param {string} nomeColecao - nome livre, escolhido pelo app chamador
 * @param {string} campoChave - campo do objeto usado como ID do documento (default "id")
 */
function criarModuloCatalogoEmpresa(db, empresaId, nomeColecao, campoChave) {
  return _criarModuloCatalogoEmpresa(db, empresaId, nomeColecao, campoChave || "id");
}
function criarModuloMateriais(db, empresaId) {
  return _criarModuloCatalogoEmpresa(db, empresaId, "materiais", "codigoFabricante");
}
function criarModuloProdutosServicos(db, empresaId) {
  return _criarModuloCatalogoEmpresa(db, empresaId, "produtos_servicos", "id");
}
function criarModuloFamiliasMateriais(db, empresaId) {
  return _criarModuloCatalogoEmpresa(db, empresaId, "familias_materiais", "id");
}

// ============================================================================
// 12. PESSOAS POR EMPRESA — clientes de um app específico (distinto do
//     cadastro nacional de CPF/CNPJ compartilhado em `pessoas`, acima)
// ============================================================================
function criarModuloPessoas(db, empresaId) {
  return {
    listar() {
      return getDocs(collection(db, "empresas", empresaId, "pessoas"))
        .then(snap => snap.docs.map(d => ({ id: d.id, ...d.data() })));
    },
    salvar(obj) {
      { const b = _barrarGravacao(); if (b) return b; }
      if (!obj.id) return Promise.reject(new Error("pessoas: registro sem id."));
      return setDoc(doc(db, "empresas", empresaId, "pessoas", obj.id), {
        ...obj, atualizadoEm: serverTimestamp()
      }, { merge: true }).then(() => true);
    },
    arquivar(obj, arquivado) {
      { const b = _barrarGravacao(); if (b) return b; }
      if (!obj.id) return Promise.reject(new Error("pessoas: registro sem id."));
      return updateDoc(doc(db, "empresas", empresaId, "pessoas", obj.id), { arquivado: !!arquivado });
    },
    excluir(obj) {
      { const b = _barrarGravacao(); if (b) return b; }
      if (!obj.id) return Promise.reject(new Error("pessoas: registro sem id."));
      return deleteDoc(doc(db, "empresas", empresaId, "pessoas", obj.id));
    }
  };
}

// ============================================================================
// 13. BACKUP — alerta quando o usuário passa mais de 7 dias sem cópia de segurança
// ============================================================================
/**
 * O Core cuida do lembrete e da contagem de dias; quem sabe exportar os dados
 * é o próprio app (aoFazerBackup). A data do último backup fica no
 * localStorage do aparelho, separada por app.
 */
const _BACKUP_ULTIMO = "fenix_backup_ultimo__";
const _BACKUP_INICIO = "fenix_backup_inicio__";
const _BACKUP_ADIADO = "fenix_backup_adiado__";
const _MS_DIA = 24 * 60 * 60 * 1000;

function _lerData(chave) {
  try {
    const v = localStorage.getItem(chave);
    const d = v ? new Date(v) : null;
    return d && !isNaN(d.getTime()) ? d : null;
  } catch (e) { return null; }
}

function _perguntarBackup(nomeApp, dias) {
  return new Promise(resolve => {
    const fundo = document.createElement("div");
    fundo.setAttribute("role", "dialog");
    fundo.setAttribute("aria-modal", "true");
    fundo.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,7,51,.6);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    const caixa = document.createElement("div");
    caixa.style.cssText = "background:#fff;color:#000;max-width:400px;width:100%;border-radius:14px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.35);";
    const topo = document.createElement("div");
    topo.style.cssText = "background:linear-gradient(135deg,#040798,#0076CE);color:#fff;padding:14px 18px;font-weight:700;font-size:16px;";
    topo.textContent = "Cópia de segurança";
    const corpo = document.createElement("div");
    corpo.style.cssText = "padding:18px;font-size:15px;line-height:1.45;";
    corpo.textContent = "Faz " + dias + " dias que você não faz uma cópia de segurança dos seus dados. Deseja fazer agora?";
    const botoes = document.createElement("div");
    botoes.style.cssText = "display:flex;gap:10px;padding:0 18px 18px;justify-content:flex-end;flex-wrap:wrap;";
    const btnNao = document.createElement("button");
    btnNao.type = "button";
    btnNao.textContent = "Agora não";
    btnNao.style.cssText = "padding:10px 16px;border-radius:8px;border:1px solid #0076CE;background:#fff;color:#0076CE;font-size:15px;cursor:pointer;";
    const btnSim = document.createElement("button");
    btnSim.type = "button";
    btnSim.textContent = "Fazer backup agora";
    btnSim.style.cssText = "padding:10px 16px;border-radius:8px;border:0;background:#0076CE;color:#fff;font-size:15px;font-weight:600;cursor:pointer;";
    function fechar(resposta) {
      document.removeEventListener("keydown", aoTeclar);
      fundo.remove();
      resolve(resposta);
    }
    function aoTeclar(ev) { if (ev.key === "Escape") fechar(false); }
    btnNao.addEventListener("click", () => fechar(false));
    btnSim.addEventListener("click", () => fechar(true));
    document.addEventListener("keydown", aoTeclar);
    botoes.append(btnNao, btnSim);
    caixa.append(topo, corpo, botoes);
    fundo.appendChild(caixa);
    document.body.appendChild(fundo);
    btnSim.focus();
  });
}

const backup = {
  DIAS_PADRAO: 7,

  /** Data do último backup registrado (Date) ou null. */
  ultimo(nomeApp) {
    return _lerData(_BACKUP_ULTIMO + nomeApp);
  },

  /** Marca que um backup acabou de ser feito (zera a contagem). */
  registrar(nomeApp) {
    try { localStorage.setItem(_BACKUP_ULTIMO + nomeApp, new Date().toISOString()); } catch (e) { /* sem storage */ }
  },

  /**
   * v6.9: marca do teste gratuito deste aparelho ({ inicio, diasUsados, ultimoDia }) para guardar no backup;
   * null se este app ainda não conta o teste no aparelho (app com login e banco conta no servidor).
   */
  marcaTeste(nomeApp) {
    try {
      if (!localStorage.getItem(_chaveUsoLocal(nomeApp)) && !localStorage.getItem(_chaveAcessoLocal(nomeApp))) return null;
      const o = licenca._usoLocal(nomeApp, new Date(), false);
      return { inicio: o.inicio, diasUsados: o.diasUsados, ultimoDia: o.ultimoDia };
    } catch (e) { return null; }
  },

  /**
   * v6.9: chame ao IMPORTAR um backup, com o objeto lido do arquivo. Se ele traz `_fenixTeste`, junta com o que
   * o aparelho já tem ficando com o mais restritivo (primeiro acesso mais antigo, mais dias usados), então
   * limpar o navegador e restaurar o backup não reinicia o teste. Backup sem a marca é ignorado.
   * @returns {boolean} true se a marca valia e foi aplicada
   */
  aplicarTeste(nomeApp, dadosImportados) {
    const m = dadosImportados && typeof dadosImportados === "object" ? dadosImportados._fenixTeste : null;
    if (!m || typeof m.inicio !== "string" || isNaN(new Date(m.inicio).getTime()) || !Number.isFinite(m.diasUsados) || !Number.isFinite(m.ultimoDia)) return false;
    const hoje = new Date();
    const atual = licenca._usoLocal(nomeApp, hoje, false);
    const ini = new Date(m.inicio).getTime() < new Date(atual.inicio).getTime() ? m.inicio : atual.inicio;
    const novo = { inicio: ini, diasUsados: Math.max(Math.floor(m.diasUsados), atual.diasUsados), ultimoDia: Math.max(Math.floor(m.ultimoDia), atual.ultimoDia) };
    try { localStorage.setItem(_chaveUsoLocal(nomeApp), JSON.stringify(novo)); return true; } catch (e) { return false; }
  },

  /** Dias inteiros desde o último backup (ou desde a 1ª abertura, se nunca fez). null se não der para saber. */
  diasSemBackup(nomeApp) {
    const ref = backup.ultimo(nomeApp) || _lerData(_BACKUP_INICIO + nomeApp);
    return ref ? Math.floor((Date.now() - ref.getTime()) / _MS_DIA) : null;
  },

  /**
   * Baixa um arquivo JSON com os dados e registra o backup.
   * Nome do arquivo: {nomeApp}-backup-AAAA-MM-DD.json
   */
  baixarJSON(nomeApp, dados) {
    const hoje = new Date().toISOString().slice(0, 10);
    // v6.9: o backup leva a marca do teste (início e dias usados); ao restaurar, backup.aplicarTeste a recupera.
    // Só em backup que é um objeto; se for lista (array), o app guarda backup.marcaTeste(nomeApp) num campo seu.
    let conteudo = dados;
    if (dados && typeof dados === "object" && !Array.isArray(dados)) {
      const marca = backup.marcaTeste(nomeApp);
      if (marca) conteudo = { ...dados, _fenixTeste: marca };
    }
    const blob = new Blob([JSON.stringify(conteudo, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nomeApp + "-backup-" + hoje + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    backup.registrar(nomeApp);
  },

  /**
   * Chame uma vez depois do boot do app. Se passou MAIS de `dias` dias sem
   * backup, abre o alerta. "Fazer backup agora" chama aoFazerBackup e, se não
   * der erro (e não retornar false), registra o backup. "Agora não" não
   * pergunta de novo até a próxima abertura do app.
   * @param {string} nomeApp
   * @param {object} opcoes - { dias = 7, aoFazerBackup: async () => {...}, aoRecusar }
   * @returns {Promise<"nao-necessario"|"adiado"|"feito"|"erro">}
   */
  async verificarLembrete(nomeApp, opcoes = {}) {
    const { dias = backup.DIAS_PADRAO, aoFazerBackup, aoRecusar } = opcoes;
    if (typeof aoFazerBackup !== "function") {
      throw new Error("backup.verificarLembrete: informe a função aoFazerBackup.");
    }
    // Primeira abertura: a contagem dos dias começa hoje.
    let inicio = _lerData(_BACKUP_INICIO + nomeApp);
    if (!inicio) {
      try { localStorage.setItem(_BACKUP_INICIO + nomeApp, new Date().toISOString()); } catch (e) { /* sem storage */ }
      inicio = new Date();
    }
    const referencia = backup.ultimo(nomeApp) || inicio;
    if (Date.now() - referencia.getTime() <= dias * _MS_DIA) return "nao-necessario";

    try {
      if (sessionStorage.getItem(_BACKUP_ADIADO + nomeApp)) return "adiado";
    } catch (e) { /* sem sessionStorage */ }

    const quer = await _perguntarBackup(nomeApp, backup.diasSemBackup(nomeApp));
    if (!quer) {
      try { sessionStorage.setItem(_BACKUP_ADIADO + nomeApp, "1"); } catch (e) { /* sem sessionStorage */ }
      if (typeof aoRecusar === "function") aoRecusar();
      return "adiado";
    }
    try {
      const resultado = await aoFazerBackup();
      if (resultado !== false) backup.registrar(nomeApp);
      return "feito";
    } catch (e) {
      console.error("FenixCore.backup: falha ao fazer o backup:", e);
      return "erro";
    }
  }
};

// ============================================================================
// 14. SOBRE — contador de acessos e datas do app neste aparelho
// ============================================================================
/**
 * Tudo fica no localStorage do aparelho, separado por app. Não envia nada
 * para fora do aparelho.
 */
const _SOBRE_DADOS = "fenix_sobre__";
const _SOBRE_SESSAO = "fenix_sobre_sessao__";

function _lerSobre(nomeApp) {
  try {
    const bruto = localStorage.getItem(_SOBRE_DADOS + nomeApp);
    const obj = bruto ? JSON.parse(bruto) : null;
    return obj && typeof obj === "object" && obj.primeiroAcesso ? obj : null;
  } catch (e) { return null; }
}

function _montarSobre(d) {
  const dataCurta = sobre.formatarData(d.instaladaEm, false);
  return {
    acessos: d.acessos || 0,
    primeiroAcesso: d.primeiroAcesso,
    primeiroAcessoTexto: sobre.formatarData(d.primeiroAcesso),
    versao: d.versao || null,
    instaladaEm: d.instaladaEm,
    instaladaEmTexto: sobre.formatarData(d.instaladaEm),
    ultimaAtualizacaoTexto: (d.versao ? d.versao + " instalada em " : "Instalada em ") + dataCurta,
    historico: d.historico || []
  };
}

const sobre = {
  /**
   * Formata uma data ISO como "02/10/2026 14:30" (ou só "02/10/2026" se comHora = false).
   * Usa o fuso do aparelho. Retorna "" se a data for inválida.
   */
  formatarData(iso, comHora = true) {
    const d = iso ? new Date(iso) : null;
    if (!d || isNaN(d.getTime())) return "";
    const dois = n => String(n).padStart(2, "0");
    const data = dois(d.getDate()) + "/" + dois(d.getMonth() + 1) + "/" + d.getFullYear();
    return comHora ? data + " " + dois(d.getHours()) + ":" + dois(d.getMinutes()) : data;
  },

  /**
   * Registra a abertura do app. Chame uma vez no boot.
   * - Conta 1 acesso por sessão (recarregar a página não conta de novo).
   * - Guarda data/hora do primeiro acesso neste aparelho.
   * - Se a versão informada mudou, guarda a data da instalação da nova versão.
   * @param {string} nomeApp - mesmo identificador usado em init()/backup
   * @param {string} versao - versão atual do app, ex: "v1.0"
   * @returns {object} { acessos, primeiroAcesso, primeiroAcessoTexto, versao,
   *   instaladaEm, instaladaEmTexto, ultimaAtualizacaoTexto, historico }
   */
  registrarAcesso(nomeApp, versao) {
    const agora = new Date().toISOString();
    let dados = _lerSobre(nomeApp);
    if (!dados) {
      dados = { acessos: 0, primeiroAcesso: agora, versao: versao || null, instaladaEm: agora, historico: versao ? [{ versao, em: agora }] : [] };
      // A contagem dos 7 dias do alerta de backup parte do primeiro acesso.
      try {
        if (!localStorage.getItem(_BACKUP_INICIO + nomeApp)) localStorage.setItem(_BACKUP_INICIO + nomeApp, agora);
      } catch (e) { /* sem storage */ }
    } else if (versao && dados.versao !== versao) {
      dados.versao = versao;
      dados.instaladaEm = agora;
      dados.historico = [...(dados.historico || []), { versao, em: agora }].slice(-20);
    }
    let novaSessao = true;
    try {
      if (sessionStorage.getItem(_SOBRE_SESSAO + nomeApp)) novaSessao = false;
      else sessionStorage.setItem(_SOBRE_SESSAO + nomeApp, "1");
    } catch (e) { /* sem sessionStorage: conta como nova sessão */ }
    if (novaSessao) dados.acessos = (dados.acessos || 0) + 1;
    try { localStorage.setItem(_SOBRE_DADOS + nomeApp, JSON.stringify(dados)); } catch (e) { /* sem storage */ }
    return _montarSobre(dados);
  },

  /** Lê os dados atuais sem contar acesso. Retorna null se o app nunca registrou acesso. */
  obter(nomeApp) {
    const dados = _lerSobre(nomeApp);
    return dados ? _montarSobre(dados) : null;
  }
};

// ============================================================================
// 15. SOBRE (TELA E CHANGELOG) — acrescenta métodos ao módulo FenixCore.sobre
// ============================================================================
/**
 * Nada aqui altera o que já existia em FenixCore.sobre (registrarAcesso,
 * obter, formatarData): são métodos NOVOS, só para montar a tela Sobre com o
 * Changelog (Livro das Regras, regras 12 e 13).
 *
 * Formato do changelog (lista; a ordem não importa, é reordenada da versão
 * mais nova para a mais antiga):
 *   [
 *     { versao: "1.1", criadaEm: "2026-10-02", modificadaEm: "2026-10-05",
 *       mudancas: ["Novo filtro por data", "Correção no total"] },
 *     { versao: "1.0", criadaEm: "2026-09-20", mudancas: ["Primeira versão"] }
 *   ]
 * "modificadaEm" é opcional: se faltar, vale a mesma data de "criadaEm".
 * Datas no formato aaaa-mm-dd (ou ISO completo); são exibidas como dd/mm/aaaa.
 */

// ---- utilidades internas compartilhadas (sobre, manual, dashboard) --------

function _esc(valor) {
  return String(valor == null ? "" : valor).replace(/[&<>"']/g, c => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

function _semV(versao) {
  return String(versao == null ? "" : versao).trim().replace(/^v/i, "");
}

/** Compara "1.10" e "1.9" número a número. Retorna > 0 se a for mais nova que b. */
function _compararVersoes(a, b) {
  const pa = _semV(a).split(".").map(n => parseInt(n, 10) || 0);
  const pb = _semV(b).split(".").map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff) return diff;
  }
  return 0;
}

/** "2026-10-05" (ou ISO completo) -> "05/10/2026". Retorna "" se inválida. */
function _dataBR(valor) {
  if (!valor) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(valor));
  if (m) return m[3] + "/" + m[2] + "/" + m[1];   // sem passar por Date: evita erro de fuso
  return sobre.formatarData(valor, false);
}

function _dia(valor) {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(valor || ""));
  return m ? m[1] : "";
}

function _resolverContainer(container) {
  if (typeof container === "string") return document.querySelector(container);
  return container || null;
}

const _FX_ESTILOS_ID = "fenix-core-estilos";
function _injetarEstilos() {
  if (typeof document === "undefined" || document.getElementById(_FX_ESTILOS_ID)) return;
  const st = document.createElement("style");
  st.id = _FX_ESTILOS_ID;
  st.textContent = [
    ".fx-dash-card{font:inherit;text-align:left;cursor:pointer;background:#fff;color:#020733;border:2px solid transparent;border-radius:12px;padding:14px;min-height:64px;box-shadow:0 1px 4px rgba(2,7,51,.12);transition:border-color .15s,box-shadow .15s}",
    ".fx-dash-card:hover,.fx-dash-card:focus-visible{border-color:#ffcb00;box-shadow:0 2px 8px rgba(2,7,51,.2);outline:none}",
    ".fx-dash-card[aria-expanded=true]{border-color:#ffcb00}",
    ".fx-dash-card[aria-disabled=true]{cursor:default;opacity:.7}",
    ".fx-dash-card[aria-disabled=true]:hover{border-color:transparent;box-shadow:0 1px 4px rgba(2,7,51,.12)}",
    ".fx-dash-item{font:inherit;width:100%;text-align:left;background:#fff;color:#020733;border:1px solid #d9deef;border-radius:10px;padding:12px;min-height:44px;margin:0 0 8px}",
    "button.fx-dash-item{cursor:pointer}",
    "button.fx-dash-item:hover,button.fx-dash-item:focus-visible{border-color:#ffcb00;outline:none}",
    ".fx-btn{font:inherit;cursor:pointer;min-height:44px;padding:10px 16px;border-radius:8px;border:0;background:#0076CE;color:#fff;font-weight:600}",
    ".fx-btn:hover,.fx-btn:focus-visible{background:#ffcb00;color:#020733;outline:none}",
    ".fx-selo{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:12px;color:inherit;opacity:.95;background:none;border:0;padding:0;min-height:0}",
    ".fx-selo b{font-weight:700}",
    "button.fx-selo{cursor:pointer;min-height:44px;padding:0 6px}",
    ".fx-selo-ponto{display:inline-flex;align-items:center;gap:3px;border-radius:10px;padding:1px 7px;background:#ffcb00;color:#041273;font-weight:700}",
    ".fx-selo-ponto.fx-vermelho{background:#c62828;color:#fff}",
    ".fx-selo-msg{font-size:13px;margin:6px 0 0;padding:8px 10px;border-radius:8px;background:#eef1fa;color:#020733;border-left:4px solid #0076CE}",
    ".fx-selo-msg.fx-amarelo{background:#fffbe6;border-left-color:#ffcb00}",
    ".fx-selo-msg.fx-vermelho{background:#fdecec;border-left-color:#c62828}",
    ".fx-aviso-lic{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;font-size:14px;margin:0 0 10px;padding:10px 12px;border-radius:10px;background:#fffbe6;color:#020733;border-left:5px solid #ffcb00}",
    ".fx-aviso-auto{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));font:14px/1.35 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#fffbe6;color:#020733;border-top:4px solid #ffcb00;box-shadow:0 -2px 10px rgba(2,7,51,.18)}",
    ".fx-aviso-auto.fx-vermelho{background:#fdecec;border-top-color:#c62828}",
    ".fx-aviso-auto span{flex:1 1 220px}",
    ".fx-aviso-auto a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;border-radius:8px;background:#0076CE;color:#fff;font-weight:600;text-decoration:none}",
    ".fx-aviso-auto button{min-width:44px;min-height:44px;border:0;border-radius:8px;background:transparent;color:#020733;font-size:24px;cursor:pointer}",
    ".fx-aviso-lic.fx-vermelho{background:#fdecec;border-left-color:#c62828}",
    ".fx-aviso-lic a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:8px;background:#0076CE;color:#fff;font-weight:600;text-decoration:none}",
    ".fx-aviso-lic a:hover,.fx-aviso-lic a:focus-visible{background:#ffcb00;color:#020733;outline:none}",
    ".fx-manual{color:#020733;line-height:1.5}",
    ".fx-manual h1,.fx-manual h2,.fx-manual h3{color:#041273;margin:1.2em 0 .4em}",
    ".fx-manual img{max-width:100%;height:auto;border:1px solid #d9deef;border-radius:8px;margin:8px 0}",
    ".fx-manual code{background:#eef1fa;padding:1px 5px;border-radius:4px}",
    ".fx-manual pre{background:#eef1fa;padding:10px;border-radius:8px;overflow:auto}",
    ".fx-manual blockquote{margin:8px 0;padding:6px 12px;border-left:4px solid #ffcb00;background:#fffbe6}"
  ].join("\n");
  document.head.appendChild(st);
}

// ---- gerador de PDF compartilhado (changelog e manual) ---------------------

function _jsPDF() {
  const J = (typeof window !== "undefined") && ((window.jspdf && window.jspdf.jsPDF) || window.jsPDF);
  if (!J) throw new Error("FenixCore: jsPDF não encontrado. O app deve embutir o jsPDF antes de gerar PDF.");
  return J;
}

/** O jsPDF padrão só tem o alfabeto Latin-1: troca o que ele não desenha. */
function _pdfTexto(s) {
  return String(s == null ? "" : s)
    .replace(/→/g, "->").replace(/←/g, "<-").replace(/[✓✔]/g, "OK").replace(/[✗✘]/g, "X")
    .replace(/[←-⇿☀-➿\u{1F000}-\u{1FFFF}]/gu, "")
    .replace(/[^\x09\x0A\x20-\x7E -ÿ•–—‘’“”…]/g, "?");
}

function _semMarcasMD(s) {
  return String(s == null ? "" : s)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/(^|[^*\w])[*_]([^*_]+)[*_](?![*\w])/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1");
}

function _carregarImagemJPEG(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0);
        resolve({ dados: c.toDataURL("image/jpeg", 0.85), w: c.width, h: c.height });
      } catch (e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function _novoPDF(titulo) {
  const J = _jsPDF();
  const doc = new J({ unit: "mm", format: "a4" });
  const L = 15, LARG = 210 - 2 * L, TOPO = 24, BASE = 285;
  let y = TOPO;
  function novaPagina() { doc.addPage(); y = TOPO; }
  function garantir(h) { if (y + h > BASE) novaPagina(); }
  function texto(txt, { tam = 11, negrito = false, cor = [2, 7, 51], recuo = 0, espaco = 2 } = {}) {
    doc.setFont("helvetica", negrito ? "bold" : "normal");
    doc.setFontSize(tam);
    doc.setTextColor(cor[0], cor[1], cor[2]);
    const linhas = doc.splitTextToSize(_pdfTexto(txt), LARG - recuo);
    const alt = tam * 0.3528 * 1.35;
    linhas.forEach(l => { garantir(alt); doc.text(l, L + recuo, y + tam * 0.3528); y += alt; });
    y += espaco;
  }
  return {
    doc,
    titulo(t) { texto(t, { tam: 20, negrito: true, cor: [4, 18, 115], espaco: 3 }); },
    h2(t) { garantir(14); y += 3; texto(t, { tam: 15, negrito: true, cor: [4, 18, 115], espaco: 2 }); },
    h3(t) { garantir(10); y += 1; texto(t, { tam: 12.5, negrito: true, cor: [0, 118, 206], espaco: 1.5 }); },
    p(t, opc) { texto(t, opc); },
    li(t, marca) { texto((marca || "•") + " " + t, { recuo: 4, espaco: 1 }); },
    espaco(mm) { y += mm; },
    async imagem(src) {
      const im = await _carregarImagemJPEG(src);
      if (!im) return;
      let w = Math.min(LARG, 80);
      let h = w * im.h / im.w;
      if (h > 200) { h = 200; w = h * im.w / im.h; }
      garantir(h + 4);
      doc.addImage(im.dados, "JPEG", L, y, w, h);
      doc.setDrawColor(217, 222, 239); doc.rect(L, y, w, h);
      y += h + 4;
    },
    finalizar(nomeArquivo) {
      const total = doc.getNumberOfPages();
      for (let i = 1; i <= total; i++) {
        doc.setPage(i);
        doc.setFillColor(4, 7, 152); doc.rect(0, 0, 210, 14, "F");
        doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(10);
        doc.text(_pdfTexto("Fênix Soluções Tecnológicas"), L, 9);
        doc.setFont("helvetica", "normal");
        doc.text(_pdfTexto(titulo), 210 - L, 9, { align: "right" });
        doc.setTextColor(110, 116, 150); doc.setFontSize(9);
        doc.text("Página " + i + " de " + total, 210 / 2, 292, { align: "center" });
      }
      doc.save(nomeArquivo);
      return nomeArquivo;
    }
  };
}

// ---- Sobre: métodos novos ---------------------------------------------------

function _normalizarChangelog(changelog) {
  return (Array.isArray(changelog) ? changelog : [])
    .filter(v => v && v.versao != null)
    .map(v => {
      const criada = _dia(v.criadaEm);
      return {
        versao: _semV(v.versao),
        criadaEm: criada,
        modificadaEm: _dia(v.modificadaEm) || criada,
        mudancas: Array.isArray(v.mudancas) ? v.mudancas.map(String) : (v.mudancas ? [String(v.mudancas)] : [])
      };
    })
    .sort((a, b) => _compararVersoes(b.versao, a.versao));
}

Object.assign(sobre, {
  /** Changelog ordenado da versão mais nova para a mais antiga, com as datas normalizadas. */
  ordenarChangelog(changelog) {
    return _normalizarChangelog(changelog);
  },

  /**
   * Data de criação do app (menor "criadaEm") e data da última modificação
   * (maior "modificadaEm") a partir do changelog. Textos já em dd/mm/aaaa.
   */
  datasDoApp(changelog) {
    const lista = _normalizarChangelog(changelog);
    const criadas = lista.map(v => v.criadaEm).filter(Boolean).sort();
    const modificadas = lista.map(v => v.modificadaEm).filter(Boolean).sort();
    const criadoEm = criadas[0] || "";
    const ultimaModificacao = modificadas[modificadas.length - 1] || "";
    return {
      criadoEm, criadoEmTexto: _dataBR(criadoEm),
      ultimaModificacao, ultimaModificacaoTexto: _dataBR(ultimaModificacao)
    };
  },

  /** HTML (já escapado) do Changelog: uma caixa por versão, com as duas datas. */
  changelogHTML(changelog) {
    const lista = _normalizarChangelog(changelog);
    if (!lista.length) return '<p style="color:#020733">Nenhuma versão registrada.</p>';
    return lista.map(v => {
      const itens = v.mudancas.map(m => "<li>" + _esc(m) + "</li>").join("");
      return '<div style="background:#fff;border:1px solid #d9deef;border-radius:10px;padding:12px 14px;margin:0 0 10px;color:#020733">' +
        '<div style="font-weight:700;color:#041273;font-size:16px">v' + _esc(v.versao) + "</div>" +
        '<div style="font-size:13px;color:#555b80;margin:2px 0 6px">Criada em ' + _esc(_dataBR(v.criadaEm) || "—") +
        " · Modificada em " + _esc(_dataBR(v.modificadaEm) || "—") + "</div>" +
        (itens ? '<ul style="margin:0;padding-left:20px;line-height:1.5">' + itens + "</ul>" : "") +
        "</div>";
    }).join("");
  },

  /**
   * Monta a tela Sobre completa dentro de um elemento (ou seletor):
   * versão, acessos, primeiro acesso, última atualização, data de criação do
   * app, data da última modificação, dados da Fênix e o Changelog com botão
   * para baixar em PDF. Não conta acesso (isso é do registrarAcesso).
   * @param {Element|string} container
   * @param {object} opcoes - { nomeApp (obrigatório), titulo, versao, changelog }
   */
  montarTela(container, opcoes = {}) {
    const alvo = _resolverContainer(container);
    if (!alvo) throw new Error("sobre.montarTela: container não encontrado.");
    _injetarEstilos();
    const { nomeApp, titulo, versao, changelog, livro, coreMinimo } = opcoes;
    if (!nomeApp) throw new Error("sobre.montarTela: informe nomeApp.");
    const info = sobre.obter(nomeApp);
    const datas = sobre.datasDoApp(changelog);
    const lista = _normalizarChangelog(changelog);
    const versaoAtual = versao || (lista[0] && lista[0].versao) || (info && info.versao) || "";
    const fatos = [
      ["Versão", versaoAtual ? "v" + _semV(versaoAtual) : "—"],
      ["Acessos", info ? String(info.acessos) : "—"],
      ["Primeiro acesso", info ? info.primeiroAcessoTexto : "—"],
      ["Última atualização", info ? info.ultimaAtualizacaoTexto : "—"],
      ["Criado em", datas.criadoEmTexto || "—"],
      ["Última modificação", datas.ultimaModificacaoTexto || "—"],
      ["Core em uso", "c " + versoes.core],
      ["Livro das Regras", livro ? "l " + _semV(livro) : "—"]
    ];
    alvo.innerHTML =
      '<div style="color:#020733;line-height:1.45">' +
      '<h2 style="color:#041273;margin:0 0 10px">' + _esc(titulo || "Sobre") + "</h2>" +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 14px">' +
      fatos.map(f => '<div style="background:#fff;border-radius:10px;padding:10px 12px;box-shadow:0 1px 4px rgba(2,7,51,.12)">' +
        '<div style="font-size:12px;color:#555b80">' + _esc(f[0]) + '</div><div style="font-weight:700">' + _esc(f[1]) + "</div></div>").join("") +
      "</div>" +
      '<div style="background:#fff;border-radius:10px;padding:10px 12px;margin:0 0 14px;box-shadow:0 1px 4px rgba(2,7,51,.12);font-size:14px">' +
      "<strong>" + _esc(EMPRESA.nome) + "</strong><br>" + _esc(EMPRESA.razaoSocial) + " · CNPJ " + _esc(EMPRESA.cnpjFormatado) +
      "<br>" + _esc(EMPRESA.email) + "</div>" +
      '<div style="margin:0 0 14px" data-fx-selo-sobre></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 8px">' +
      '<h3 style="color:#041273;margin:0">Changelog</h3>' +
      '<button type="button" class="fx-btn" data-fx-changelog-pdf>Baixar Changelog (PDF)</button></div>' +
      sobre.changelogHTML(changelog) + "</div>";
    const slotSelo = alvo.querySelector("[data-fx-selo-sobre]");
    if (slotSelo && versaoAtual) versoes.montarSelo(slotSelo, versaoAtual, { coreMinimo, livro, detalhe: true });
    const btn = alvo.querySelector("[data-fx-changelog-pdf]");
    if (btn) btn.addEventListener("click", () => {
      sobre.baixarChangelogPDF(nomeApp, changelog, { versao: versaoAtual, titulo }).catch(e => {
        console.error("FenixCore.sobre: falha ao gerar o PDF do Changelog:", e);
        alert("Não foi possível gerar o PDF agora. Tente novamente.");
      });
    });
    return alvo;
  },

  /**
   * Baixa o Changelog em PDF (usa o jsPDF que o app já embute).
   * Nome do arquivo: <nomeApp>-changelog-vX.X.pdf
   * @returns {Promise<string>} nome do arquivo gerado
   */
  async baixarChangelogPDF(nomeApp, changelog, opcoes = {}) {
    const lista = _normalizarChangelog(changelog);
    const versao = _semV(opcoes.versao || (lista[0] && lista[0].versao) || "");
    const nomeLegivel = opcoes.titulo || nomeApp;
    const pdf = _novoPDF("Changelog");
    const datas = sobre.datasDoApp(changelog);
    pdf.titulo("Changelog — " + nomeLegivel);
    pdf.p("Criado em " + (datas.criadoEmTexto || "—") + " · Última modificação " + (datas.ultimaModificacaoTexto || "—"), { tam: 10, cor: [85, 91, 128], espaco: 4 });
    lista.forEach(v => {
      pdf.h2("v" + v.versao);
      pdf.p("Criada em " + (_dataBR(v.criadaEm) || "—") + " · Modificada em " + (_dataBR(v.modificadaEm) || "—"), { tam: 10, cor: [85, 91, 128], espaco: 2 });
      v.mudancas.forEach(m => pdf.li(m));
    });
    return pdf.finalizar(nomeApp + "-changelog" + (versao ? "-v" + versao : "") + ".pdf");
  }
});

// ============================================================================
// 16. MANUAL — manual do usuário em MD (consulta no app) e PDF (download)
// ============================================================================
/**
 * Livro das Regras, regra 12. O manual é escrito em Markdown simples e fica
 * dentro do próprio app (texto). Prints entram como imagens em base64:
 *   ![Tela inicial](data:image/jpeg;base64,....)
 * Suportado: títulos (#, ##, ###), parágrafos, listas (- e 1.), **negrito**,
 * *itálico*, `código`, [link](https://...), citação (>), linha (---),
 * bloco de código (```) e imagens (uma por linha).
 *
 * Uso:
 *   FenixCore.manual.montarTela("#areaManual", MANUAL_MD,
 *     { nomeApp: "fenix-meu-app", versao: "1.3", titulo: "Meu App" });
 */

function _mdBlocos(md) {
  const linhas = String(md == null ? "" : md).replace(/\r\n?/g, "\n").split("\n");
  const blocos = [];
  let par = [];
  let lista = null;
  const fechaPar = () => { if (par.length) { blocos.push({ t: "p", texto: par.join(" ") }); par = []; } };
  const fechaLista = () => { if (lista) { blocos.push(lista); lista = null; } };
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i];
    let m;
    if ((m = /^\s*```/.exec(l))) {
      fechaPar(); fechaLista();
      const cod = [];
      i++;
      while (i < linhas.length && !/^\s*```/.test(linhas[i])) { cod.push(linhas[i]); i++; }
      blocos.push({ t: "code", texto: cod.join("\n") });
      continue;
    }
    if (!l.trim()) { fechaPar(); fechaLista(); continue; }
    if ((m = /^(#{1,3})\s+(.*)$/.exec(l))) { fechaPar(); fechaLista(); blocos.push({ t: "h" + m[1].length, texto: m[2].trim() }); continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { fechaPar(); fechaLista(); blocos.push({ t: "hr" }); continue; }
    if ((m = /^\s*!\[([^\]]*)\]\(([^)\s]+)\)\s*$/.exec(l))) { fechaPar(); fechaLista(); blocos.push({ t: "img", alt: m[1], src: m[2] }); continue; }
    if ((m = /^\s*>\s?(.*)$/.exec(l))) { fechaPar(); fechaLista(); blocos.push({ t: "quote", texto: m[1] }); continue; }
    if ((m = /^\s*[-*+]\s+(.*)$/.exec(l))) {
      fechaPar();
      if (!lista || lista.t !== "ul") { fechaLista(); lista = { t: "ul", itens: [] }; }
      lista.itens.push(m[1]); continue;
    }
    if ((m = /^\s*\d+[.)]\s+(.*)$/.exec(l))) {
      fechaPar();
      if (!lista || lista.t !== "ol") { fechaLista(); lista = { t: "ol", itens: [] }; }
      lista.itens.push(m[1]); continue;
    }
    if (lista && /^\s+\S/.test(l)) { lista.itens[lista.itens.length - 1] += " " + l.trim(); continue; }
    fechaLista();
    par.push(l.trim());
  }
  fechaPar(); fechaLista();
  return blocos;
}

function _inlineMD(texto) {
  let s = _esc(texto);
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|#)[^\s)]*)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  s = s.replace(/(\*\*|__)(.+?)\1/g, "<strong>$2</strong>");
  s = s.replace(/(^|[^*\w])[*_]([^*_]+)[*_](?![*\w])/g, "$1<em>$2</em>");
  return s;
}

function _srcImagemSegura(src) {
  return /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(src) || /^https:\/\//i.test(src);
}

const manual = {
  /** Converte o Markdown do manual em HTML seguro (tudo escapado). */
  paraHTML(md) {
    return _mdBlocos(md).map(b => {
      switch (b.t) {
        case "h1": case "h2": case "h3": return "<" + b.t + ">" + _inlineMD(b.texto) + "</" + b.t + ">";
        case "p": return "<p>" + _inlineMD(b.texto) + "</p>";
        case "ul": return "<ul>" + b.itens.map(i => "<li>" + _inlineMD(i) + "</li>").join("") + "</ul>";
        case "ol": return "<ol>" + b.itens.map(i => "<li>" + _inlineMD(i) + "</li>").join("") + "</ol>";
        case "quote": return "<blockquote>" + _inlineMD(b.texto) + "</blockquote>";
        case "code": return "<pre><code>" + _esc(b.texto) + "</code></pre>";
        case "hr": return "<hr>";
        case "img": return _srcImagemSegura(b.src) ? '<img src="' + _esc(b.src) + '" alt="' + _esc(b.alt) + '" loading="lazy">' : "";
        default: return "";
      }
    }).join("\n");
  },

  /**
   * Mostra o manual (somente leitura) dentro de um elemento ou seletor.
   * Se informar nomeApp, mostra também o botão "Baixar manual (PDF)".
   * @param {object} opcoes - { nomeApp, versao, titulo }
   */
  montarTela(container, md, opcoes = {}) {
    const alvo = _resolverContainer(container);
    if (!alvo) throw new Error("manual.montarTela: container não encontrado.");
    _injetarEstilos();
    const barra = opcoes.nomeApp
      ? '<div style="margin:0 0 10px"><button type="button" class="fx-btn" data-fx-manual-pdf>Baixar manual (PDF)</button></div>'
      : "";
    alvo.innerHTML = '<div class="fx-manual">' + barra + manual.paraHTML(md) + "</div>";
    const btn = alvo.querySelector("[data-fx-manual-pdf]");
    if (btn) btn.addEventListener("click", () => {
      manual.baixarPDF(opcoes.nomeApp, opcoes.versao, md, { titulo: opcoes.titulo }).catch(e => {
        console.error("FenixCore.manual: falha ao gerar o PDF:", e);
        alert("Não foi possível gerar o PDF agora. Tente novamente.");
      });
    });
    return alvo;
  },

  /**
   * Gera e baixa o manual em PDF (usa o jsPDF que o app já embute), a partir
   * do mesmo Markdown. Prints em base64 entram no PDF.
   * Nome do arquivo: <nomeApp>-manual-vX.X.pdf
   * @returns {Promise<string>} nome do arquivo gerado
   */
  async baixarPDF(nomeApp, versao, md, opcoes = {}) {
    if (!nomeApp) throw new Error("manual.baixarPDF: informe nomeApp.");
    const v = _semV(versao);
    const pdf = _novoPDF("Manual do usuário" + (v ? " · v" + v : ""));
    if (opcoes.titulo) pdf.titulo(opcoes.titulo);
    for (const b of _mdBlocos(md)) {
      switch (b.t) {
        case "h1": pdf.titulo(_semMarcasMD(b.texto)); break;
        case "h2": pdf.h2(_semMarcasMD(b.texto)); break;
        case "h3": pdf.h3(_semMarcasMD(b.texto)); break;
        case "p": pdf.p(_semMarcasMD(b.texto)); break;
        case "ul": b.itens.forEach(i => pdf.li(_semMarcasMD(i))); pdf.espaco(1); break;
        case "ol": b.itens.forEach((i, n) => pdf.li(_semMarcasMD(i), (n + 1) + ".")); pdf.espaco(1); break;
        case "quote": pdf.p(_semMarcasMD(b.texto), { recuo: 4, cor: [85, 91, 128] }); break;
        case "code": pdf.p(b.texto, { tam: 9.5, recuo: 4 }); break;
        case "img": if (_srcImagemSegura(b.src)) await pdf.imagem(b.src); break;
        default: break;
      }
    }
    return pdf.finalizar(nomeApp + "-manual" + (v ? "-v" + v : "") + ".pdf");
  }
};

// ============================================================================
// 17. DASHBOARD CLICÁVEL — indicadores que expandem os registros que os formam
// ============================================================================
/**
 * Livro das Regras, regra 54. Cada indicador com dados é clicável e expande a
 * lista que o compõe, com o mesmo número do indicador. Indicador zerado não
 * abre e mostra "Nenhum registro". A lista tem botão Fechar, Esc fecha, e o
 * dashboard volta à posição em que estava. Também funciona pelo teclado.
 *
 *   const dash = FenixCore.dashboard.montar("#dash", [
 *     { id: "total",  rotulo: "Total de serviços", registros: servicos },
 *     { id: "andam",  rotulo: "Em andamento", registros: () => servicos.filter(s => s.situacao === "andamento") },
 *     { id: "valor",  rotulo: "A receber", moeda: true, valor: 1234.5, registros: lancamentos }
 *   ], {
 *     rotuloRegistro:  s => s.cliente,            // linha principal (texto simples)
 *     detalheRegistro: s => s.situacao,           // linha secundária (opcional)
 *     aoAbrirRegistro: (s, indicador) => abrirDetalhe(s.id)   // redireciona ao detalhe
 *   });
 *   // gráficos: ao clicar numa fatia/barra, abra os registros dela:
 *   // dash.abrirLista("Interrompidos (3)", registrosDaFatia);
 *   // depois de mudar os dados: dash.atualizar();
 *
 * Cada indicador aceita: id, rotulo, registros (lista ou função que devolve a
 * lista), valor (padrão = quantidade de registros), moeda (formata em R$),
 * rotuloRegistro, detalheRegistro e aoAbrirRegistro (sobrepõem os de "opcoes").
 */

function _formatarMoedaBR(n) {
  const num = Number(n);
  if (!isFinite(num)) return String(n);
  return "R$ " + num.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const dashboard = {
  montar(container, indicadores, opcoes = {}) {
    const raiz = _resolverContainer(container);
    if (!raiz) throw new Error("dashboard.montar: container não encontrado.");
    _injetarEstilos();
    let lista = Array.isArray(indicadores) ? indicadores : [];
    let abertoId = null;       // id do indicador aberto, ou "__lista" para lista avulsa
    let posicao = 0;

    const registrosDe = ind => {
      try {
        const r = typeof ind.registros === "function" ? ind.registros() : ind.registros;
        return Array.isArray(r) ? r : [];
      } catch (e) { console.error("FenixCore.dashboard: erro em registros de", ind.id, e); return []; }
    };

    const grade = document.createElement("div");
    grade.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;";
    const painel = document.createElement("div");
    painel.style.cssText = "margin-top:12px;display:none;";
    painel.setAttribute("role", "region");
    raiz.textContent = "";
    raiz.append(grade, painel);

    function fechar() {
      if (abertoId === null) return;
      abertoId = null;
      painel.style.display = "none";
      painel.textContent = "";
      grade.querySelectorAll(".fx-dash-card").forEach(b => b.setAttribute("aria-expanded", "false"));
      window.scrollTo(0, posicao);
    }

    function mostrarLista(id, titulo, registros, cfg) {
      if (abertoId === null) posicao = window.scrollY || 0;
      abertoId = id;
      grade.querySelectorAll(".fx-dash-card").forEach(b => b.setAttribute("aria-expanded", String(b.dataset.id === id)));
      painel.textContent = "";
      painel.style.display = "block";
      painel.setAttribute("aria-label", titulo);
      const topo = document.createElement("div");
      topo.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 8px;";
      const h = document.createElement("strong");
      h.style.cssText = "color:#041273;font-size:16px;";
      h.textContent = titulo;
      const bFechar = document.createElement("button");
      bFechar.type = "button"; bFechar.className = "fx-btn"; bFechar.textContent = "Fechar";
      bFechar.addEventListener("click", fechar);
      topo.append(h, bFechar);
      painel.appendChild(topo);
      const rot = cfg.rotuloRegistro || (r => (r && (r.nome || r.titulo || r.descricao || r.id)) || String(r));
      registros.forEach(reg => {
        const clicavel = typeof cfg.aoAbrirRegistro === "function";
        const el = document.createElement(clicavel ? "button" : "div");
        if (clicavel) el.type = "button";
        el.className = "fx-dash-item";
        const l1 = document.createElement("div");
        l1.style.fontWeight = "600";
        l1.textContent = String(rot(reg));
        el.appendChild(l1);
        if (typeof cfg.detalheRegistro === "function") {
          const d = cfg.detalheRegistro(reg);
          if (d) {
            const l2 = document.createElement("div");
            l2.style.cssText = "font-size:13px;color:#555b80;";
            l2.textContent = String(d);
            el.appendChild(l2);
          }
        }
        if (clicavel) el.addEventListener("click", () => cfg.aoAbrirRegistro(reg, cfg.indicador || null));
        painel.appendChild(el);
      });
      painel.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    function abrir(id) {
      const ind = lista.find(i => i.id === id);
      if (!ind) return false;
      const regs = registrosDe(ind);
      if (!regs.length) return false;
      if (abertoId === id) { fechar(); return true; }
      mostrarLista(id, ind.rotulo + " (" + regs.length + ")", regs, {
        rotuloRegistro: ind.rotuloRegistro || opcoes.rotuloRegistro,
        detalheRegistro: ind.detalheRegistro || opcoes.detalheRegistro,
        aoAbrirRegistro: ind.aoAbrirRegistro || opcoes.aoAbrirRegistro,
        indicador: ind
      });
      return true;
    }

    function desenhar() {
      grade.textContent = "";
      lista.forEach(ind => {
        const regs = registrosDe(ind);
        const temDados = regs.length > 0;
        let valor = ind.valor !== undefined ? ind.valor : regs.length;
        if (typeof ind.valor === "number" && !ind.moeda && ind.valor !== regs.length) {
          console.warn("FenixCore.dashboard: o valor de '" + ind.rotulo + "' (" + ind.valor + ") difere da quantidade de registros (" + regs.length + ").");
        }
        const texto = ind.moeda ? _formatarMoedaBR(valor) : String(valor);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "fx-dash-card";
        b.dataset.id = ind.id;
        b.setAttribute("aria-expanded", "false");
        if (!temDados) b.setAttribute("aria-disabled", "true");
        const r = document.createElement("div");
        r.style.cssText = "font-size:13px;color:#555b80;";
        r.textContent = ind.rotulo;
        const v = document.createElement("div");
        v.style.cssText = "font-size:26px;font-weight:700;color:#041273;";
        v.textContent = texto;
        b.append(r, v);
        if (!temDados) {
          const n = document.createElement("div");
          n.style.cssText = "font-size:12px;color:#555b80;";
          n.textContent = "Nenhum registro";
          b.appendChild(n);
        }
        b.addEventListener("click", () => { if (temDados) abrir(ind.id); });
        grade.appendChild(b);
      });
      if (abertoId && abertoId !== "__lista") {
        const aindaAberto = abertoId;
        abertoId = null;
        if (!abrir(aindaAberto)) { painel.style.display = "none"; painel.textContent = ""; }
      }
    }

    raiz.addEventListener("keydown", ev => { if (ev.key === "Escape") fechar(); });
    desenhar();

    return {
      abrir,
      fechar,
      /** Abre uma lista avulsa (ex.: fatia de um gráfico), no mesmo painel. */
      abrirLista(titulo, registros, cfg = {}) {
        mostrarLista("__lista", titulo, Array.isArray(registros) ? registros : [], {
          rotuloRegistro: cfg.rotuloRegistro || opcoes.rotuloRegistro,
          detalheRegistro: cfg.detalheRegistro || opcoes.detalheRegistro,
          aoAbrirRegistro: cfg.aoAbrirRegistro || opcoes.aoAbrirRegistro
        });
      },
      /** Redesenha com os dados atuais (e com novos indicadores, se informados). */
      atualizar(novos) {
        if (Array.isArray(novos)) lista = novos;
        desenhar();
      }
    };
  }
};

// ============================================================================
// 18. CNPJ COMPLETO — consulta do CNPJ com endereço completado pelo CEP
// ============================================================================
/**
 * Livro das Regras, regra 35. Métodos NOVOS (nada existente foi alterado):
 *
 *   FenixCore.pessoas.consultarCNPJ(cnpj)
 *     Consulta o CNPJ (BrasilAPI, o mesmo de buscarNaReceita) e devolve o
 *     mesmo objeto, com Razão Social, Endereço (logradouro), Número, Bairro,
 *     CEP, Cidade e UF em dados.endereco. Se a API do CNPJ trouxer só o CEP
 *     (sem logradouro, bairro, cidade ou UF), complementa sozinha pela
 *     BrasilAPI (consulta de CEP), sem o usuário redigitar nada. Só preenche
 *     o que faltou: o que veio do CNPJ nunca é sobrescrito.
 *     Campos extras no retorno:
 *       origemEndereco:  "receita" | "receita+brasilapi-cep"
 *       enderecoCompleto: true se logradouro, bairro, cidade e UF vieram
 *     Retorna null se o CNPJ não for encontrado; lança erro se for inválido.
 *     Não lê nem grava no Firestore (funciona com o banco desligado).
 *
 *   FenixCore.localidades.buscarPorCEPBrasilAPI(cep)
 *     Consulta o CEP na BrasilAPI e devolve { cep, logradouro, bairro,
 *     cidade, uf, origem: "brasilapi-cep" }, ou null se não achar. Também
 *     não usa o Firestore.
 *
 * Exemplo:
 *   try {
 *     const d = await FenixCore.pessoas.consultarCNPJ(cnpjDigitado);
 *     if (d) { razao.value = d.razaoSocial; rua.value = d.endereco.logradouro; ... }
 *     if (d && !d.enderecoCompleto) { // deixe os campos editáveis para conferir }
 *   } catch (e) { // CNPJ inválido ou sem internet }
 */

const _SO_TIPO_LOGRADOURO = /^(RUA|AVENIDA|AV|TRAVESSA|TV|PRAÇA|PRACA|ALAMEDA|RODOVIA|ESTRADA|LARGO|VIA|LOTEAMENTO|QUADRA|CONJUNTO|BECO|VIELA)\.?$/i;

Object.assign(localidades, {
  async buscarPorCEPBrasilAPI(cep) {
    const cepLimpo = limparDocumento(cep);
    if (cepLimpo.length !== 8) throw new Error("CEP inválido: " + cep);
    const resp = await fetch(`https://brasilapi.com.br/api/cep/v2/${cepLimpo}`);
    if (!resp.ok) return null;                 // CEP não encontrado ou API indisponível
    const dados = await resp.json();
    if (!dados || dados.errors || dados.type === "service_error") return null;
    return {
      cep: cepLimpo,
      logradouro: formatarTitulo(dados.street || ""),
      bairro: formatarTitulo(dados.neighborhood || ""),
      cidade: formatarTitulo(dados.city || ""),
      uf: (dados.state || "").toString().trim().toUpperCase(),
      origem: "brasilapi-cep"
    };
  },

  /**
   * Igual ao buscarPorCEP (ViaCEP), mas NÃO usa o Firestore: não cria cidade nem
   * registra bairro. Use enquanto o banco do app estiver desligado.
   * Devolve { cep, logradouro, bairro, cidade, uf, codigoIBGE, origem:"cep-sem-banco" }
   * ou null se o CEP não existir.
   */
  async buscarPorCEPSemBanco(cep) {
    const cepLimpo = limparDocumento(cep);
    if (cepLimpo.length !== 8) throw new Error("CEP inválido: " + cep);
    const resp = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
    if (!resp.ok) return null;
    const dados = await resp.json();
    if (!dados || dados.erro) return null;
    return {
      cep: cepLimpo,
      logradouro: formatarTitulo(dados.logradouro),
      bairro: formatarTitulo(dados.bairro),
      cidade: formatarTitulo(dados.localidade),
      uf: (dados.uf || "").toString().trim().toUpperCase(),
      codigoIBGE: dados.ibge || null,
      origem: "cep-sem-banco"
    };
  }
});

Object.assign(pessoas, {
  async consultarCNPJ(cnpj) {
    const dados = await pessoas.buscarNaReceita(cnpj);   // lança erro se inválido; null se não achou
    if (!dados) return null;
    const e = dados.endereco;
    // O CNPJ às vezes traz só o tipo ("RUA") sem o nome: conta como logradouro ausente.
    if (_SO_TIPO_LOGRADOURO.test((e.logradouro || "").trim())) e.logradouro = "";
    const falta = () => !e.logradouro || !e.bairro || !e.cidade || !e.uf;
    dados.origemEndereco = "receita";
    const cepLimpo = limparDocumento(e.cep);
    if (falta() && cepLimpo.length === 8) {
      try {
        const c = await localidades.buscarPorCEPBrasilAPI(cepLimpo);
        if (c) {
          if (!e.logradouro) e.logradouro = c.logradouro;
          if (!e.bairro) e.bairro = c.bairro;
          if (!e.cidade) e.cidade = c.cidade;
          if (!e.uf) e.uf = c.uf;
          dados.origemEndereco = "receita+brasilapi-cep";
        }
      } catch (err) {
        console.warn("FenixCore.pessoas.consultarCNPJ: não foi possível completar o endereço pelo CEP:", err);
      }
    }
    dados.enderecoCompleto = !falta();
    return dados;
  }
});

// ============================================================================
// MÁSCARAS AUTOMÁTICAS (v3.9) — formatam o campo enquanto o usuário digita
// ============================================================================
/**
 * Uso mais simples: no HTML, marque o campo com data-mask e chame uma vez
 * FenixCore.mascaras.auto() depois do carregamento do core:
 *
 *   <input data-mask="cpfcnpj">   <input data-mask="moeda">   <input data-mask="telefone">
 *
 * Tipos (v6.7 acrescentou mais 24, com mascaras.validar; veja o bloco "MAIS MÁSCARAS" abaixo): cpfcnpj (até 11 dígitos é CPF; passou de 11 vira CNPJ), cpf, cnpj,
 * cep, telefone (fixo ou celular), moeda, percentual, data, hora, placa,
 * ip, mac, numero, ie (com data-mask-uf="SE"), rg, uf. Campos que aparecerem depois na tela também são cobertos.
 *
 * Moeda: 1 -> R$ 1 | 10 -> R$ 1,0 | 100 -> R$ 1,00 | 1000 -> R$ 10,00 |
 * 10000 -> R$ 100,00 | 100000 -> R$ 1.000,00. Começando com zero:
 * 01 -> R$ 0,1 | 010 -> R$ 0,10.
 *
 * Funções (todas devolvem texto, sem tocar na tela):
 *   mascaras.cpf / cnpj / cpfCnpj / cep / telefone / moeda / percentual /
 *   data / hora / placa / ip / mac / numero (valor)
 *   mascaras.moedaParaNumero("R$ 1.234,56") -> 1234.56
 *   mascaras.numeroParaMoeda(1234.56)       -> "R$ 1.234,56"
 *   mascaras.dataParaISO("25/12/2026")      -> "2026-12-25" (ou null se inválida)
 *   mascaras.valorLimpo(tipo, texto)        -> o valor para guardar (só dígitos,
 *                                              número, data ISO...)
 *   mascaras.aplicar(input, tipo)           -> liga a máscara a um campo
 *   mascaras.definirValor(input, valor)     -> põe um valor já mascarado no campo
 *   mascaras.auto(raiz)                     -> liga todos os [data-mask]
 */
const _soDigitos = v => String(v == null ? "" : v).replace(/\D/g, "");

function _moedaBase(v, prefixo, sufixo, maxDigitos) {
  // Regra: sem zero na frente, 1 dígito = "1"; 2 = "1,0"; 3 em diante, os dois
  // últimos são decimais ("1,00", "10,00", "1.000,00"). Com zero na frente,
  // os dígitos seguintes são os decimais ("0,1", "0,10").
  const d = _soDigitos(v).slice(0, maxDigitos);
  if (!d) return "";
  const milhar = x => x.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  let r;
  if (d[0] === "0") {
    const resto = d.slice(1);
    if (resto.length <= 2) r = resto ? "0," + resto : "0";
    else {
      const sem = resto.replace(/^0+/, "").padStart(3, "0");
      r = milhar(sem.slice(0, -2)) + "," + sem.slice(-2);
    }
  } else if (d.length === 1) r = d;
  else if (d.length === 2) r = d[0] + "," + d[1];
  else r = milhar(d.slice(0, -2)) + "," + d.slice(-2);
  return prefixo + r + sufixo;
}
function _textoParaNumero(texto) {
  const t = String(texto == null ? "" : texto).replace(/[^\d,]/g, "").replace(",", ".");
  return t === "" || t === "." ? null : Number(t);
}
function _numeroParaTexto(n) {
  const cent = Math.round(Math.abs(Number(n)) * 100);
  const sem = String(cent).padStart(3, "0");
  return sem.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + sem.slice(-2);
}

const mascaras = {
  tipos: ["cpfcnpj", "cpf", "cnpj", "cep", "telefone", "moeda", "percentual", "data", "hora", "placa", "ip", "mac", "numero", "ie", "rg", "uf"],

  cpf(v) {
    const d = _soDigitos(v).slice(0, 11);
    let r = d.slice(0, 3);
    if (d.length > 3) r += "." + d.slice(3, 6);
    if (d.length > 6) r += "." + d.slice(6, 9);
    if (d.length > 9) r += "-" + d.slice(9, 11);
    return r;
  },
  cnpj(v) {
    const d = _soDigitos(v).slice(0, 14);
    let r = d.slice(0, 2);
    if (d.length > 2) r += "." + d.slice(2, 5);
    if (d.length > 5) r += "." + d.slice(5, 8);
    if (d.length > 8) r += "/" + d.slice(8, 12);
    if (d.length > 12) r += "-" + d.slice(12, 14);
    return r;
  },
  cpfCnpj(v) {
    const d = _soDigitos(v);
    return d.length > 11 ? mascaras.cnpj(d) : mascaras.cpf(d);
  },
  cep(v) {
    const d = _soDigitos(v).slice(0, 8);
    return d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d;
  },
  telefone(v) {
    const d = _soDigitos(v).slice(0, 11);
    if (!d) return "";
    let r = "(" + d.slice(0, 2);
    if (d.length <= 2) return r;
    r += ") ";
    const resto = d.slice(2);
    if (resto[0] === "9") { // celular: (79) 9 9968-0880
      r += resto[0];
      if (resto.length > 1) r += " " + resto.slice(1, 5);
      if (resto.length > 5) r += "-" + resto.slice(5, 9);
    } else {               // fixo: (79) 3222-1234
      r += resto.slice(0, 4);
      if (resto.length > 4) r += "-" + resto.slice(4, 8);
    }
    return r;
  },
  moeda(v) { return _moedaBase(v, "R$ ", "", 15); },
  percentual(v) { return _moedaBase(v, "", "%", 7); },
  data(v) {
    const d = _soDigitos(v).slice(0, 8);
    let r = d.slice(0, 2);
    if (d.length > 2) r += "/" + d.slice(2, 4);
    if (d.length > 4) r += "/" + d.slice(4, 8);
    return r;
  },
  hora(v) {
    const d = _soDigitos(v).slice(0, 4);
    return d.length > 2 ? d.slice(0, 2) + ":" + d.slice(2) : d;
  },
  placa(v) {
    const c = String(v == null ? "" : v).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
    return c.length > 3 ? c.slice(0, 3) + "-" + c.slice(3) : c;
  },
  ip(v) {
    const partes = [];
    String(v == null ? "" : v).replace(/[^\d.]/g, "").split(".").forEach(p => {
      while (p.length > 3) { partes.push(p.slice(0, 3)); p = p.slice(3); }
      partes.push(p);
    });
    return partes.slice(0, 4).map(p => (p !== "" && Number(p) > 255 ? "255" : p)).join(".");
  },
  mac(v) {
    const h = String(v == null ? "" : v).toUpperCase().replace(/[^0-9A-F]/g, "").slice(0, 12);
    return h.replace(/(.{2})(?=.)/g, "$1:");
  },
  numero(v) { return _soDigitos(v); },

  moedaParaNumero(texto) { return _textoParaNumero(texto); },
  numeroParaMoeda(n) {
    if (n == null || n === "" || isNaN(Number(n))) return "";
    return "R$ " + _numeroParaTexto(n);
  },
  // Inscrição estadual. SE (00000000-0), BA (000000-00 ou 0000000-00) e SP
  // (000.000.000.000) têm formato próprio; as demais UFs ficam só com os
  // dígitos. "ISENTO" é aceito. Informe a UF (SE, BA, SP...) para o formato.
  ie(v, uf) {
    const txt = String(v == null ? "" : v).toUpperCase();
    if (/^[A-Z]/.test(txt)) return "ISENTO".startsWith(txt.replace(/[^A-Z]/g, "")) ? txt.replace(/[^A-Z]/g, "").slice(0, 6) : "";
    const d = _soDigitos(txt);
    switch (String(uf || "").toUpperCase()) {
      case "SE": { const x = d.slice(0, 9); return x.length > 8 ? x.slice(0, 8) + "-" + x.slice(8) : x; }
      case "BA": { const x = d.slice(0, 9); const k = x.length > 8 ? 7 : 6; return x.length > k ? x.slice(0, k) + "-" + x.slice(k) : x; }
      case "SP": { const x = d.slice(0, 12); return x.replace(/^(\d{3})(\d{1,3})?(\d{1,3})?(\d{1,3})?$/, (m, a, b, c, e) => [a, b, c, e].filter(Boolean).join(".")); }
      default: return d.slice(0, 14);
    }
  },
  // RG no formato 00.000.000-0 (o último caractere pode ser X). Maiúsculo.
  rg(v) {
    let c = "";
    for (const ch of String(v == null ? "" : v).toUpperCase()) {
      if (/\d/.test(ch) && c.length < 9) c += ch;
      else if (ch === "X" && c.length === 8) c += ch;
    }
    let r = c.slice(0, 2);
    if (c.length > 2) r += "." + c.slice(2, 5);
    if (c.length > 5) r += "." + c.slice(5, 8);
    if (c.length > 8) r += "-" + c.slice(8, 9);
    return r;
  },
  uf(v) { return String(v == null ? "" : v).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2); },
  dataParaISO(texto) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(texto || ""));
    if (!m) return null;
    const dia = +m[1], mes = +m[2], ano = +m[3];
    const dt = new Date(ano, mes - 1, dia);
    if (dt.getFullYear() !== ano || dt.getMonth() !== mes - 1 || dt.getDate() !== dia) return null;
    return m[3] + "-" + m[2] + "-" + m[1];
  },
  valorLimpo(tipo, texto) {
    switch (_normalizarTipoMascara(tipo)) {
      case "moeda": return mascaras.moedaParaNumero(texto);
      case "percentual": return mascaras.moedaParaNumero(texto);
      case "data": return mascaras.dataParaISO(texto);
      case "hora": { const m = /^(\d{2}):(\d{2})$/.exec(String(texto || "")); return m && +m[1] < 24 && +m[2] < 60 ? texto : null; }
      case "placa": return String(texto || "").replace(/-/g, "");
      case "rg": return String(texto || "").toUpperCase().replace(/[^0-9X]/g, "");
      case "ip": case "mac": return String(texto || "");
      // v6.7: tipos novos
      case "email": return String(texto || "").trim().toLowerCase();
      case "pix": return String(texto || "").trim();
      case "isbn": case "issn": case "chassi": case "cnpjalfa": case "cpfcnpjalfa": return _alnum(texto);
      case "latitude": case "longitude": { const n = Number(String(texto || "").replace(",", ".")); return String(texto || "").trim() === "" || !isFinite(n) ? null : n; }
      case "duracao": { const m = /^(\d+):(\d{2}):(\d{2})$/.exec(String(texto || "")); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null; }
      case "mesano": { const m = /^(\d{2})\/(\d{4})$/.exec(String(texto || "")); return m ? m[2] + "-" + m[1] : null; }
      case "validadecartao": { const m = /^(\d{2})\/(\d{2})$/.exec(String(texto || "")); return m ? "20" + m[2] + "-" + m[1] : null; }
      default: return _soDigitos(texto);
    }
  },

  aplicar(input, tipo, opcoes) {
    const t = _normalizarTipoMascara(tipo);
    const base = t === "cpfcnpj" ? mascaras.cpfCnpj : mascaras[t];
    const fn = t === "ie" ? (x => mascaras.ie(x, input.getAttribute("data-mask-uf"))) : base;
    if (!input || !fn || !mascaras.tipos.includes(t)) return null;
    if (input._fenixMascara === t) return input;
    input._fenixMascara = t;
    const numerico = ["cpfcnpj", "cpf", "cnpj", "cep", "telefone", "moeda", "percentual", "data", "hora", "numero"].includes(t);
    input.setAttribute("inputmode", t === "ip" || t === "latitude" || t === "longitude" ? "decimal" : (numerico || _MASCARA_NUM.includes(t)) ? "numeric" : t === "email" ? "email" : "text");
    input.setAttribute("maxlength", String({ cpfcnpj: 18, cpf: 14, cnpj: 18, cep: 9, telefone: 16, moeda: 24, percentual: 11, data: 10, hora: 5, placa: 8, ip: 15, mac: 17, numero: 20, ie: 18, rg: 12, uf: 2 }[t] || _MASCARA_MAX[t]));
    if (t === "ip") input.setAttribute("autocomplete", "off");
    const fimDoTexto = t === "moeda" || t === "percentual";
    input.addEventListener("input", () => {
      const antes = input.value;
      const pos = input.selectionStart == null ? antes.length : input.selectionStart;
      const sig = (antes.slice(0, pos).match(/[0-9A-Za-z]/g) || []).length;
      const novo = fn(antes);
      if (novo === antes) return;
      input.value = novo;
      let p = novo.length;
      if (!fimDoTexto && pos < antes.length) {
        let cont = 0; p = 0;
        while (p < novo.length && cont < sig) { if (/[0-9A-Za-z]/.test(novo[p])) cont++; p++; }
      }
      try { input.setSelectionRange(p, p); } catch (e) { /* tipos sem seleção */ }
    });
    if (input.value) {
      const ini = input.value;
      if (!(fimDoTexto && !ini.includes(","))) input.value = fn(ini);
    }
    return input;
  },
  definirValor(input, valor) {
    const t = input && input._fenixMascara;
    if (!t) { if (input) input.value = valor == null ? "" : valor; return input; }
    if (t === "moeda") input.value = typeof valor === "number" ? mascaras.numeroParaMoeda(valor) : mascaras.moeda(valor);
    else if (t === "percentual") input.value = typeof valor === "number" ? _numeroParaTexto(valor) + "%" : mascaras.percentual(valor);
    else if (t === "ie") input.value = mascaras.ie(valor, input.getAttribute("data-mask-uf"));
    else input.value = (t === "cpfcnpj" ? mascaras.cpfCnpj : mascaras[t])(valor);
    return input;
  },
  auto(raiz) {
    if (typeof document === "undefined") return 0;
    const ligar = el => el.getAttribute && mascaras.aplicar(el, el.getAttribute("data-mask"));
    const r = raiz || document;
    let n = 0;
    r.querySelectorAll("[data-mask]").forEach(el => { if (ligar(el)) n++; });
    if (!mascaras._obs && typeof MutationObserver !== "undefined") {
      mascaras._obs = new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(nd => {
        if (nd.nodeType !== 1) return;
        if (nd.matches && nd.matches("[data-mask]")) ligar(nd);
        if (nd.querySelectorAll) nd.querySelectorAll("[data-mask]").forEach(ligar);
      })));
      mascaras._obs.observe(document.documentElement, { childList: true, subtree: true });
    }
    return n;
  }
};
// ----------------------------------------------------------------------------
// v6.7 — MAIS MÁSCARAS E VALIDADORES (só acréscimos ao objeto `mascaras`)
// ----------------------------------------------------------------------------
/**
 * Novos tipos (data-mask="..."): pis, titulo (título de eleitor), cnh, cns (cartão do SUS),
 * pix, nfe (chave de 44 dígitos), boleto (linha digitável 47 ou 48), cartao, validadecartao,
 * imei, ean (código de barras GTIN 8/12/13/14), isbn (10 ou 13), issn, ncm, cfop, chassi,
 * renavam, cnpjalfa e cpfcnpjalfa (CNPJ alfanumérico), email, latitude, longitude,
 * duracao (hh:mm:ss) e mesano (MM/AAAA).
 *
 * mascaras.validar(tipo, valor) -> true/false: confere formato e, onde existe, o dígito
 * verificador (cpf, cnpj, cnpjalfa, pis, titulo, cnh, cns, nfe, boleto, cartao, imei, ean,
 * isbn, issn, renavam). Vazio é false: trate "campo opcional" no app. Também vale para os
 * tipos antigos (cep, telefone, data, hora, placa, ip, mac, uf...).
 * mascaras.isbn10para13(v) e mascaras.isbn13para10(v) convertem entre os dois formatos.
 * mascaras.pixTipo(v) -> "email" | "evp" | "telefone" | "cpf" | "cnpj" | "cpf_ou_telefone" | null.
 * Limites honestos: ISBN só separa prefixo e grupo (a divisão editora/título depende de tabela
 * oficial); título e CNH seguem o algoritmo publicado, mas o dígito não prova que o documento
 * existe; chassi confere só tamanho e letras proibidas (I, O, Q).
 */
const _alnum = v => String(v == null ? "" : v).toUpperCase().replace(/[^0-9A-Z]/g, "");
const _digs = v => _soDigitos(v);
function _luhn(d) {
  let s = 0, dobra = false;
  for (let i = d.length - 1; i >= 0; i--) { let n = +d[i]; if (dobra) { n *= 2; if (n > 9) n -= 9; } s += n; dobra = !dobra; }
  return d.length > 0 && s % 10 === 0;
}
function _mod10(d) { // dígito verificador de boleto (pesos 2,1 da direita para a esquerda)
  let s = 0, p = 2;
  for (let i = d.length - 1; i >= 0; i--) { let n = +d[i] * p; if (n > 9) n = Math.floor(n / 10) + (n % 10); s += n; p = p === 2 ? 1 : 2; }
  const r = s % 10; return r === 0 ? 0 : 10 - r;
}
function _mod11Pesos2a9(d) { // pesos 2..9 da direita para a esquerda; devolve o resto da soma
  let s = 0, p = 2;
  for (let i = d.length - 1; i >= 0; i--) { s += +d[i] * p; p = p === 9 ? 2 : p + 1; }
  return s;
}
function _soma(d, pesos) { let s = 0; for (let i = 0; i < pesos.length; i++) s += +d[i] * pesos[i]; return s; }
const _UF_COD = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
function _grupoIsbn(d) { // tamanho do "grupo de registro" (país/idioma): aproximação documentada
  if (!d) return 0;
  if ("012345".includes(d[0]) || d[0] === "7") return 1;
  if (d.slice(0, 2) === "65" || d[0] === "8") return 2;
  return 3;
}
function _isbnTexto(v) {
  const c = _alnum(v);
  const treze = /^97[89]/.test(c) || c.replace(/X/g, "").length > 10 || (c.length > 10);
  if (treze) {
    const d = c.replace(/[^0-9]/g, "").slice(0, 13);
    const partes = [d.slice(0, 3)];
    const g = _grupoIsbn(d.slice(3));
    if (d.length > 3) partes.push(d.slice(3, 3 + g));
    if (d.length > 3 + g) {
      const resto = d.slice(3 + g);
      if (d.length === 13) { partes.push(resto.slice(0, -1)); partes.push(resto.slice(-1)); } else partes.push(resto);
    }
    return partes.filter(x => x !== "").join("-");
  }
  let d = "";
  for (const ch of c) { if (/\d/.test(ch) && d.length < 10) d += ch; else if (ch === "X" && d.length === 9) d += ch; }
  const g = _grupoIsbn(d);
  const partes = [d.slice(0, g)];
  if (d.length > g) {
    const resto = d.slice(g);
    if (d.length === 10) { partes.push(resto.slice(0, -1)); partes.push(resto.slice(-1)); } else partes.push(resto);
  }
  return partes.filter(x => x !== "").join("-");
}
function _isbnLimpo(v) { return _alnum(v).replace(/X(?=.)/g, ""); }
function _isbn10ok(c) {
  if (!/^[0-9]{9}[0-9X]$/.test(c)) return false;
  let s = 0; for (let i = 0; i < 10; i++) s += (c[i] === "X" ? 10 : +c[i]) * (10 - i);
  return s % 11 === 0;
}
function _isbn13ok(c) {
  if (!/^97[89][0-9]{10}$/.test(c)) return false;
  let s = 0; for (let i = 0; i < 13; i++) s += +c[i] * (i % 2 ? 3 : 1);
  return s % 10 === 0;
}
function _cnpjAlfaOk(c) {
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || /^(.)\1{13}$/.test(c)) return false;
  const val = ch => ch.charCodeAt(0) - 48;
  const dv = (base, pesos) => { let s = 0; for (let i = 0; i < pesos.length; i++) s += val(base[i]) * pesos[i]; const r = s % 11; return r < 2 ? 0 : 11 - r; };
  const d1 = dv(c.slice(0, 12), [5,4,3,2,9,8,7,6,5,4,3,2]);
  const d2 = dv(c.slice(0, 12) + d1, [6,5,4,3,2,9,8,7,6,5,4,3,2]);
  return d1 === +c[12] && d2 === +c[13];
}
function _grupos(d, n) { return d.replace(new RegExp("(.{" + n + "})(?=.)", "g"), "$1 "); }
function _hms(v, max, comSeg) {
  const d = _digs(v).slice(0, comSeg ? 6 : 4);
  if (!d) return "";
  const cortar = (x) => x.length === 2 && +x > 59 ? "59" : x;
  if (comSeg) {
    let r = d.slice(0, 2);
    if (d.length > 2) r += ":" + cortar(d.slice(2, 4));
    if (d.length > 4) r += ":" + cortar(d.slice(4, 6));
    return r;
  }
  return d;
}
Object.assign(mascaras, {
  pis(v) { const d = _digs(v).slice(0, 11); let r = d.slice(0, 3); if (d.length > 3) r += "." + d.slice(3, 8); if (d.length > 8) r += "." + d.slice(8, 10); if (d.length > 10) r += "-" + d.slice(10); return r; },
  titulo(v) { return _grupos(_digs(v).slice(0, 12), 4); },
  cnh(v) { return _digs(v).slice(0, 11); },
  cns(v) { const d = _digs(v).slice(0, 15); let r = d.slice(0, 3); if (d.length > 3) r += " " + d.slice(3, 7); if (d.length > 7) r += " " + d.slice(7, 11); if (d.length > 11) r += " " + d.slice(11); return r; },
  cartao(v) {
    const d = _digs(v).slice(0, 19);
    if (/^3[47]/.test(d)) { const a = d.slice(0, 15); return [a.slice(0, 4), a.slice(4, 10), a.slice(10)].filter(Boolean).join(" "); }
    return _grupos(d, 4);
  },
  validadecartao(v) { const d = _digs(v).slice(0, 4); let m = d.slice(0, 2); if (m.length === 2 && +m > 12) m = "12"; if (m.length === 1 && +m > 1) m = "0" + m; const r = m + d.slice(m.length > 2 ? 2 : (d.length > 2 ? 2 : m.length)); return r.length > 2 ? r.slice(0, 2) + "/" + r.slice(2) : r; },
  imei(v) { const d = _digs(v).slice(0, 15); let r = d.slice(0, 2); if (d.length > 2) r += "-" + d.slice(2, 8); if (d.length > 8) r += "-" + d.slice(8, 14); if (d.length > 14) r += "-" + d.slice(14); return r; },
  ean(v) { return _digs(v).slice(0, 14); },
  nfe(v) { return _grupos(_digs(v).slice(0, 44), 4); },
  boleto(v) {
    const d = _digs(v).slice(0, 48);
    if (d[0] === "8") return d.replace(/(.{11})(.)(?=.)/g, "$1-$2 ").replace(/(\d{11})(\d)$/, "$1-$2");
    const p = [d.slice(0, 5) + (d.length > 5 ? "." + d.slice(5, 10) : ""), d.length > 10 ? d.slice(10, 15) + (d.length > 15 ? "." + d.slice(15, 21) : "") : "", d.length > 21 ? d.slice(21, 26) + (d.length > 26 ? "." + d.slice(26, 32) : "") : "", d.length > 32 ? d.slice(32, 33) : "", d.length > 33 ? d.slice(33, 47) : ""];
    return p.filter(Boolean).join(" ");
  },
  isbn(v) { return _isbnTexto(v); },
  issn(v) { let c = ""; for (const ch of _alnum(v)) { if (/\d/.test(ch) && c.length < 8) c += ch; else if (ch === "X" && c.length === 7) c += ch; } return c.length > 4 ? c.slice(0, 4) + "-" + c.slice(4) : c; },
  ncm(v) { const d = _digs(v).slice(0, 8); let r = d.slice(0, 4); if (d.length > 4) r += "." + d.slice(4, 6); if (d.length > 6) r += "." + d.slice(6); return r; },
  cfop(v) { const d = _digs(v).slice(0, 4); return d.length > 1 ? d[0] + "." + d.slice(1) : d; },
  chassi(v) { return _alnum(v).replace(/[IOQ]/g, "").slice(0, 17); },
  renavam(v) { return _digs(v).slice(0, 11); },
  cnpjalfa(v) {
    let c = ""; for (const ch of _alnum(v)) { if (c.length >= 14) break; if (c.length >= 12 && !/\d/.test(ch)) continue; c += ch; }
    let r = c.slice(0, 2); if (c.length > 2) r += "." + c.slice(2, 5); if (c.length > 5) r += "." + c.slice(5, 8); if (c.length > 8) r += "/" + c.slice(8, 12); if (c.length > 12) r += "-" + c.slice(12, 14); return r;
  },
  cpfcnpjalfa(v) { const c = _alnum(v); return /^[0-9]{0,11}$/.test(c) ? mascaras.cpf(c) : mascaras.cnpjalfa(c); },
  email(v) { return String(v == null ? "" : v).replace(/\s+/g, "").toLowerCase().slice(0, 254); },
  pix(v) {
    const t = String(v == null ? "" : v).trim();
    if (t.includes("@")) return t.replace(/\s+/g, "").toLowerCase().slice(0, 77);
    if (/^\+/.test(t)) return "+" + _digs(t).slice(0, 13);
    if (/[a-fA-F]/.test(t) && /^[0-9a-fA-F-]+$/.test(t)) { const h = t.toLowerCase().replace(/-/g, "").slice(0, 32); return h.replace(/^(.{8})(.{0,4})(.{0,4})(.{0,4})(.{0,12})$/, (m, a, b, c, d, e) => [a, b, c, d, e].filter(Boolean).join("-")); }
    if (/^[0-9.\-\/() ]*$/.test(t)) { const d = _digs(t); if (d.length > 14 && d.length <= 32 && !/[.\/() ]/.test(t)) return d.replace(/^(.{8})(.{0,4})(.{0,4})(.{0,4})(.{0,12})$/, (m, a, b, c, e, f) => [a, b, c, e, f].filter(Boolean).join("-")); return d.slice(0, 32); }
    return t.slice(0, 77);
  },
  latitude(v) { return _decimalSinal(v, 6); },
  longitude(v) { return _decimalSinal(v, 6); },
  duracao(v) { return _hms(v, 99, true); },
  mesano(v) { const d = _digs(v).slice(0, 6); let m = d.slice(0, 2); if (m.length === 2 && +m > 12) m = "12"; if (m.length === 1 && +m > 1) m = "0" + m; const resto = d.slice(d.length > 1 || m.length === 2 ? 2 : 1); const r = m + resto.slice(0, 4); return r.length > 2 ? r.slice(0, 2) + "/" + r.slice(2) : r; },

  pixTipo(v) {
    const t = String(v == null ? "" : v).trim();
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t)) return "email";
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)) return "evp";
    if (/^\+55[0-9]{10,11}$/.test(t)) return "telefone";
    const d = _digs(t);
    if (!/^[0-9.\-\/() ]+$/.test(t)) return null;
    const cpf = d.length === 11 && validarCPF(d), cnpj = d.length === 14 && validarCNPJ(d);
    const tel = /^[1-9]{2}9?[0-9]{8}$/.test(d) && (d.length === 10 || (d.length === 11 && d[2] === "9"));
    if (cpf && tel) return "cpf_ou_telefone";
    if (cpf) return "cpf"; if (cnpj) return "cnpj"; if (tel) return "telefone";
    return null;
  },
  isbn10para13(v) {
    const c = _isbnLimpo(v); if (!_isbn10ok(c)) return null;
    const b = "978" + c.slice(0, 9); let s = 0; for (let i = 0; i < 12; i++) s += +b[i] * (i % 2 ? 3 : 1);
    return b + String((10 - (s % 10)) % 10);
  },
  isbn13para10(v) {
    const c = _isbnLimpo(v); if (!_isbn13ok(c) || c.slice(0, 3) !== "978") return null;
    const b = c.slice(3, 12); let s = 0; for (let i = 0; i < 9; i++) s += +b[i] * (10 - i);
    const r = (11 - (s % 11)) % 11; return b + (r === 10 ? "X" : String(r));
  },

  validar(tipo, valor, opcoes) {
    const t = _normalizarTipoMascara(tipo);
    const txt = String(valor == null ? "" : valor).trim();
    const d = _digs(txt);
    if (!txt) return false;
    switch (t) {
      case "cpf": return validarCPF(d);
      case "cnpj": return validarCNPJ(d);
      case "cpfcnpj": return d.length === 11 ? validarCPF(d) : d.length === 14 ? validarCNPJ(d) : false;
      case "cnpjalfa": return _cnpjAlfaOk(_alnum(txt));
      case "cpfcnpjalfa": { const c = _alnum(txt); return /^[0-9]{11}$/.test(c) ? validarCPF(c) : _cnpjAlfaOk(c); }
      case "cep": return d.length === 8 && !/^0{8}$/.test(d);
      case "telefone": return (d.length === 10 && /^[1-9]{2}[2-8]/.test(d)) || (d.length === 11 && /^[1-9]{2}9/.test(d));
      case "data": return mascaras.dataParaISO(txt) !== null;
      case "hora": return /^([01]\d|2[0-3]):[0-5]\d$/.test(txt);
      case "placa": return /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/.test(txt.toUpperCase());
      case "ip": { const p = txt.split("."); return p.length === 4 && p.every(x => /^\d{1,3}$/.test(x) && +x <= 255); }
      case "mac": return /^[0-9A-F]{2}(:[0-9A-F]{2}){5}$/i.test(txt) || /^[0-9A-F]{12}$/i.test(txt);
      case "uf": return _UF_COD.includes(txt.toUpperCase());
      case "rg": return /^[0-9]{8}[0-9X]$/i.test(txt.replace(/[.\-\s]/g, ""));
      case "ie": return /^ISENTO$/i.test(txt) || d.length >= 8;
      case "moeda": case "percentual": return mascaras.moedaParaNumero(txt) !== null;
      case "numero": return d.length > 0;
      case "email": return /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(txt) && txt.length <= 254;
      case "pix": return mascaras.pixTipo(txt) !== null;
      case "pis": {
        if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
        const r = 11 - (_soma(d, [3,2,9,8,7,6,5,4,3,2]) % 11);
        return (r >= 10 ? 0 : r) === +d[10];
      }
      case "titulo": {
        if (d.length !== 12 || /^(\d)\1{11}$/.test(d)) return false;
        const uf = +d.slice(8, 10); if (uf < 1 || uf > 28) return false;
        let d1 = _soma(d, [2,3,4,5,6,7,8,9]) % 11; if (d1 === 10) d1 = 0; if (d1 === 0 && uf <= 2) d1 = 1;
        let d2 = (+d[8] * 7 + +d[9] * 8 + d1 * 9) % 11; if (d2 === 10) d2 = 0; if (d2 === 0 && uf <= 2) d2 = 1;
        return d1 === +d[10] && d2 === +d[11];
      }
      case "cnh": {
        if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
        let v = 0, j = 9; for (let i = 0; i < 9; i++, j--) v += +d[i] * j;
        let dsc = 0, v1 = v % 11; if (v1 >= 10) { v1 = 0; dsc = 2; }
        v = 0; j = 1; for (let i = 0; i < 9; i++, j++) v += +d[i] * j;
        const x = v % 11; let v2 = x >= 10 ? 0 : x - dsc; if (v2 < 0) v2 += 11; if (v2 >= 10) v2 = 0;
        return v1 === +d[9] && v2 === +d[10];
      }
      case "cns": {
        if (d.length !== 15 || !"12789".includes(d[0])) return false;
        let s = 0; for (let i = 0; i < 15; i++) s += +d[i] * (15 - i);
        return s % 11 === 0;
      }
      case "cartao": return d.length >= 13 && d.length <= 19 && _luhn(d);
      case "validadecartao": { const m = /^(\d{2})\/(\d{2})$/.exec(txt); return !!m && +m[1] >= 1 && +m[1] <= 12; }
      case "imei": return d.length === 15 && _luhn(d);
      case "ean": return [8, 12, 13, 14].includes(d.length) && (() => { let s = 0; for (let i = 0; i < d.length - 1; i++) s += +d[d.length - 2 - i] * (i % 2 ? 1 : 3); return (10 - (s % 10)) % 10 === +d[d.length - 1]; })();
      case "nfe": {
        if (d.length !== 44) return false;
        const r = _mod11Pesos2a9(d.slice(0, 43)) % 11; const dv = r < 2 ? 0 : 11 - r;
        return dv === +d[43] && _UF_COD.length > 0;
      }
      case "boleto": {
        if (d.length === 47) {
          if (_mod10(d.slice(0, 9)) !== +d[9] || _mod10(d.slice(10, 20)) !== +d[20] || _mod10(d.slice(21, 31)) !== +d[31]) return false;
          const corpo = d.slice(0, 4) + d.slice(33, 47) + d.slice(4, 9) + d.slice(10, 20) + d.slice(21, 31); // código de barras sem o DV geral (43)
          let dv = 11 - (_mod11Pesos2a9(corpo) % 11); if (dv === 0 || dv === 10 || dv === 11) dv = 1;
          return dv === +d[32];
        }
        if (d.length === 48 && d[0] === "8") {
          const m10 = "67".includes(d[2]);
          for (let b = 0; b < 4; b++) {
            const corpo = d.slice(b * 12, b * 12 + 11), dv = +d[b * 12 + 11];
            if (m10) { if (_mod10(corpo) !== dv) return false; }
            else { const r = _mod11Pesos2a9(corpo) % 11; const x = r === 0 || r === 1 ? 0 : 11 - r; if ((x === 10 ? 0 : x) !== dv) return false; }
          }
          return true;
        }
        return false;
      }
      case "isbn": { const c = _isbnLimpo(txt); return c.length === 10 ? _isbn10ok(c) : c.length === 13 ? _isbn13ok(c) : false; }
      case "issn": {
        const c = _alnum(txt); if (!/^[0-9]{7}[0-9X]$/.test(c)) return false;
        let s = 0; for (let i = 0; i < 8; i++) s += (c[i] === "X" ? 10 : +c[i]) * (8 - i);
        return s % 11 === 0;
      }
      case "ncm": return d.length === 8;
      case "cfop": return /^[123567][0-9]{3}$/.test(d);
      case "chassi": return /^[A-HJ-NPR-Z0-9]{17}$/.test(txt.toUpperCase());
      case "renavam": {
        if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
        const dv = (_soma(d, [3,2,9,8,7,6,5,4,3,2]) * 10) % 11;
        return (dv === 10 ? 0 : dv) === +d[10];
      }
      case "latitude": { const n = Number(txt.replace(",", ".")); return isFinite(n) && n >= -90 && n <= 90; }
      case "longitude": { const n = Number(txt.replace(",", ".")); return isFinite(n) && n >= -180 && n <= 180; }
      case "duracao": return /^\d{2,}:[0-5]\d:[0-5]\d$/.test(txt);
      case "mesano": { const m = /^(\d{2})\/(\d{4})$/.exec(txt); return !!m && +m[1] >= 1 && +m[1] <= 12; }
      default: return false;
    }
  }
});
function _decimalSinal(v, casas) {
  let t = String(v == null ? "" : v).replace(",", ".").replace(/[^0-9.\-]/g, "");
  const neg = t.startsWith("-"); t = t.replace(/-/g, "");
  const i = t.indexOf("."); if (i !== -1) t = t.slice(0, i + 1) + t.slice(i + 1).replace(/\./g, "").slice(0, casas);
  t = t.slice(0, 3 + casas + 1);
  return (neg ? "-" : "") + t;
}
mascaras.tipos = mascaras.tipos.concat(["pis", "titulo", "cnh", "cns", "pix", "nfe", "boleto", "cartao", "validadecartao", "imei", "ean", "isbn", "issn", "ncm", "cfop", "chassi", "renavam", "cnpjalfa", "cpfcnpjalfa", "email", "latitude", "longitude", "duracao", "mesano"]);
const _MASCARA_MAX = { pis: 14, titulo: 14, cnh: 11, cns: 18, pix: 77, nfe: 54, boleto: 54, cartao: 23, validadecartao: 5, imei: 18, ean: 14, isbn: 17, issn: 9, ncm: 10, cfop: 5, chassi: 17, renavam: 11, cnpjalfa: 18, cpfcnpjalfa: 18, email: 254, latitude: 11, longitude: 12, duracao: 8, mesano: 7 };
const _MASCARA_NUM = ["pis", "titulo", "cnh", "cns", "nfe", "boleto", "cartao", "validadecartao", "imei", "ean", "issn", "ncm", "cfop", "renavam", "duracao", "mesano"];

function _normalizarTipoMascara(t) {
  t = String(t || "").toLowerCase().replace(/[^a-z]/g, "");
  return t === "documento" || t === "cpfoucnpj" ? "cpfcnpj" : t;
}

// ============================================================================
// 12. DADOS PESSOAIS E SINCRONIA ENTRE APARELHOS (v4.2)
// ============================================================================
/**
 * DADOS PESSOAIS (app sem empresa: o dado é do usuário).
 * Grava em dados_pessoais/{uid}/{nomeApp}/{chave} (caminho que as regras do
 * Firestore já liberam só para o dono do uid). Um documento por chave.
 *
 *   const dp = FenixCore.criarModuloDadosPessoais(db, uid, "fenix-gestor-do-tempo");
 *   await dp.salvar("config", { tema: "claro" });
 *   const cfg = await dp.carregar("config");
 *   const parar = dp.escutar("config", dados => { ... });   // tempo real
 */
function criarModuloDadosPessoais(db, uid, nomeApp) {
  if (!uid) throw new Error("criarModuloDadosPessoais: falta o uid do usuário logado.");
  if (!nomeApp) throw new Error("criarModuloDadosPessoais: falta o nome do app.");
  const ref = chave => doc(db, "dados_pessoais", uid, nomeApp, String(chave));
  return {
    salvar(chave, dados) {
      { const b = _barrarGravacao(); if (b) return b; }
      return setDoc(ref(chave), { dados: _limparParaFirestore(dados), ts: Date.now(), atualizadoEm: serverTimestamp() }).then(() => true);
    },
    carregar(chave) {
      return getDoc(ref(chave)).then(snap => snap.exists() ? snap.data().dados : null);
    },
    excluir(chave) {
      { const b = _barrarGravacao(); if (b) return b; }
      return deleteDoc(ref(chave)).then(() => true);
    },
    listar() {
      return getDocs(collection(db, "dados_pessoais", uid, nomeApp))
        .then(snap => snap.docs.map(d => ({ chave: d.id, dados: d.data().dados, ts: d.data().ts })));
    },
    /** Tempo real de uma chave. Devolve a função que para de escutar. */
    escutar(chave, aoMudar, aoErro) {
      return onSnapshot(ref(chave), snap => aoMudar(snap.exists() ? snap.data().dados : null), aoErro || function () {});
    },
    /** Tempo real de todas as chaves do app. */
    escutarTudo(aoMudar, aoErro) {
      return onSnapshot(collection(db, "dados_pessoais", uid, nomeApp),
        snap => aoMudar(snap.docs.map(d => ({ chave: d.id, dados: d.data().dados, ts: d.data().ts }))), aoErro || function () {});
    }
  };
}

function _limparParaFirestore(v) {
  return v === undefined ? null : JSON.parse(JSON.stringify(v));
}

/**
 * SINCRONIA DE UMA TABELA entre aparelhos, em tempo real e com offline.
 * O app continua guardando a lista no aparelho (localStorage) e passa a
 * chamar sync.salvar / sync.excluir em vez de mexer na lista direto.
 *
 *   const sync = FenixCore.criarSincronia(db, {
 *     escopo: "pessoal",              // "pessoal" (por usuário) ou "empresa"
 *     uid: user.uid,                  // escopo pessoal
 *     // empresaId: "abc123",         // escopo empresa
 *     nomeApp: "fenix-gestor-do-tempo",
 *     tabela: "tarefas",
 *     lerLocal:   () => JSON.parse(localStorage.getItem("tarefas") || "[]"),
 *     gravarLocal: arr => localStorage.setItem("tarefas", JSON.stringify(arr)),
 *     aoMudar:    (arr, info) => desenharTela(arr),   // info.origem: "local" | "nuvem"
 *     aoMudarEstado: est => mostrarIndicador(est)     // "sincronizado" | "sincronizando" | "offline" | "erro"
 *   });
 *   sync.iniciar();
 *   sync.salvar({ id: "t1", titulo: "Ligar para o cliente" });
 *   sync.excluir("t1");
 *
 * Como funciona: cada registro vira um documento (tabela__id) com a hora da
 * última alteração. Em conflito vale a alteração mais recente (por registro).
 * Exclusão grava uma marca de "apagado" para valer nos outros aparelhos.
 * Sem internet, as alterações ficam numa fila no aparelho e sobem sozinhas ao
 * reconectar (evento online e nova tentativa a cada 5 minutos, regra 3).
 * Primeiro uso: o que só existe no aparelho sobe; se o mesmo id já existir na
 * nuvem, vale a nuvem. Limite: usa o relógio do aparelho (aparelhos com a hora
 * muito errada podem "ganhar" conflitos).
 */
function criarSincronia(db, opcoes) {
  const o = opcoes || {};
  const campoId = o.campoId || "id";
  if (!o.nomeApp || !o.tabela) throw new Error("criarSincronia: faltam nomeApp e tabela.");
  if (typeof o.lerLocal !== "function" || typeof o.gravarLocal !== "function") throw new Error("criarSincronia: faltam lerLocal e gravarLocal.");
  let colecao;
  if (o.escopo === "empresa") {
    if (!o.empresaId) throw new Error("criarSincronia: escopo empresa pede empresaId.");
    colecao = ["empresas", o.empresaId, o.nomeApp + "_sync"];
  } else {
    if (!o.uid) throw new Error("criarSincronia: escopo pessoal pede uid.");
    colecao = ["dados_pessoais", o.uid, o.nomeApp];
  }
  const chaveLocal = "fenix-sync:" + colecao.join("/") + ":" + o.tabela + (o.sufixoLocal || "");
  const online = o.estaOnline || (() => typeof navigator === "undefined" || navigator.onLine !== false);
  const memoria = {};
  const ler = (k, padrao) => { try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : padrao; } catch (e) { return memoria[k] || padrao; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { memoria[k] = v; } };
  let meta = ler(chaveLocal + ":meta", {});   // { id: { ts, apagado } }
  let pend = ler(chaveLocal + ":pend", {});   // { id: true }
  let estado = "sincronizado", cancelar = null, timer = null, enviando = false, primeira = true, ligado = false;
  const docRef = id => doc(db, ...colecao, o.tabela + "__" + id);
  const mudarEstado = e => { if (e !== estado) { estado = e; if (o.aoMudarEstado) o.aoMudarEstado(e); } };
  const salvarEstado = () => { gravar(chaveLocal + ":meta", meta); gravar(chaveLocal + ":pend", pend); };
  const itens = () => { const a = o.lerLocal(); return Array.isArray(a) ? a : []; };
  const proximoTs = id => Math.max(Date.now(), ((meta[id] && meta[id].ts) || 0) + 1);

  async function enviar() {
    if (enviando) return;
    const ids = Object.keys(pend);
    if (!ids.length) { if (online()) mudarEstado("sincronizado"); else mudarEstado("offline"); return; }
    if (!online()) { mudarEstado("offline"); return; }
    enviando = true; mudarEstado("sincronizando");
    try {
      for (const id of ids) {
        const m = meta[id] || { ts: Date.now() };
        const reg = itens().find(x => String(x[campoId]) === String(id));
        if (!m.apagado && !reg) { delete pend[id]; continue; }
        await setDoc(docRef(id), {
          tabela: o.tabela, id: String(id), dados: m.apagado ? null : _limparParaFirestore(reg),
          ts: m.ts, apagado: !!m.apagado, atualizadoEm: serverTimestamp()
        });
        delete pend[id]; salvarEstado();
      }
      mudarEstado("sincronizado");
    } catch (e) {
      mudarEstado(online() ? "erro" : "offline");
    } finally { enviando = false; }
  }

  function aplicarNuvem(docs) {
    let arr = itens(), mudou = false;
    const vistos = {};
    docs.forEach(d => {
      const r = d.data();
      if (!r || r.tabela !== o.tabela) return;
      const id = String(r.id); vistos[id] = true;
      const m = meta[id];
      if (!m || r.ts > m.ts) {
        arr = arr.filter(x => String(x[campoId]) !== id);
        if (!r.apagado && r.dados) arr.push(r.dados);
        meta[id] = { ts: r.ts, apagado: !!r.apagado }; delete pend[id]; mudou = true;
      } else if (r.ts < m.ts) { pend[id] = true; }
    });
    if (primeira) {
      primeira = false;
      itens().forEach(x => { const id = String(x[campoId]); if (!vistos[id] && !(meta[id] && meta[id].apagado)) { if (!meta[id]) meta[id] = { ts: Date.now() }; pend[id] = true; } });
    }
    salvarEstado();
    if (mudou) { o.gravarLocal(arr); if (o.aoMudar) o.aoMudar(arr, { origem: "nuvem" }); }
    return enviar();
  }

  function assinar() {
    if (cancelar || !ligado) return;
    if (!online()) { mudarEstado("offline"); return; }
    mudarEstado("sincronizando");
    cancelar = onSnapshot(query(collection(db, ...colecao), where("tabela", "==", o.tabela)),
      snap => { aplicarNuvem(snap.docs); },
      () => { cancelar = null; mudarEstado(online() ? "erro" : "offline"); });
  }

  const aoVoltar = () => { assinar(); enviar(); };
  return {
    iniciar() {
      if (ligado) return;
      ligado = true;
      if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("online", aoVoltar);
      timer = setInterval(aoVoltar, 5 * 60 * 1000);
      assinar(); enviar();
    },
    parar() {
      ligado = false;
      if (cancelar) { cancelar(); cancelar = null; }
      if (timer) { clearInterval(timer); timer = null; }
      if (typeof window !== "undefined" && window.removeEventListener) window.removeEventListener("online", aoVoltar);
    },
    salvar(reg) {
      { const b = _barrarGravacao(); if (b) return b; }
      const id = reg && reg[campoId];
      if (id == null || id === "") return Promise.reject(new Error("criarSincronia.salvar: o registro precisa do campo '" + campoId + "'."));
      const arr = itens().filter(x => String(x[campoId]) !== String(id)); arr.push(reg);
      o.gravarLocal(arr);
      meta[String(id)] = { ts: proximoTs(String(id)), apagado: false }; pend[String(id)] = true; salvarEstado();
      if (o.aoMudar) o.aoMudar(arr, { origem: "local" });
      return enviar().then(() => true);
    },
    /**
     * Importa uma lista inteira (backup, regra 44) registro a registro, pelo caminho
     * da sincronia: grava no aparelho, entra na fila e sobe de uma vez. Devolve a
     * quantidade importada. Registros sem id são ignorados.
     */
    importarLista(lista) {
      { const b = _barrarGravacao(); if (b) return b; }
      const mapa = new Map();
      (lista || []).forEach(r => { if (r && r[campoId] != null && r[campoId] !== "") mapa.set(String(r[campoId]), r); });
      if (!mapa.size) return Promise.resolve(0);
      const arr = itens().filter(x => !mapa.has(String(x[campoId]))).concat(Array.from(mapa.values()));
      o.gravarLocal(arr);
      mapa.forEach((r, id) => { meta[id] = { ts: proximoTs(id), apagado: false }; pend[id] = true; });
      salvarEstado();
      if (o.aoMudar) o.aoMudar(arr, { origem: "local" });
      return enviar().then(() => mapa.size);
    },
    excluir(id) {
      { const b = _barrarGravacao(); if (b) return b; }
      const arr = itens().filter(x => String(x[campoId]) !== String(id));
      o.gravarLocal(arr);
      meta[String(id)] = { ts: proximoTs(String(id)), apagado: true }; pend[String(id)] = true; salvarEstado();
      if (o.aoMudar) o.aoMudar(arr, { origem: "local" });
      return enviar().then(() => true);
    },
    /** Tenta enviar a fila e reconectar agora (ex.: botão "Sincronizar"). */
    forcarSincronia() { assinar(); return enviar(); },
    estado() { return estado; },
    pendentes() { return Object.keys(pend).length; }
  };
}

// ============================================================================
// 19. LICENÇA DEFINITIVA E TOQUE DE ABERTURA (v4.3)
// ============================================================================

/**
 * Licença definitiva de uso (regra 58 do Livro).
 *  - Verdade: campo `licenca` do documento empresas/{empresaId}. "definitiva"
 *    = licença definitiva; qualquer outro valor, ou sem o campo = teste.
 *    Só é gravado pelo console do Firebase (as regras do Firestore recusam
 *    que o app grave esse campo).
 *  - Antes do login o app não sabe quem é o usuário. Por isso existe o espelho
 *    licencas/{SHA-256 do e-mail} = { licenca: "definitiva" }, de leitura
 *    pontual (get) liberada, e a lembrança no aparelho (localStorage).
 */
const _chaveLicenca = (app) => "fenix_licenca_definitiva_" + String(app || "app");

const licenca = {
  /** Texto único para mostrar quando o Google é negado por falta de licença definitiva. */
  MENSAGEM_GOOGLE: "O login com Google é exclusivo da licença definitiva. Entre com e-mail e senha.",
  /** Data-limite (Date) de licencaAte: "AAAA-MM-DD" (vale até o fim do dia), Timestamp do Firestore ou Date. */
  dataLimite(dados) {
    const v = dados && typeof dados === "object" ? dados.licencaAte : null;
    if (!v) return null;
    if (typeof v.toDate === "function") return v.toDate();
    if (typeof v.seconds === "number") return new Date(v.seconds * 1000);
    if (v instanceof Date) return v;
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
    return m ? new Date(+m[1], +m[2] - 1, +m[3], 23, 59, 59) : null;
  },
  /**
   * Situação da licença: { tipo: "definitiva" | "teste" | "vencida", ate: Date|null, dias: número|null }.
   * "vencida" = tinha prazo (licencaAte) e o prazo passou. `dias` = dias que faltam (0 no último dia).
   */
  situacao(dados, agora) {
    const t = (typeof dados === "string") ? dados : (dados && dados.licenca);
    const def = String(t || "").trim().toLowerCase() === "definitiva";
    const ate = licenca.dataLimite(dados);
    const hoje = agora || new Date();
    if (ate) {
      const dias = Math.max(0, Math.floor((ate.getTime() - hoje.getTime()) / 86400000));
      if (ate.getTime() < hoje.getTime()) return { tipo: "vencida", ate, dias: 0 };
      return { tipo: def ? "definitiva" : "teste", ate, dias };
    }
    return { tipo: def ? "definitiva" : "teste", ate: null, dias: null };
  },
  /** true se a licença é definitiva e não está vencida (objeto da empresa, espelho ou texto). */
  ehDefinitiva(dados, agora) {
    return licenca.situacao(dados, agora).tipo === "definitiva";
  },
  /** SHA-256 (hex) do e-mail em minúsculas: o ID do espelho licencas/{id}. */
  async hashEmail(email) {
    const txt = String(email || "").trim().toLowerCase();
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  },
  /** Lê empresas/{empresaId} e diz se a licença é definitiva (exige login). */
  async daEmpresa(db, empresaId) {
    if (!db || !empresaId) return false;
    const snap = await getDoc(doc(db, "empresas", empresaId));
    return snap.exists() && licenca.ehDefinitiva(snap.data());
  },
  /** Consulta o espelho licencas/{hash do e-mail} (funciona antes do login). */
  async porEmail(db, email) {
    if (!db || !email) return false;
    const snap = await getDoc(doc(db, "licencas", await licenca.hashEmail(email)));
    return snap.exists() && licenca.ehDefinitiva(snap.data());
  },
  /** Guarda neste aparelho se a licença é definitiva (por app). */
  lembrar(app, sim) {
    try { if (sim) localStorage.setItem(_chaveLicenca(app), "1"); else localStorage.removeItem(_chaveLicenca(app)); } catch (e) {}
  },
  lembrada(app) {
    try { return localStorage.getItem(_chaveLicenca(app)) === "1"; } catch (e) { return false; }
  },
  /**
   * Decide se o botão Entrar com Google deve aparecer.
   * opcoes: { app, email?, empresaId? }. Sem rede ou com erro, vale o que o
   * aparelho lembra. Sempre devolve true ou false, nunca lança erro.
   */
  async liberaGoogle(db, opcoes) {
    const o = opcoes || {};
    try {
      let r = null;
      if (o.empresaId) r = await licenca.daEmpresa(db, o.empresaId);
      else if (o.email) { if (await licenca.porEmail(db, o.email)) r = true; }
      if (r === true) { licenca.lembrar(o.app, true); return true; }
      if (r === false && o.empresaId) { licenca.lembrar(o.app, false); return false; }
    } catch (e) { /* offline ou sem permissão: vale a lembrança do aparelho */ }
    return licenca.lembrada(o.app);
  },
  /**
   * Chame logo depois de entrarComGoogle(): confirma a licença do usuário
   * (pelo vínculo com a empresa ou pelo espelho do e-mail). Se não for
   * definitiva, sai da conta e devolve false. `modAuth` é o criarModuloAuth(app).
   */
  async confirmarAposGoogle(db, modAuth, usuario, app) {
    let ok = false;
    try {
      const v = await getDoc(doc(db, "usuarios_empresa", usuario.uid));
      if (v.exists() && v.data().empresaId) ok = await licenca.daEmpresa(db, v.data().empresaId);
      if (!ok && usuario.email) ok = await licenca.porEmail(db, usuario.email);
    } catch (e) { ok = false; }
    licenca.lembrar(app, ok);
    if (!ok) { try { await modAuth.sair(); } catch (e) {} }
    return ok;
  }
};

/**
 * Toque de abertura "Asas": três notas, Lá (440 Hz), Ré (587,33 Hz) e Lá
 * (880 Hz), duas curtas e uma longa, no ritmo de Fê-ni-x. Sintetizado pelo
 * navegador (Web Audio), sem arquivo de áudio. Navegadores só tocam som depois
 * de um toque do usuário: com somentePermitido, o toque só sai se o navegador
 * já permitir; sem ele, use dentro de um clique (ex.: login que deu certo).
 */
const _SOM_NOTAS = [[440, 0, 0.28], [587.33, 0.2, 0.28], [880, 0.4, 1.0]];
const _chaveSom = "fenix_som";
const _chaveSomSessao = "fenix_toque_tocado";

const som = {
  /** Som ligado? (padrão: sim). */
  ligado() { try { return localStorage.getItem(_chaveSom) !== "off"; } catch (e) { return true; } },
  /** Liga ou desliga o som neste aparelho. */
  definir(sim) { try { localStorage.setItem(_chaveSom, sim ? "on" : "off"); } catch (e) {} },
  /** Escreve as três notas em um AudioContext (também serve para testes offline). */
  sintetizar(c, inicio) {
    const t0 = (inicio === undefined ? c.currentTime : inicio) + 0.05;
    const saida = c.createGain(); saida.gain.value = 0.32;
    const eco = c.createDelay(); eco.delayTime.value = 0.17;
    const fb = c.createGain(); fb.gain.value = 0.28; eco.connect(fb); fb.connect(eco);
    const molhado = c.createGain(); molhado.gain.value = 0.22;
    saida.connect(c.destination); saida.connect(eco); eco.connect(molhado); molhado.connect(c.destination);
    _SOM_NOTAS.forEach((n) => {
      const f = n[0], ini = t0 + n[1], dur = n[2];
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, ini);
      g.gain.exponentialRampToValueAtTime(1, ini + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ini + dur);
      const o1 = c.createOscillator(); o1.type = "triangle"; o1.frequency.value = f;
      const o2 = c.createOscillator(); o2.type = "sine"; o2.frequency.value = f * 2;
      const g2 = c.createGain(); g2.gain.value = 0.22;
      o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(saida);
      o1.start(ini); o2.start(ini); o1.stop(ini + dur + 0.05); o2.stop(ini + dur + 0.05);
    });
  },
  /**
   * Toca o toque de abertura. opcoes: { somentePermitido, forcar }.
   * Toca no máximo uma vez por sessão (a menos que forcar). Devolve true se tocou.
   */
  async tocarAbertura(opcoes) {
    const o = opcoes || {};
    try {
      if (!som.ligado()) return false;
      if (!o.forcar && sessionStorage.getItem(_chaveSomSessao) === "1") return false;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      const c = new AC();
      if (o.somentePermitido && c.state !== "running") { try { c.close(); } catch (e) {} return false; }
      if (c.state === "suspended" && c.resume) { try { await c.resume(); } catch (e) {} }
      som.sintetizar(c);
      try { sessionStorage.setItem(_chaveSomSessao, "1"); } catch (e) {}
      setTimeout(() => { try { c.close(); } catch (e) {} }, 2500);
      return true;
    } catch (e) { return false; }
  }
};

// ============================================================================
// 20. PREFERÊNCIAS DO USUÁRIO: SOM, MOVIMENTO E TEMA (v4.4)
// ============================================================================

/**
 * Preferências guardadas neste aparelho (localStorage), valem para todos os
 * apps do mesmo endereço: som de abertura (FenixCore.som), animações reduzidas
 * e tema (claro, escuro ou automático). `aplicar()` coloca na página a classe
 * `fenix-sem-movimento` e o atributo `data-tema` no <html>; os templates de
 * login e splash já reagem a eles. `montarTela(container, { tema: false })` desenha
 * os controles prontos (use na tela Sobre ou no menu do avatar, regra 60);
 * com tema:false o seletor de tema não aparece (app sem o grupo J).
 */
const _chaveMov = "fenix_movimento";
const _chaveTema = "fenix_tema";

const preferencias = {
  /** true se o usuário pediu animações reduzidas OU se o sistema pede (prefers-reduced-motion). */
  animacoesReduzidas() {
    try { if (localStorage.getItem(_chaveMov) === "reduzido") return true; } catch (e) {}
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  },
  /** Só a escolha do usuário (sem olhar o sistema). */
  animacoesReduzidasEscolhidas() { try { return localStorage.getItem(_chaveMov) === "reduzido"; } catch (e) { return false; } },
  definirAnimacoesReduzidas(sim) {
    try { if (sim) localStorage.setItem(_chaveMov, "reduzido"); else localStorage.removeItem(_chaveMov); } catch (e) {}
    preferencias.aplicar();
  },
  /** "claro", "escuro" ou "auto" (segue o sistema). */
  tema() { try { const t = localStorage.getItem(_chaveTema); return (t === "claro" || t === "escuro") ? t : "auto"; } catch (e) { return "auto"; } },
  definirTema(t) {
    try { if (t === "claro" || t === "escuro") localStorage.setItem(_chaveTema, t); else localStorage.removeItem(_chaveTema); } catch (e) {}
    preferencias.aplicar();
  },
  /** Aplica as preferências na página (idempotente). */
  aplicar() {
    if (typeof document === "undefined" || !document.documentElement) return;
    const h = document.documentElement;
    h.classList.toggle("fenix-sem-movimento", preferencias.animacoesReduzidasEscolhidas());
    const t = preferencias.tema();
    if (t === "auto") h.removeAttribute("data-tema"); else h.setAttribute("data-tema", t);
  },
  /** Desenha os controles Som de abertura, Reduzir animações e Tema dentro do container. */
  montarTela(container, opcoes) {
    const op = opcoes || {};
    const alvo = (typeof container === "string") ? document.querySelector(container) : container;
    if (!alvo) throw new Error("preferencias.montarTela: container não encontrado.");
    alvo.innerHTML = "";
    const caixa = document.createElement("div");
    caixa.style.cssText = "display:flex;flex-direction:column;gap:6px";
    const linha = (rotulo, el) => {
      const l = document.createElement("label");
      l.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;font-size:.95rem";
      const s = document.createElement("span"); s.textContent = rotulo; l.appendChild(s); l.appendChild(el); caixa.appendChild(l);
    };
    const chk = (marcado, aoMudar) => { const i = document.createElement("input"); i.type = "checkbox"; i.checked = marcado; i.style.cssText = "width:20px;height:20px"; i.addEventListener("change", () => aoMudar(i.checked)); return i; };
    linha("Som de abertura", chk(som.ligado(), (v) => som.definir(v)));
    linha("Reduzir animações", chk(preferencias.animacoesReduzidasEscolhidas(), (v) => preferencias.definirAnimacoesReduzidas(v)));
    if (op.tema !== false) {   // opcoes.tema = false esconde o seletor (app sem o grupo J, tema escuro)
      const sel = document.createElement("select"); sel.style.cssText = "min-height:44px;font-size:.95rem";
      [["auto", "Automático"], ["claro", "Claro"], ["escuro", "Escuro"]].forEach((o) => { const opt = document.createElement("option"); opt.value = o[0]; opt.textContent = o[1]; sel.appendChild(opt); });
      sel.value = preferencias.tema(); sel.addEventListener("change", () => preferencias.definirTema(sel.value));
      linha("Tema", sel);
    }
    alvo.appendChild(caixa);
    return caixa;
  }
};
if (typeof document !== "undefined") { try { preferencias.aplicar(); } catch (e) {} }

// ============================================================================
// 20. SINCRONIA PESSOAL POR COLEÇÃO (v4.5, linhagem v2.x) — dados privados do usuário, multi-aparelho
// ============================================================================
/**
 * Estrutura: dados_pessoais/{uid}/{nomeApp}_{colecao}/{id}
 * Cada documento é gravado por inteiro (a última gravação vale) e leva o campo
 * interno "_u" (horário corrigido pelo servidor, em ms), que não é devolvido
 * ao app: o app recebe "atualizadoEm" à parte.
 * @param {object} db - de initFirebaseComCache() (ou initFirebase())
 * @param {string} uid - uid do usuário logado
 * @param {string} nomeApp - namespace do app, ex: "fenix-tempo"
 */
function criarModuloSincronia(db, uid, nomeApp) {
  if (!uid) throw new Error("criarModuloSincronia: faltou o uid do usuário logado.");
  if (!nomeApp) throw new Error("criarModuloSincronia: faltou o nomeApp.");
  const CHAVE_RELOGIO = "fenix_relogio__" + nomeApp;
  let offset = 0;
  try { const v = Number(localStorage.getItem(CHAVE_RELOGIO)); if (isFinite(v)) offset = v; } catch (e) { /* sem storage */ }
  const nomeCol = nome => nomeApp + "_" + nome;
  const col = nome => collection(db, "dados_pessoais", uid, nomeCol(nome));
  const ref = (nome, id) => doc(db, "dados_pessoais", uid, nomeCol(nome), String(id));
  const agora = () => Date.now() + offset;
  // Firestore não aceita "undefined": remove-os (e copia o objeto).
  const limpar = obj => JSON.parse(JSON.stringify(obj));
  const comMarca = obj => ({ ...limpar(obj), _u: agora() });

  return {
    /** Horário atual corrigido pela diferença com o servidor. */
    agora,
    /** Diferença atual (ms) entre o servidor e o relógio do aparelho. */
    relogio() { return offset; },

    /**
     * Escuta uma coleção em tempo real.
     * aoMudar(mudancas, meta): mudancas = [{tipo:"added"|"modified"|"removed", id, dados,
     *   atualizadoEm, pendente}]; pendente=true é uma gravação deste aparelho ainda não
     *   confirmada. meta = {doCache, pendente}; doCache=true quando veio só do cache.
     * @returns {function} cancela a escuta
     */
    ouvir(nome, aoMudar, aoErro) {
      return onSnapshot(col(nome), snap => {
        const mudancas = snap.docChanges().map(c => {
          const dados = c.doc.data();
          const atualizadoEm = dados._u || 0;
          delete dados._u;
          return { tipo: c.type, id: c.doc.id, dados, atualizadoEm, pendente: c.doc.metadata.hasPendingWrites };
        });
        aoMudar(mudancas, { doCache: snap.metadata.fromCache, pendente: snap.metadata.hasPendingWrites });
      }, err => {
        if (typeof aoErro === "function") aoErro(err);
        else console.error("FenixCore.sincronia:", err);
      });
    },

    /** Grava (substitui) um documento; obj.id é obrigatório. */
    salvar(nome, obj) {
      { const b = _barrarGravacao(); if (b) return b; }
      if (!obj || obj.id == null) return Promise.reject(new Error(nome + ": registro sem id."));
      return setDoc(ref(nome, obj.id), comMarca(obj));
    },

    /** Grava vários documentos (em lotes de 400). */
    async salvarVarios(nome, lista) {
      { const b = _barrarGravacao(); if (b) return b; }
      for (let i = 0; i < lista.length; i += 400) {
        const lote = writeBatch(db);
        lista.slice(i, i + 400).forEach(o => {
          if (o == null || o.id == null) throw new Error(nome + ": registro sem id.");
          lote.set(ref(nome, o.id), comMarca(o));
        });
        await lote.commit();
      }
      return true;
    },

    excluir(nome, id) {
      { const b = _barrarGravacao(); if (b) return b; }
      if (id == null) return Promise.reject(new Error(nome + ": faltou o id para excluir."));
      return deleteDoc(ref(nome, id));
    },

    /** Apaga TODOS os documentos do usuário nas coleções informadas (ex.: ["dias","regs"]). */
    async apagarTudo(colecoes) {
      { const b = _barrarGravacao(); if (b) return b; }
      for (const nome of colecoes) {
        const snap = await getDocs(col(nome));
        const docs = snap.docs;
        for (let i = 0; i < docs.length; i += 400) {
          const lote = writeBatch(db);
          docs.slice(i, i + 400).forEach(d => lote.delete(d.ref));
          await lote.commit();
        }
      }
      return true;
    },

    /**
     * Mede a diferença entre o relógio do aparelho e o do servidor (ms) e guarda
     * no aparelho. Precisa de internet; sem resposta em 8 s mantém o valor anterior.
     */
    async medirRelogio() {
      const r = doc(db, "dados_pessoais", uid, nomeCol("sistema"), "relogio");
      const medir = (async () => {
        const t0 = Date.now();
        await setDoc(r, { t: serverTimestamp() });
        const t1 = Date.now();
        const snap = await getDocFromServer(r);
        const t = snap.data() && snap.data().t;
        if (!t || !t.toMillis) return offset;
        return Math.round(t.toMillis() - (t0 + t1) / 2);
      })();
      const limite = new Promise(res => setTimeout(() => res(null), 8000));
      const novo = await Promise.race([medir, limite]).catch(() => null);
      if (novo != null && isFinite(novo)) {
        offset = novo;
        try { localStorage.setItem(CHAVE_RELOGIO, String(offset)); } catch (e) { /* sem storage */ }
      }
      return offset;
    }
  };
}

// ============================================================================
// 21. ACESSO COM APROVAÇÃO (v4.5, linhagem v2.x) — cadastro aberto, liberação pelo administrador
// ============================================================================
/**
 * Estrutura: {colecao}/{uid} -> { email, nome, status, criadoEm, decididoEm, decididoPor }
 *            admins/{uid}    -> documento qualquer, criado à mão no console (quem tem é administrador)
 * status: "pendente" (recém-cadastrado) | "aprovado" | "bloqueado".
 * Quem aprova é o administrador; as regras do firestore.rules garantem isso.
 * @param {object} db
 * @param {string} colecao - padrão "perfis"
 */
function criarModuloAcesso(db, colecao = "perfis") {
  const ref = uid => doc(db, colecao, uid);
  return {
    obter(uid) {
      return getDoc(ref(uid)).then(s => s.exists() ? { uid: s.id, ...s.data() } : null);
    },
    /** Acompanha o perfil em tempo real (ex.: para liberar o app quando for aprovado). */
    ouvir(uid, aoMudar, aoErro) {
      return onSnapshot(ref(uid), s => aoMudar(s.exists() ? { uid: s.id, ...s.data() } : null),
        err => { if (typeof aoErro === "function") aoErro(err); });
    },
    /** Pede acesso: cria o perfil como "pendente". */
    solicitar(uid, email, nome) {
      return setDoc(ref(uid), {
        email: (email || "").toString().trim().toLowerCase(),
        nome: (nome || "").toString().trim(),
        status: "pendente",
        criadoEm: serverTimestamp()
      });
    },
    /** true se o usuário é administrador (existe admins/{uid}). */
    ehAdmin(uid) {
      return getDoc(doc(db, "admins", uid)).then(s => s.exists()).catch(() => false);
    },
    /** Só administrador. status = "pendente" | "aprovado" | "bloqueado" | null (todos). */
    listar(status = null) {
      const q = status ? query(collection(db, colecao), where("status", "==", status)) : collection(db, colecao);
      return getDocs(q).then(s => s.docs.map(d => ({ uid: d.id, ...d.data() })));
    },
    /** Só administrador. */
    definirStatus(uid, status, adminUid) {
      return updateDoc(ref(uid), { status, decididoEm: serverTimestamp(), decididoPor: adminUid || null });
    },
    excluir(uid) {
      return deleteDoc(ref(uid));
    }
  };
}


// ============================================================================
// 22. SELO DE VERSÕES (v4.6, regra 61) — "v3.2 | c 4.6" + aviso de core novo
// ============================================================================

const _CORE_VERSAO = "7.0";
const _VERSOES_URL = "https://fenicris-dev.github.io/Fenix-Core/versao.json";
const _VERSOES_CHAVE = "fenix_versoes_check";
const _VERSOES_INTERVALO = 6 * 60 * 60 * 1000; // consulta a rede no máximo a cada 6 horas

function _cmpVersao(a, b) {
  const pa = _semV(a).split(".").map(n => parseInt(n, 10) || 0);
  const pb = _semV(b).split(".").map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

const versoes = {
  /** Versão deste arquivo do core, por exemplo "4.6". */
  core: _CORE_VERSAO,

  /** Compara duas versões ("4.10" > "4.9"). Retorna 1, 0 ou -1. */
  comparar: _cmpVersao,

  /** Texto do selo: selo("3.2") ou selo("v3.2") → "v3.2 | c 4.6". */
  selo(versaoApp) {
    const v = _semV(versaoApp);
    return (v ? "v" + v + " | " : "") + "c " + _CORE_VERSAO;
  },

  /**
   * Consulta o versao.json publicado (só com internet). Nunca lança erro.
   * @param {object} [opcoes] - { url, forcar (ignora o intervalo de 6 h), tempoMs (padrão 6000) }
   * @returns {Promise<{online:boolean, coreEmUso:string, publicada:{core:string,livro:string}|null, nova:boolean}>}
   */
  async verificar(opcoes = {}) {
    const base = { online: false, coreEmUso: _CORE_VERSAO, publicada: null, nova: false };
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return base;
      if (typeof fetch !== "function") return base;
      if (!opcoes.forcar) {
        try {
          const g = JSON.parse(localStorage.getItem(_VERSOES_CHAVE) || "null");
          if (g && g.publicada && Date.now() - g.em < _VERSOES_INTERVALO)
            return { online: true, coreEmUso: _CORE_VERSAO, publicada: g.publicada, nova: _cmpVersao(g.publicada.core, _CORE_VERSAO) > 0 };
        } catch (e) { /* sem localStorage: segue para a rede */ }
      }
      const ctl = typeof AbortController === "function" ? new AbortController() : null;
      const t = ctl ? setTimeout(() => ctl.abort(), opcoes.tempoMs || 6000) : null;
      let resp;
      try {
        const url = (opcoes.url || _VERSOES_URL) + "?t=" + Date.now();
        resp = await fetch(url, { cache: "no-store", signal: ctl ? ctl.signal : undefined });
      } finally { if (t) clearTimeout(t); }
      if (!resp || !resp.ok) return base;
      const j = await resp.json();
      if (!j || !j.core) return base;
      const publicada = { core: _semV(j.core), livro: j.livro ? _semV(j.livro) : "" };
      try { localStorage.setItem(_VERSOES_CHAVE, JSON.stringify({ em: Date.now(), publicada })); } catch (e) { /* ok */ }
      return { online: true, coreEmUso: _CORE_VERSAO, publicada, nova: _cmpVersao(publicada.core, _CORE_VERSAO) > 0 };
    } catch (e) {
      return base;
    }
  },

  /**
   * Desenha o selo "v3.2 | c 4.6" dentro do container e, com internet,
   * acrescenta o indicador de core novo (amarelo) ou de core abaixo do
   * mínimo (vermelho). Tocar no selo mostra a explicação.
   * @param {Element|string} container
   * @param {string} versaoApp - versão do app, por exemplo "3.2"
   * @param {object} [opcoes] - { coreMinimo, livro, verificar (padrão true), detalhe (mostra a explicação aberta) }
   * @returns {Element} o elemento do selo
   */
  montarSelo(container, versaoApp, opcoes = {}) {
    const alvo = _resolverContainer(container);
    if (!alvo) throw new Error("versoes.montarSelo: container não encontrado.");
    _injetarEstilos();
    const { coreMinimo, livro } = opcoes;
    const abaixo = !!coreMinimo && _cmpVersao(_CORE_VERSAO, coreMinimo) < 0;
    const el = document.createElement("button");
    el.type = "button";
    el.className = "fx-selo";
    el.setAttribute("data-fx-selo", "");
    const msg = document.createElement("div");
    msg.hidden = !opcoes.detalhe;
    const texto = () => {
      const l = ["v = versão do app, c = versão do core" + (livro ? ", l = versão do Livro das Regras (" + _semV(livro) + ")" : "") + "."];
      return l.join(" ");
    };
    const pintar = (estado) => {
      let ponto = "";
      let aviso = texto();
      let vermelho = false, amarelo = false;
      if (abaixo) {
        ponto = '<span class="fx-selo-ponto fx-vermelho">⚠ c ' + _esc(_semV(coreMinimo)) + "+</span>";
        aviso = "Este app exige o core " + _semV(coreMinimo) + " ou mais novo e está com o " + _CORE_VERSAO + ". Feche e abra o app com internet para atualizar. " + aviso;
        vermelho = true;
      } else if (estado && estado.nova) {
        ponto = '<span class="fx-selo-ponto">⬆ c ' + _esc(estado.publicada.core) + "</span>";
        amarelo = true;
        aviso = "Existe o core " + estado.publicada.core + " (este app usa o " + _CORE_VERSAO + "). Feche e abra o app com internet para atualizar. " + aviso;
      } else if (estado && estado.online) {
        aviso = "Core em dia (versão publicada: " + estado.publicada.core + "). " + aviso;
      }
      el.innerHTML = "<b>" + _esc(versoes.selo(versaoApp)) + "</b>" + ponto;
      el.title = aviso;
      el.setAttribute("aria-label", "Versões: " + versoes.selo(versaoApp) + ". " + aviso);
      msg.textContent = aviso;
      msg.className = "fx-selo-msg" + (vermelho ? " fx-vermelho" : amarelo ? " fx-amarelo" : "");
      el.dataset.estado = abaixo ? "abaixo" : (estado && estado.nova ? "nova" : (estado && estado.online ? "ok" : "desconhecido"));
    };
    pintar(null);
    el.addEventListener("click", () => { msg.hidden = !msg.hidden; });
    alvo.innerHTML = "";
    alvo.appendChild(el);
    alvo.appendChild(msg);
    if (opcoes.verificar !== false) {
      versoes.verificar().then(est => { if (el.isConnected) pintar(est); });
    }
    return el;
  }
};

// ============================================================================
// 23. TESTE DE 15 DIAS, LICENÇA E SOMENTE LEITURA (v4.9, regra 62)
// ============================================================================
/**
 * Como funciona (resumo; o detalhe está no Guia, seção 2.19):
 *  - O cliente usa tudo por 15 DIAS DE USO (v6.9): só contam os dias em que ele
 *    abre o app (vários acessos no mesmo dia contam um), no horário de Brasília,
 *    com teto de 45 dias corridos desde o primeiro acesso. O primeiro acesso é o
 *    campo empresas/{id}.testeInicio (gravado pelo servidor quando a empresa é
 *    criada, ou carimbado pelo administrador nas empresas que já existiam) e os
 *    dias de uso ficam em empresas_uso/{id} = { diasUsados, ultimoUso }.
 *  - Depois disso, só com licença: licenca = "tempo" (com licencaAte) ou
 *    "definitiva". Sem licença, o acesso vira SOMENTE LEITURA: não cria, não
 *    edita e não apaga; continua vendo os registros e exportando o backup.
 *  - O app chama FenixCore.licenca.carregar(db, uid) depois do login e mostra
 *    o aviso com montarAviso(). As regras do Firestore são a trava de verdade;
 *    a do cliente evita o erro feio e só vale depois de carregar/definirAcesso.
 */
const _DIAS_TESTE = 15;        // dias DE USO do teste gratuito (v6.9, regra 62)
const _DIAS_TETO_TESTE = 45;   // teto de dias corridos desde o primeiro acesso (v6.9)
const _FUSO_BR_MS = 3 * 60 * 60 * 1000; // Brasília = UTC-3 (sem horário de verão desde 2019)
/** Número do dia (inteiro) no horário de Brasília. */
function _diaBR(d) { return Math.floor((d.getTime() - _FUSO_BR_MS) / _MS_DIA); }
/** Instante 00:00 (Brasília) do dia de número `dia`. */
function _inicioDiaBR(dia) { return new Date(dia * _MS_DIA + _FUSO_BR_MS); }
/** Meio-dia (Brasília) do dia `dia`: usado para mostrar a data sem erro de fuso. */
function _meioDiaBR(dia) { return new Date(dia * _MS_DIA + _FUSO_BR_MS + 12 * 60 * 60 * 1000); }
const _WHATS_VENDAS = "5579999680880";
let _avisoAutoLigado = true; // v5.1: aviso e leitura automáticos depois do login
let _avisoManual = false;    // v5.1: o app chamou montarAviso e cuida do aviso
const _chaveAcessoLocal = (app) => "fenix_teste_inicio_" + String(app || "app");
const _chaveUsoLocal = (app) => "fenix_teste_uso_" + String(app || "app");
const _chaveLicencaLocal = (app) => "fenix_licenca_local_" + String(app || "app");
const _chaveAcessoCache = (uid) => "fenix_acesso_" + String(uid || "");

function _paraData(v) {
  if (!v) return null;
  if (typeof v.toDate === "function") return v.toDate();
  if (typeof v.seconds === "number") return new Date(v.seconds * 1000);
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  if (typeof v === "number") return new Date(v);
  const d = new Date(String(v));
  return isNaN(d.getTime()) ? null : d;
}
function _ddmmaaaa(d) {
  const p = n => String(n).padStart(2, "0");
  return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear();
}

Object.assign(licenca, {
  /** Dias do teste gratuito. */
  DIAS_TESTE: _DIAS_TESTE,
  /** Teto de dias corridos do teste, desde o primeiro acesso (v6.9). */
  DIAS_TETO_TESTE: _DIAS_TETO_TESTE,
  /** WhatsApp de vendas (só números, com 55). */
  WHATSAPP: _WHATS_VENDAS,

  /**
   * Situação de acesso de uma empresa (ou do espelho licencas/{hash}).
   * @returns {{tipo:string, modo:"teste"|"ativa"|"somente-leitura", podeGravar:boolean, dias:(number|null), fim:(Date|null), motivo:string}}
   *   modo "teste": dentro dos 15 dias de uso e do teto de 45 dias corridos (dias = quantos dias de uso faltam, contando hoje;
   *   diasUsados = dias de uso até hoje; prazoMaximo = último dia possível do teste; v6.9);
   *   modo "ativa": licença por tempo ou definitiva em dia;
   *   modo "somente-leitura": teste encerrado ou licença vencida (motivo: teste-encerrado | licenca-vencida | licenca-sem-prazo; no teste, encerradoPor: dias-de-uso | prazo-maximo).
   *   Empresa sem testeInicio (criada antes da v4.9, ainda não carimbada) fica liberada (motivo "teste-sem-inicio").
   */
  acesso(dados, agora, _app, opcoes) {
    const hoje = agora || new Date();
    const d = dados && typeof dados === "object" ? dados : {};
    const t = String(d.licenca || "").trim().toLowerCase();
    const ate = licenca.dataLimite(d);
    if (t === "definitiva" || t === "tempo") {
      if (ate && ate.getTime() < hoje.getTime())
        return { tipo: t, modo: "somente-leitura", podeGravar: false, dias: 0, fim: ate, motivo: "licenca-vencida" };
      if (t === "tempo" && !ate)
        return { tipo: t, modo: "somente-leitura", podeGravar: false, dias: 0, fim: null, motivo: "licenca-sem-prazo" };
      return { tipo: t, modo: "ativa", podeGravar: true, dias: ate ? Math.ceil((ate.getTime() - hoje.getTime()) / _MS_DIA) : null, fim: ate, motivo: "" };
    }
    const ini = _paraData(d.testeInicio);
    if (!ini) return { tipo: "teste", modo: "teste", podeGravar: true, dias: null, fim: null, motivo: "teste-sem-inicio" };
    // v7.0: prazo do teste configurável (opcoes.diasTeste 1 a 365; padrão 15) e teto em dias corridos
    // (opcoes.diasTeto; padrão 45, ou 3 vezes o prazo configurado quando maior). Sem opções: igual à v6.9.
    const op = opcoes && typeof opcoes === "object" ? opcoes : {};
    const diasTeste = Number.isInteger(op.diasTeste) && op.diasTeste >= 1 && op.diasTeste <= 365 ? op.diasTeste : _DIAS_TESTE;
    const diasTeto = Number.isInteger(op.diasTeto) && op.diasTeto >= diasTeste ? op.diasTeto : Math.max(_DIAS_TETO_TESTE, diasTeste * 3);
    const diaIni = _diaBR(ini), diaHoje = _diaBR(hoje);
    const ult = _paraData(d.ultimoUso);
    const contadorValido = typeof d.diasUsados === "number" && d.diasUsados >= 0 && (!ult || _diaBR(ult) >= diaIni);
    // Dias de uso contando hoje. Com contador: o registrado, mais 1 se hoje ainda não foi registrado.
    // Sem contador (empresa anterior à v6.9 ou ainda sem o primeiro registro): dias corridos desde o início.
    const usados = contadorValido
      ? d.diasUsados + ((!ult || _diaBR(ult) < diaHoje) ? 1 : 0)
      : Math.max(1, diaHoje - diaIni + 1);
    const limiteDia = diaIni + diasTeto;                  // primeiro dia fora do teto
    const fim = _inicioDiaBR(limiteDia);                  // quando o prazo máximo acaba
    const prazoMaximo = _meioDiaBR(limiteDia - 1);        // último dia possível (para mostrar)
    if (usados > diasTeste)
      return { tipo: "teste", modo: "somente-leitura", podeGravar: false, dias: 0, fim, prazoMaximo, diasUsados: diasTeste, motivo: "teste-encerrado", encerradoPor: "dias-de-uso" };
    if (diaHoje >= limiteDia)
      return { tipo: "teste", modo: "somente-leitura", podeGravar: false, dias: 0, fim, prazoMaximo, diasUsados: usados, motivo: "teste-encerrado", encerradoPor: "prazo-maximo" };
    const restantes = Math.min(diasTeste - usados + 1, limiteDia - diaHoje);
    return { tipo: "teste", modo: "teste", podeGravar: true, dias: restantes, fim, prazoMaximo, diasUsados: usados, motivo: "" };
  },

  /** Texto único para o usuário (português claro). Vazio quando a licença está em dia. */
  mensagem(a) {
    if (!a) return "";
    if (a.modo === "teste" && a.dias != null)
      return "Teste gratuito: " + (a.dias === 1 ? "resta 1 dia de uso" : "restam " + a.dias + " dias de uso")
        + " (só contam os dias em que você abre o app" + (a.prazoMaximo ? "; prazo máximo: " + _ddmmaaaa(a.prazoMaximo) : "") + ").";
    if (a.modo === "somente-leitura")
      return (a.motivo === "licenca-vencida" || a.motivo === "licenca-sem-prazo" ? "Sua licença venceu." : "Seu período de teste terminou.")
        + " Você pode consultar os registros e exportar o backup. Para voltar a criar, editar e apagar, adquira uma licença.";
    return "";
  },

  /**
   * Lê o vínculo do usuário e a empresa, calcula o acesso e o guarda para os
   * módulos de gravação do core. Chame depois do login. Sem vínculo, ou sem
   * conseguir ler (offline sem cache), usa a última situação guardada no
   * aparelho; sem nada guardado, não trava.
   */
  async carregar(db, uid) {
    let a = null;
    try {
      const v = await getDoc(doc(db, "usuarios_empresa", uid));
      if (v.exists() && v.data().empresaId) {
        const empId = v.data().empresaId;
        const e = await getDoc(doc(db, "empresas", empId));
        const dadosEmp = e.exists() ? e.data() : {};
        // v6.9: dias de uso do teste (coleção empresas_uso). Se faltar ou for recusada, vale o cálculo por dias corridos.
        let uso = null;
        try { uso = await licenca.lerUso(db, empId); } catch (x) { uso = null; }
        let dados = uso ? { ...dadosEmp, diasUsados: uso.diasUsados, ultimoUso: uso.ultimoUso } : dadosEmp;
        a = licenca.acesso(dados, undefined, _nomeAppChamador);
        if (a.tipo === "teste" && a.modo === "teste" && !a.motivo) {
          try {
            const novo = await licenca.registrarUso(db, empId, dadosEmp);
            dados = { ...dadosEmp, diasUsados: novo.diasUsados, ultimoUso: novo.ultimoUso };
            a = licenca.acesso(dados, undefined, _nomeAppChamador);
          } catch (x) { /* offline ou regras antigas: segue com o cálculo acima */ }
        }
        a = { ...a, empresaId: empId };
        try { localStorage.setItem(_chaveAcessoCache(uid), JSON.stringify({ modo: a.modo, tipo: a.tipo, podeGravar: a.podeGravar, dias: a.dias, fimMs: a.fim ? a.fim.getTime() : null, prazoMs: a.prazoMaximo ? a.prazoMaximo.getTime() : null, diasUsados: a.diasUsados != null ? a.diasUsados : null, motivo: a.motivo, empresaId: a.empresaId })); } catch (x) { /* ok */ }
      } else if (v.exists() === false) {
        a = { tipo: "teste", modo: "ativa", podeGravar: true, dias: null, fim: null, motivo: "sem-empresa", empresaId: null };
      }
    } catch (err) {
      try {
        const c = JSON.parse(localStorage.getItem(_chaveAcessoCache(uid)) || "null");
        if (c) a = { tipo: c.tipo, modo: c.modo, podeGravar: !!c.podeGravar, dias: c.dias, fim: c.fimMs ? new Date(c.fimMs) : null, prazoMaximo: c.prazoMs ? new Date(c.prazoMs) : null, diasUsados: c.diasUsados, motivo: c.motivo, empresaId: c.empresaId };
      } catch (x) { /* ok */ }
    }
    if (!a) a = { tipo: "teste", modo: "ativa", podeGravar: true, dias: null, fim: null, motivo: "sem-leitura", empresaId: null };
    _acessoAtual = a;
    return a;
  },

  /**
   * v6.9: lê o contador de dias de uso do teste (empresas_uso/{empresaId}).
   * @returns {Promise<{diasUsados:number, ultimoUso:(Date|null)}|null>} null se ainda não existe
   */
  async lerUso(db, empresaId) {
    const s = await getDoc(doc(db, "empresas_uso", empresaId));
    if (!s.exists()) return null;
    const u = s.data();
    return { diasUsados: Number(u.diasUsados) || 0, ultimoUso: _paraData(u.ultimoUso) };
  },

  /**
   * v6.9: registra o dia de hoje (horário de Brasília) no contador do teste, no máximo uma vez por dia.
   * Chamado sozinho por carregar(). Na primeira vez, empresas antigas começam contando os dias corridos
   * já passados desde o testeInicio (as regras do Firestore só aceitam esse valor).
   * @param {object} dadosEmpresa - documento da empresa (para o testeInicio)
   * @returns {Promise<{diasUsados:number, ultimoUso:Date}>}
   */
  async registrarUso(db, empresaId, dadosEmpresa) {
    const ref = doc(db, "empresas_uso", empresaId);
    const s = await getDoc(ref);
    const diaHoje = _diaBR(new Date());
    const u = s.exists() ? s.data() : null;
    const ult = u ? _paraData(u.ultimoUso) : null;
    if (u && ult && _diaBR(ult) >= diaHoje) return { diasUsados: Number(u.diasUsados) || 0, ultimoUso: ult };
    let novo;
    if (u && typeof u.diasUsados === "number") novo = u.diasUsados + 1;
    else {
      const ini = _paraData(dadosEmpresa && dadosEmpresa.testeInicio);
      novo = ini ? Math.max(1, diaHoje - _diaBR(ini) + 1) : 1;
    }
    await setDoc(ref, { diasUsados: novo, ultimoUso: serverTimestamp() });
    return { diasUsados: novo, ultimoUso: new Date() };
  },

  /**
   * v5.1: liga (padrão) ou desliga o aviso e a leitura automáticos do acesso depois do login.
   * Só desligue em app que cuida disso sozinho e não usa criarModuloAuth.
   */
  automatico(ligado) { _avisoAutoLigado = ligado !== false; if (!_avisoAutoLigado) licenca._removerAvisoAuto(); return _avisoAutoLigado; },
  /** Interno: chamado pelo criarModuloAuth a cada mudança de login. */
  _autoUsuario(u) {
    if (!_avisoAutoLigado || typeof document === "undefined") return;
    if (!u) { licenca._removerAvisoAuto(); return; }
    if (!_db) return;
    licenca.carregar(_db, u.uid).then((a) => { if (!_avisoManual) licenca._avisoAuto(a); }).catch(() => {});
  },
  _removerAvisoAuto() {
    if (typeof document === "undefined") return;
    document.querySelectorAll("[data-fx-aviso-auto],[data-fx-aviso-auto-espaco]").forEach((n) => n.remove());
  },
  _avisoAuto(a) {
    licenca._removerAvisoAuto();
    if (!a || a.podeGravar === undefined || !document.body) return;
    const msg = licenca.mensagem(a);
    if (!msg) return;
    const leitura = a.modo === "somente-leitura";
    try { if (!leitura && sessionStorage.getItem("fx_aviso_auto_fechado") === "1") return; } catch (e) { /* ok */ }
    _injetarEstilos();
    const link = "https://wa.me/" + _WHATS_VENDAS + "?text=" + encodeURIComponent("Olá! Gostaria de adquirir uma licença.");
    const box = document.createElement("div");
    box.className = "fx-aviso-auto" + (leitura ? " fx-vermelho" : "");
    box.setAttribute("role", "status");
    box.setAttribute("data-fx-aviso-auto", a.modo);
    box.innerHTML = "<span>" + _esc(msg) + '</span><a href="' + _esc(link) + '" target="_blank" rel="noopener">Falar no WhatsApp</a>' + (leitura ? "" : '<button type="button" aria-label="Fechar aviso">×</button>');
    const espaco = document.createElement("div");
    espaco.setAttribute("data-fx-aviso-auto-espaco", "1");
    document.body.appendChild(espaco);
    document.body.appendChild(box);
    espaco.style.height = box.offsetHeight + "px";
    const fechar = box.querySelector("button");
    if (fechar) fechar.addEventListener("click", () => { try { sessionStorage.setItem("fx_aviso_auto_fechado", "1"); } catch (e) { /* ok */ } licenca._removerAvisoAuto(); });
  },

  /** Define o acesso à mão (apps sem login: use com acessoLocal). */
  definirAcesso(a) { _acessoAtual = a || null; return _acessoAtual; },
  /** Último acesso definido ou carregado (null = sem trava no cliente). */
  acessoAtual() { return _acessoAtual; },
  /** true se o acesso atual permite criar, editar e apagar. */
  podeGravar() { return !_acessoAtual || _acessoAtual.podeGravar !== false; },
  /** Lança erro (codigo FENIX_SOMENTE_LEITURA) se o acesso for somente leitura. Use antes de gravar. */
  exigirGravacao() {
    if (!licenca.podeGravar()) {
      const e = new Error(licenca.mensagem(_acessoAtual));
      e.codigo = "FENIX_SOMENTE_LEITURA";
      throw e;
    }
    return true;
  },

  /**
   * Desenha o aviso no container: amarelo durante o teste, vermelho em somente
   * leitura, com o botão "Falar no WhatsApp". Não desenha nada com licença em dia.
   * @param {Element|string} container
   * @param {object} a - resultado de acesso()/carregar()
   * @param {object} [opcoes] - { whatsapp, textoBotao }
   */
  montarAviso(container, a, opcoes = {}) {
    const alvo = _resolverContainer(container);
    if (!alvo) throw new Error("licenca.montarAviso: container não encontrado.");
    _avisoManual = true; licenca._removerAvisoAuto();
    _injetarEstilos();
    alvo.innerHTML = "";
    const msg = licenca.mensagem(a);
    if (!msg) return a;
    const nome = opcoes.nomeApp ? " Gostaria de adquirir a licença do " + opcoes.nomeApp + "." : " Gostaria de adquirir uma licença.";
    const link = "https://wa.me/" + (opcoes.whatsapp || _WHATS_VENDAS) + "?text=" + encodeURIComponent("Olá!" + nome);
    const box = document.createElement("div");
    box.className = "fx-aviso-lic" + (a.modo === "somente-leitura" ? " fx-vermelho" : "");
    box.setAttribute("role", "status");
    box.setAttribute("data-fx-aviso-licenca", a.modo);
    box.innerHTML = "<span>" + _esc(msg) + '</span><a href="' + _esc(link) + '" target="_blank" rel="noopener">' + _esc(opcoes.textoBotao || "Falar no WhatsApp") + "</a>";
    alvo.appendChild(box);
    return a;
  },

  /**
   * Para app SEM login e sem banco: conta os dias de uso do teste NESTE aparelho (v6.9: 15 dias de uso, teto
   * de 45 corridos; v7.0: `opcoes` { diasTeste, diasTeto } muda o prazo, ex.: o trialDias de configRemota). Limpar os dados do navegador reinicia a contagem, a menos que o cliente restaure um
   * backup feito pelo app (o backup leva a marca `_fenixTeste`; ver backup.aplicarTeste). Só app com banco
   * trava de verdade. Se o aparelho tem licença ativada (ativarLocal), vale a licença.
   */
  acessoLocal(nomeApp, agora, opcoes) {
    const hoje = agora || new Date();
    let lic = null;
    try { lic = JSON.parse(localStorage.getItem(_chaveLicencaLocal(nomeApp)) || "null"); } catch (e) { lic = null; }
    if (lic) {
      const a = licenca.acesso({ licenca: lic.licenca, licencaAte: lic.licencaAte }, hoje);
      if (a.modo === "ativa") return a;
    }
    const uso = licenca._usoLocal(nomeApp, hoje, true);
    return licenca.acesso({ licenca: "teste", testeInicio: uso.inicio, diasUsados: uso.diasUsados, ultimoUso: _inicioDiaBR(uso.ultimoDia) }, hoje, undefined, opcoes);
  },

  /**
   * Interno (v6.9): lê, migra e (se `registrar`) conta o dia de hoje no contador local do teste.
   * @returns {{inicio:string, diasUsados:number, ultimoDia:number}} início em ISO, dias usados e número do último dia contado
   */
  _usoLocal(nomeApp, agora, registrar) {
    const hoje = agora || new Date();
    const diaHoje = _diaBR(hoje);
    let o = null;
    try { o = JSON.parse(localStorage.getItem(_chaveUsoLocal(nomeApp)) || "null"); } catch (e) { o = null; }
    const ok = o && typeof o.inicio === "string" && !isNaN(new Date(o.inicio).getTime()) && Number.isFinite(o.diasUsados) && Number.isFinite(o.ultimoDia);
    if (!ok) {
      let iniAntigo = null;
      try { iniAntigo = localStorage.getItem(_chaveAcessoLocal(nomeApp)); } catch (e) { iniAntigo = null; }
      const dIni = iniAntigo ? new Date(iniAntigo) : null;
      if (dIni && !isNaN(dIni.getTime())) {
        // migração da regra antiga (dias corridos): os dias já passados contam como usados
        o = { inicio: dIni.toISOString(), diasUsados: Math.max(0, diaHoje - _diaBR(dIni)), ultimoDia: diaHoje - 1 };
      } else {
        o = { inicio: hoje.toISOString(), diasUsados: 0, ultimoDia: diaHoje - 1 };
      }
    }
    if (registrar && o.ultimoDia < diaHoje) { o.diasUsados += 1; o.ultimoDia = diaHoje; }
    if (registrar) { try { localStorage.setItem(_chaveUsoLocal(nomeApp), JSON.stringify(o)); } catch (e) { /* ok */ } }
    return o;
  },

  /**
   * App sem login: o cliente digita o e-mail da compra; se o espelho
   * licencas/{hash} tem licença em dia, ela fica guardada neste aparelho.
   * Devolve o acesso resultante. (O espelho é consultável por quem souber o
   * e-mail: é uma trava leve, própria de app sem login.)
   */
  async ativarLocal(db, nomeApp, email) {
    const snap = await getDoc(doc(db, "licencas", await licenca.hashEmail(email)));
    const dados = snap.exists() ? snap.data() : null;
    const a = licenca.acesso(dados || { licenca: "teste" });
    if (dados && a.modo === "ativa") {
      const ate = licenca.dataLimite(dados);
      try { localStorage.setItem(_chaveLicencaLocal(nomeApp), JSON.stringify({ licenca: dados.licenca, licencaAte: ate ? ate.toISOString() : null })); } catch (e) { /* ok */ }
    }
    return a;
  }
});

// ============================================================================
// 24. ADMINISTRAÇÃO: EQUIPE FÊNIX E CLIENTES (v4.9, regra 63)
// ============================================================================
/**
 * Usado pela página fenix-admin.html. A segurança é das regras do Firestore:
 * aqui só ficam as chamadas. Níveis:
 *   admin     tudo, inclusive gerir a equipe;
 *   comercial concede, prorroga e revoga licenças;
 *   suporte   só consulta clientes.
 * Administradores raiz (não dependem do banco, nunca ficam trancados para fora):
 * os e-mails de EMAILS_RAIZ, desde que verificados pelo Google.
 * Equipe no banco: equipe_fenix/{e-mail em minúsculas} = { email, nome, nivel, ativo, criadoPor, criadoEm }.
 * Hierarquia (v6.6): Supremo (fenicris@gmail.com) > raiz > administradores > auxiliares. Ninguém apaga administrador, exceto o Supremo; administrador gere só os auxiliares que criou.
 */
const _ADMIN_RAIZ = ["fenicris@gmail.com", "fenicris.dev@gmail.com", "trampodofenix@gmail.com", "baudofenix@gmail.com"];
/** v6.6: o Supremo é o único que remove/altera administradores e auxiliares criados por outros. Trocar exige editar aqui e no firestore.rules. */
const _SUPREMO = "fenicris@gmail.com";
const _NIVEIS = { admin: "Administrador", comercial: "Comercial", suporte: "Suporte" };
const _emailMin = (e) => String(e || "").trim().toLowerCase();

const admin = {
  EMAILS_RAIZ: Object.freeze(_ADMIN_RAIZ.slice()),
  NIVEIS: Object.freeze({ ..._NIVEIS }),
  SUPREMO: _SUPREMO,

  /** true se o usuário (objeto do Firebase Auth) é administrador raiz. */
  ehRaiz(usuario) {
    return !!usuario && usuario.emailVerified === true && _ADMIN_RAIZ.includes(_emailMin(usuario.email));
  },
  /** v6.6: true se o usuário é o Supremo (e-mail verificado). */
  ehSupremo(usuario) {
    return !!usuario && usuario.emailVerified === true && _emailMin(usuario.email) === _SUPREMO;
  },
  /** Nível do usuário: "admin" | "comercial" | "suporte" | null (sem acesso). */
  async meuNivel(db, usuario) {
    if (!usuario || !usuario.email || usuario.emailVerified !== true) return null;
    if (admin.ehRaiz(usuario)) return "admin";
    const snap = await getDoc(doc(db, "equipe_fenix", _emailMin(usuario.email)));
    const d = snap.exists() ? snap.data() : null;
    return d && d.ativo === true && _NIVEIS[d.nivel] ? d.nivel : null;
  },
  /** O nível pode a ação? ações: "ver" (suporte+), "licenca" (comercial+), "equipe" (admin). */
  pode(nivel, acao) {
    const ordem = { suporte: 1, comercial: 2, admin: 3 };
    const exige = { ver: 1, licenca: 2, equipe: 3 }[acao];
    return !!exige && (ordem[nivel] || 0) >= exige;
  },

  equipe: {
    async listar(db) {
      const snaps = await getDocs(collection(db, "equipe_fenix"));
      return snaps.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => String(a.nome || a.email).localeCompare(String(b.nome || b.email)));
    },
    /**
     * v6.6: o usuário pode alterar/remover este membro? (as regras do Firestore são a barreira real)
     * Supremo: qualquer um. Administrador: só auxiliar (comercial/suporte) criado por ele mesmo.
     * Documento sem `criadoPor` (anterior à v6.6): só o Supremo.
     */
    podeGerir(usuario, membro) {
      if (!usuario || usuario.emailVerified !== true || !membro) return false;
      if (admin.ehSupremo(usuario)) return true;
      return membro.nivel !== "admin" && !!membro.criadoPor && _emailMin(membro.criadoPor) === _emailMin(usuario.email);
    },
    /**
     * Cria ou atualiza um colaborador: { email, nome, nivel, ativo }.
     * v6.6: `por` = e-mail de quem está criando (obrigatório ao CRIAR; grava criadoPor/criadoEm, que nunca mais mudam).
     */
    async salvar(db, m, por) {
      const email = _emailMin(m && m.email);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Informe um e-mail válido.");
      if (!_NIVEIS[m.nivel]) throw new Error("Escolha o nível: administrador, comercial ou suporte.");
      const ref = doc(db, "equipe_fenix", email);
      const dados = { email, nome: String(m.nome || "").trim(), nivel: m.nivel, ativo: m.ativo !== false, atualizadoEm: serverTimestamp() };
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        const p = _emailMin(por);
        if (!p) throw new Error("Informe quem está criando o colaborador (3º argumento).");
        dados.criadoPor = p; dados.criadoEm = serverTimestamp();
      }
      await setDoc(ref, dados, { merge: true });
      return true;
    },
    excluir(db, email) { return deleteDoc(doc(db, "equipe_fenix", _emailMin(email))).then(() => true); }
  },

  clientes: {
    /** Todas as empresas, com o acesso já calculado (campo `acesso`). */
    async listar(db) {
      const snaps = await getDocs(collection(db, "empresas"));
      // v7.0: junta o contador de dias de uso (empresas_uso); se a leitura for negada, vale a conta por dias corridos
      const uso = {};
      try { (await getDocs(collection(db, "empresas_uso"))).docs.forEach((d) => { const u = d.data() || {}; uso[d.id] = { diasUsados: u.diasUsados, ultimoUso: u.ultimoUso }; }); } catch (e) { /* sem contador */ }
      return snaps.docs.map(d => ({ id: d.id, ...d.data() }))
        .map(e => ({ ...e, acesso: licenca.acesso(uso[e.id] ? { ...e, ...uso[e.id] } : e) }))
        .sort((a, b) => String(a.nome || "").localeCompare(String(b.nome || "")));
    },
    /**
     * Define a licença: tipo "teste" | "tempo" | "definitiva"; `ate` (Date) é obrigatório em "tempo".
     * Atualiza também o espelho licencas/{hash do e-mail do dono} (login Google, regra 58).
     */
    async definirLicenca(db, empresaId, { tipo, ate, obs, por }) {
      if (!["teste", "tempo", "definitiva"].includes(tipo)) throw new Error("Tipo de licença inválido.");
      if (tipo === "tempo" && !(ate instanceof Date && !isNaN(ate.getTime()))) throw new Error("Licença por tempo precisa de uma data de término.");
      const ref = doc(db, "empresas", empresaId);
      const snap = await getDoc(ref);
      if (!snap.exists()) throw new Error("Empresa não encontrada.");
      await updateDoc(ref, {
        licenca: tipo, licencaAte: tipo === "tempo" ? ate : (ate || null),
        licencaObs: String(obs || ""), licencaPor: _emailMin(por), licencaEm: serverTimestamp()
      });
      const dono = snap.data().donoEmail;
      if (dono) {
        const h = await licenca.hashEmail(dono);
        if (tipo === "teste") await deleteDoc(doc(db, "licencas", h));
        else await setDoc(doc(db, "licencas", h), { licenca: tipo, licencaAte: tipo === "tempo" ? ate : (ate || null), atualizadoEm: serverTimestamp() });
        // v7.0: nuvem exclusiva de assinantes (regra 88): licença definitiva concede, voltar a teste revoga; "tempo" não muda nada.
        try {
          if (tipo === "definitiva") await admin.assinantes.conceder(db, dono, { por, nome: snap.data().nome });
          else if (tipo === "teste") await admin.assinantes.revogar(db, dono);
        } catch (e) { /* a licença já foi gravada; o administrador ajusta assinantes_nuvem à mão */ }
      }
      return true;
    },
    /**
     * Soma `dias` DE USO ao teste (v6.9): devolve `dias` dias ao contador (mínimo: hoje conta) e, se preciso,
     * adianta o testeInicio para que o teto de 45 dias corridos não corte os dias somados.
     */
    async prorrogarTeste(db, empresaId, dias) {
      const n = Math.floor(Number(dias));
      if (!(n > 0)) throw new Error("Informe quantos dias somar (número inteiro maior que zero).");
      const ref = doc(db, "empresas", empresaId);
      const snap = await getDoc(ref);
      if (!snap.exists()) throw new Error("Empresa não encontrada.");
      const emp = snap.data();
      let uso = null;
      try { uso = await licenca.lerUso(db, empresaId); } catch (x) { uso = null; }
      const a = licenca.acesso(uso ? { ...emp, diasUsados: uso.diasUsados, ultimoUso: uso.ultimoUso } : emp);
      if (a.tipo !== "teste") throw new Error("Esta empresa não está em teste.");
      const ini = _paraData(emp.testeInicio);
      if (!ini) throw new Error("Esta empresa ainda não tem o início do teste carimbado.");
      const diaHoje = _diaBR(new Date());
      const usadosAgora = a.encerradoPor === "dias-de-uso" ? _DIAS_TESTE + 1 : (a.diasUsados != null ? a.diasUsados : 1);
      const novoUsados = Math.max(1, usadosAgora - n); // hoje conta como usado
      const restantes = _DIAS_TESTE - novoUsados + 1;
      const diaIniMin = diaHoje + restantes - _DIAS_TETO_TESTE;
      const novoDiaIni = Math.min(diaHoje, Math.max(_diaBR(ini) + n, diaIniMin));
      await updateDoc(ref, { testeInicio: _meioDiaBR(novoDiaIni) });
      await setDoc(doc(db, "empresas_uso", empresaId), { diasUsados: novoUsados, ultimoUso: serverTimestamp() });
      return true;
    },
    /** Recomeça o teste: novo primeiro acesso (agora) e contador de dias de uso zerado. */
    async reiniciarTeste(db, empresaId) {
      await updateDoc(doc(db, "empresas", empresaId), { testeInicio: serverTimestamp() });
      await setDoc(doc(db, "empresas_uso", empresaId), { diasUsados: 0, ultimoUso: null });
      return true;
    },
    /**
     * Carimba testeInicio (agora) nas empresas que ainda não têm e não são licenciadas.
     * Rode UMA VEZ logo depois de publicar as regras da v4.9: é o "15 dias a partir da publicação".
     * @returns {Promise<number>} quantas empresas foram carimbadas
     */
    async carimbarSemInicio(db) {
      const snaps = await getDocs(collection(db, "empresas"));
      const alvo = snaps.docs.filter(d => { const x = d.data(); const t = String(x.licenca || "").toLowerCase(); return !x.testeInicio && t !== "definitiva" && t !== "tempo"; });
      for (let i = 0; i < alvo.length; i += 400) {
        const lote = writeBatch(db);
        alvo.slice(i, i + 400).forEach(d => lote.update(d.ref, { testeInicio: serverTimestamp() }));
        await lote.commit();
      }
      return alvo.length;
    }
  }
};

// ============================================================================
// 25. SEGURANÇA DE TEXTO E VERSÃO DO ESQUEMA DOS DADOS (v5.0, regras 64 e 65)
// ============================================================================
/**
 * seguranca (regra 64): todo texto que veio do usuário, de importação ou do banco
 * e vai para a tela por innerHTML passa por aqui. Prefira textContent; use estas
 * funções só quando precisar montar HTML.
 *   seguranca.escaparHTML(v)          troca & < > " ' ` por entidades (null vira "")
 *   seguranca.html`<b>${nome}</b>`    modelo que escapa cada ${valor}; arrays são juntados; o resultado
 *                                     pode ir direto em innerHTML e dentro de outro html`` sem escapar de novo
 *   seguranca.bruto(trecho)           marca um trecho que JÁ é HTML seu (nunca texto de usuário)
 *   seguranca.urlSegura(u)            só http, https, mailto e tel; o resto vira "#"
 */
const _ENT = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" };
const seguranca = {
  escaparHTML(v) {
    return String(v === null || v === undefined ? "" : v).replace(/[&<>"'`]/g, c => _ENT[c]);
  },
  bruto(trecho) { const t = String(trecho); return { __fenixHtml: t, toString() { return t; } }; },
  html(partes, ...valores) {
    const um = (v) => Array.isArray(v) ? v.map(um).join("")
      : (v && typeof v === "object" && "__fenixHtml" in v) ? v.__fenixHtml
      : seguranca.escaparHTML(v);
    return seguranca.bruto(partes.reduce((acc, p, i) => acc + p + (i < valores.length ? um(valores[i]) : ""), ""));
  },
  urlSegura(u) {
    try {
      const x = new URL(String(u || ""), "https://fenix.invalid/");
      return ["http:", "https:", "mailto:", "tel:"].includes(x.protocol) ? String(u) : "#";
    } catch (e) { return "#"; }
  }
};

/**
 * esquema (regra 65): versão do formato dos dados guardados no aparelho.
 *   esquema.versao(chave)                              versão gravada (1 se ainda não houver)
 *   esquema.migrar(chave, versaoAtual, { 2: f, 3: g }) se a versão gravada for menor, guarda uma
 *       cópia em `${chave}__backup_v<antiga>`, aplica as funções na ordem (cada uma recebe o objeto
 *       lido do JSON e devolve o novo; se devolver undefined, vale o mesmo objeto alterado) e grava.
 *       Em erro, devolve os dados originais e { migrado: false, erro }.
 * Retorna { migrado, de, para, backup?, erro? }. Nunca apaga dados.
 */
const esquema = {
  versao(chave) {
    try { return Number(localStorage.getItem("fenix_esquema_" + chave)) || 1; } catch (e) { return 1; }
  },
  migrar(chave, versaoAtual, migracoes) {
    let bruto = null;
    try { bruto = localStorage.getItem(chave); } catch (e) { return { migrado: false, de: 1, para: versaoAtual, erro: "armazenamento indisponível" }; }
    const de = esquema.versao(chave);
    try {
      if (bruto === null) { localStorage.setItem("fenix_esquema_" + chave, String(versaoAtual)); return { migrado: false, de, para: versaoAtual }; }
      if (de >= versaoAtual) return { migrado: false, de, para: de };
      const backup = chave + "__backup_v" + de;
      localStorage.setItem(backup, bruto);
      let dados = JSON.parse(bruto);
      for (let v = de + 1; v <= versaoAtual; v++) {
        const f = migracoes && migracoes[v];
        if (typeof f === "function") { const r = f(dados); if (r !== undefined) dados = r; }
      }
      localStorage.setItem(chave, JSON.stringify(dados));
      localStorage.setItem("fenix_esquema_" + chave, String(versaoAtual));
      return { migrado: true, de, para: versaoAtual, backup };
    } catch (e) {
      try { localStorage.setItem(chave, bruto); } catch (e2) {}
      return { migrado: false, de, para: versaoAtual, erro: (e && e.message) || "falha na migração" };
    }
  }
};

// ============================================================================
// 26. SAÍDA PROTEGIDA: NÃO PERDER O QUE ESTÁ SENDO EDITADO (v5.2, regra 71)
// ============================================================================
/**
 * saida (regra 71): nenhuma tela com edição em andamento fecha sem perguntar.
 *   saida.confirmar(mensagem, { textoSair, textoFicar })   Promise<boolean>: true = sair, false = ficar.
 *       Janela com botões de 44 px; o foco começa em "Continuar editando"; ESC e toque fora = ficar.
 *   saida.guardar(fecharFn, temAlteracoes, { mensagem, sempre })   devolve uma função para o botão
 *       Fechar/Voltar/Cancelar: se houver alterações (ou sempre: true) pergunta antes de chamar fecharFn.
 *   saida.proteger({ temAlteracoes, mensagem, sempre, aoSair, puxarParaAtualizar })   protege a tela inteira:
 *       (a) fechar a aba ou recarregar: aviso do navegador; (b) botão Voltar do celular: pergunta e fica;
 *       (c) puxar a tela para baixo para atualizar fica desligado (overscroll-behavior). Devolve
 *       { liberar() }: chame depois de salvar ou quando a tela deixar de precisar de proteção.
 *   saida.formulario(form)   devolve { tem(), marcarSalvo() }: compara os campos de agora com os de quando
 *       a função foi chamada (ou do último marcarSalvo); serve de temAlteracoes.
 */
const _SAIDA_ESTILO_ID = "fx-saida-estilos";
const saida = {
  confirmar(mensagem, opcoes) {
    const o = opcoes || {};
    return new Promise((resolve) => {
      if (typeof document === "undefined") { resolve(true); return; }
      if (!document.getElementById(_SAIDA_ESTILO_ID)) {
        const st = document.createElement("style"); st.id = _SAIDA_ESTILO_ID;
        st.textContent = ".fx-saida-fundo{position:fixed;inset:0;z-index:2147483600;background:rgba(2,7,51,.55);display:flex;align-items:center;justify-content:center;padding:16px}" +
          ".fx-saida-caixa{background:#fff;color:#020733;border-radius:14px;max-width:380px;width:100%;padding:18px;box-shadow:0 8px 28px rgba(2,7,51,.35);font:16px/1.4 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}" +
          ".fx-saida-caixa p{margin:0 0 14px}.fx-saida-bt{display:flex;flex-direction:column;gap:8px}" +
          ".fx-saida-bt button{min-height:44px;border-radius:10px;border:2px solid #0076CE;font:inherit;font-weight:600;cursor:pointer}" +
          ".fx-saida-ficar{background:#0076CE;color:#fff}.fx-saida-sair{background:#fff;color:#0076CE}" +
          ".fx-saida-bt button:focus-visible{outline:3px solid #ffcb00;outline-offset:2px}";
        document.head.appendChild(st);
      }
      const ativo = document.activeElement;
      const fundo = document.createElement("div"); fundo.className = "fx-saida-fundo"; fundo.setAttribute("data-fx-saida", "1");
      const caixa = document.createElement("div"); caixa.className = "fx-saida-caixa"; caixa.setAttribute("role", "alertdialog"); caixa.setAttribute("aria-modal", "true");
      const p = document.createElement("p"); p.textContent = mensagem || "Você tem alterações que ainda não foram salvas. Deseja sair mesmo assim?";
      const bt = document.createElement("div"); bt.className = "fx-saida-bt";
      const ficar = document.createElement("button"); ficar.type = "button"; ficar.className = "fx-saida-ficar"; ficar.textContent = o.textoFicar || "Continuar editando";
      const sair = document.createElement("button"); sair.type = "button"; sair.className = "fx-saida-sair"; sair.textContent = o.textoSair || "Sair sem salvar";
      bt.appendChild(ficar); bt.appendChild(sair); caixa.appendChild(p); caixa.appendChild(bt); fundo.appendChild(caixa); document.body.appendChild(fundo);
      const fim = (r) => { document.removeEventListener("keydown", tecla, true); fundo.remove(); try { if (ativo && ativo.focus) ativo.focus(); } catch (e) { /* ok */ } resolve(r); };
      const tecla = (ev) => { if (ev.key === "Escape") { ev.stopPropagation(); fim(false); } };
      document.addEventListener("keydown", tecla, true);
      ficar.addEventListener("click", () => fim(false));
      sair.addEventListener("click", () => fim(true));
      fundo.addEventListener("click", (ev) => { if (ev.target === fundo) fim(false); });
      ficar.focus();
    });
  },

  guardar(fecharFn, temAlteracoes, opcoes) {
    const o = opcoes || {};
    return async function (...args) {
      let pergunta = !!o.sempre;
      try { if (!pergunta && typeof temAlteracoes === "function") pergunta = !!temAlteracoes(); } catch (e) { pergunta = true; }
      if (pergunta && !(await saida.confirmar(o.mensagem, o))) return false;
      await fecharFn.apply(this, args);
      return true;
    };
  },

  proteger(opcoes) {
    const o = opcoes || {};
    if (typeof window === "undefined") return { liberar() {} };
    const tem = () => { try { return o.sempre === true || (typeof o.temAlteracoes === "function" && !!o.temAlteracoes()); } catch (e) { return true; } };
    let ativo = true, perguntando = false;
    const antes = (ev) => { if (ativo && tem()) { ev.preventDefault(); ev.returnValue = ""; return ""; } };
    window.addEventListener("beforeunload", antes);
    let estilo = null;
    if (o.puxarParaAtualizar !== true && typeof document !== "undefined") {
      estilo = document.createElement("style");
      estilo.textContent = "html,body{overscroll-behavior-y:contain}";
      document.head.appendChild(estilo);
    }
    const marca = { fxSaida: 1 };
    try { history.pushState(marca, "", location.href); } catch (e) { /* ok */ }
    const voltar = () => {
      if (!ativo) return;
      if (!tem()) { liberar(); try { history.back(); } catch (e) { /* ok */ } return; }
      try { history.pushState(marca, "", location.href); } catch (e) { /* ok */ }
      if (perguntando) return;
      perguntando = true;
      saida.confirmar(o.mensagem, o).then((sair) => {
        perguntando = false;
        if (!sair) return;
        liberar();
        if (typeof o.aoSair === "function") { try { o.aoSair(); } catch (e) { /* ok */ } }
        try { history.go(-2); } catch (e) { /* ok */ }
      });
    };
    window.addEventListener("popstate", voltar);
    function liberar() {
      if (!ativo) return;
      ativo = false;
      window.removeEventListener("beforeunload", antes);
      window.removeEventListener("popstate", voltar);
      if (estilo) estilo.remove();
    }
    return { liberar };
  },

  formulario(form) {
    const ler = () => {
      const r = [];
      form.querySelectorAll("input, select, textarea").forEach((e, i) => {
        if (e.type === "button" || e.type === "submit" || e.type === "reset" || e.type === "file") return;
        r.push((e.name || e.id || i) + "=" + ((e.type === "checkbox" || e.type === "radio") ? (e.checked ? "1" : "0") : e.value));
      });
      return r.join("\u0001");
    };
    let base = ler();
    return { tem: () => ler() !== base, marcarSalvo: () => { base = ler(); } };
  }
};

// ============================================================================
// 26. COMPARTILHAR E INDICAR (v5.4, regras 74 a 76)
// ============================================================================
/**
 * compartilhar (regra 74): botão "Compartilhar" com WhatsApp, e-mail, copiar link
 *   e as opções do aparelho. Não usa banco.
 *     compartilhar.iniciar({ nomeApp, url, email, container })  uma chamada só: guarda o código de
 *         indicação do link, desenha o botão no container e, se a campanha estiver ligada, mostra o aviso.
 *     compartilhar.montarBotao(container, { nomeApp, url, email, texto })  só o botão.
 *     compartilhar.abrir({ nomeApp, url, email })  abre a janela de compartilhar.
 *     compartilhar.links({ nomeApp, url, codigo })  { link, mensagem, whatsapp, email } (para o app montar o seu).
 *
 * indicacoes (regras 75 e 76): campanha "Compartilhe e ganhe": quem indica ganha 1 ano de acesso a OUTRO
 *   app da lista APPS_PREMIO, só depois que a pessoa indicada CONTRATAR a licença, e o prêmio é liberado
 *   à mão pelo Cristiano (página fenix-admin.html). Nunca há prêmio em dinheiro.
 *     indicacoes.ativa(db)             a campanha está ligada? (config/indicacoes; sem rede vale a última leitura)
 *     indicacoes.definirAtiva(db, sim, por)   liga e desliga (só administrador; usada pela página admin)
 *     indicacoes.avisoAbertura(db, { nomeApp, url, email })   mostra o aviso da campanha (uma vez por sessão)
 *     indicacoes.codigo(email)         código de indicação (10 caracteres) de uma pessoa
 *     indicacoes.capturar()            guarda o código do link ?ind=... (o core já chama ao carregar)
 *     indicacoes.codigoCapturado()     o código guardado neste aparelho (criarEmpresa o grava na empresa)
 *     indicacoes.APPS_PREMIO           a lista manual de apps do prêmio (edite aqui, no core)
 *   admin.indicacoes.listar / liberarPremio  usados pela página fenix-admin.html.
 *   licenca.acesso(dados, agora, app)  com o 3º parâmetro, um prêmio válido para o app libera a gravação.
 */
const _APPS_PREMIO = Object.freeze([
  // Lista manual (regra 75): só entram aqui apps que o Cristiano escolheu. id = nome usado no FenixCore.init().
  Object.freeze({ id: "fenix-gestor-do-tempo", nome: "Gestor do Tempo", url: "https://fenicris-dev.github.io/Fenix-Gestor-do-Tempo/" }),
  Object.freeze({ id: "fenix-capsula-do-tempo", nome: "Cápsula do Tempo", url: "https://fenicris-dev.github.io/Fenix-Capsula-do-Tempo/" }),
  Object.freeze({ id: "fenix-controle-de-compras", nome: "Controle de Compras", url: "https://fenicris-dev.github.io/Fenix-Controle-de-Compras/" })
]);
const _PREMIO_DIAS = 365;
const _chaveInd = "fenix_ind";
const _chaveIndCfg = "fenix_ind_ativa";
const _chaveIndSessao = "fenix_ind_aviso";
const _reCodigoInd = /^[a-f0-9]{10}$/;
const _FX_COMP_ID = "fenix-core-compartilhar";

function _fxCompEstilos() {
  if (typeof document === "undefined" || document.getElementById(_FX_COMP_ID)) return;
  const st = document.createElement("style"); st.id = _FX_COMP_ID;
  st.textContent =
    ".fx-comp-bt{min-height:44px;min-width:44px;padding:0 16px;border-radius:10px;border:2px solid #0076CE;background:#0076CE;color:#fff;font:600 15px/1 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;cursor:pointer}" +
    ".fx-comp-fundo{position:fixed;inset:0;z-index:2147483500;background:rgba(2,7,51,.55);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".fx-comp-caixa{background:#fff;color:#020733;border-radius:14px;max-width:400px;width:100%;max-height:92vh;overflow:auto;padding:18px;box-shadow:0 8px 28px rgba(2,7,51,.35);font:16px/1.4 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}" +
    ".fx-comp-caixa h2{margin:0 0 8px;font-size:19px}.fx-comp-caixa p{margin:0 0 10px}.fx-comp-caixa ul{margin:0 0 10px;padding-left:20px}" +
    ".fx-comp-peq{font-size:13px;color:#4a5170}" +
    ".fx-comp-lista{display:flex;flex-direction:column;gap:8px;margin-top:10px}" +
    ".fx-comp-lista a,.fx-comp-lista button{display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:10px;border:2px solid #0076CE;background:#fff;color:#0076CE;font:inherit;font-weight:600;text-decoration:none;cursor:pointer;padding:0 12px}" +
    ".fx-comp-lista .fx-comp-zap{background:#0076CE;color:#fff}" +
    ".fx-comp-lista a:focus-visible,.fx-comp-lista button:focus-visible,.fx-comp-bt:focus-visible{outline:3px solid #ffcb00;outline-offset:2px}" +
    ".fx-comp-ok{min-height:20px;font-size:14px;color:#0b6b2f;margin:6px 0 0}" +
    ".fx-comp-aviso{font-size:14px;background:#fff8e1;border:1px solid #e6c200;border-radius:8px;padding:8px 10px;margin:10px 0}" +
    ".fx-comp-lista [role=radio]{justify-content:flex-start;text-align:left;padding:8px 12px}" +
    ".fx-comp-lista [role=radio][aria-checked=true]{border-width:3px}" +
    ".fx-comp-lista button:disabled{opacity:.55;cursor:not-allowed}";
  document.head.appendChild(st);
}

function _fxCompJanela(montar, fixa, aoFechar) {
  _fxCompEstilos();
  const ativo = document.activeElement;
  const fundo = document.createElement("div"); fundo.className = "fx-comp-fundo"; fundo.setAttribute("data-fx-compartilhar", "1");
  const caixa = document.createElement("div"); caixa.className = "fx-comp-caixa"; caixa.setAttribute("role", "dialog"); caixa.setAttribute("aria-modal", "true");
  fundo.appendChild(caixa); document.body.appendChild(fundo);
  const fechar = () => { document.removeEventListener("keydown", tecla, true); fundo.remove(); try { if (ativo && ativo.focus) ativo.focus(); } catch (e) { /* ok */ } };
  // fixa (v5.5): janela que só fecha pelos botões (a pergunta do primeiro acesso, regra 77)
  const tecla = (ev) => { if (ev.key === "Escape") { ev.stopPropagation(); if (!fixa) { fechar(); if (aoFechar) aoFechar(); } } };
  document.addEventListener("keydown", tecla, true);
  fundo.addEventListener("click", (ev) => { if (ev.target === fundo && !fixa) { fechar(); if (aoFechar) aoFechar(); } });
  montar(caixa, fechar);
  return { fechar };
}

const compartilhar = {
  /** Monta os endereços de compartilhamento. url padrão: o endereço atual sem ?parâmetros. */
  links(o) {
    o = o || {};
    let base = o.url;
    if (!base && typeof location !== "undefined") base = location.origin + location.pathname;
    base = String(base || "https://fenicris-dev.github.io/Fenix-Core/");
    let link = base;
    if (o.codigo && _reCodigoInd.test(String(o.codigo))) link = base + (base.indexOf("?") >= 0 ? "&" : "?") + "ind=" + o.codigo;
    const nome = String(o.nomeApp || "este aplicativo");
    const mensagem = "Conheça o " + nome + ", da Fênix Soluções Tecnológicas: " + link;
    return {
      link, mensagem,
      whatsapp: "https://wa.me/?text=" + encodeURIComponent(mensagem),
      email: "mailto:?subject=" + encodeURIComponent("Conheça o " + nome) + "&body=" + encodeURIComponent(mensagem)
    };
  },

  /** Abre a janela de compartilhar (WhatsApp, e-mail, copiar link, opções do aparelho). */
  async abrir(o) {
    o = o || {};
    if (typeof document === "undefined") return null;
    let codigo = null;
    try { if (o.email) codigo = await indicacoes.codigo(o.email); } catch (e) { codigo = null; }
    const L = compartilhar.links({ nomeApp: o.nomeApp, url: o.url, codigo });
    return _fxCompJanela((caixa, fechar) => {
      caixa.innerHTML = "<h2>" + _esc(o.titulo || "Compartilhar") + "</h2><p>Indique o " + _esc(o.nomeApp || "aplicativo") + " para quem pode gostar.</p>" +
        '<div class="fx-comp-lista">' +
        '<a class="fx-comp-zap" href="' + _esc(L.whatsapp) + '" target="_blank" rel="noopener">Enviar por WhatsApp</a>' +
        '<a href="' + _esc(L.email) + '">Enviar por e-mail</a>' +
        '<button type="button" data-fx-copiar>Copiar link</button>' +
        (typeof navigator !== "undefined" && navigator.share ? '<button type="button" data-fx-mais>Mais opções</button>' : "") +
        '<button type="button" data-fx-fechar>Fechar</button></div><p class="fx-comp-ok" role="status" aria-live="polite"></p>';
      const ok = caixa.querySelector(".fx-comp-ok");
      caixa.querySelector("[data-fx-fechar]").addEventListener("click", fechar);
      caixa.querySelector("[data-fx-copiar]").addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(L.mensagem); ok.textContent = "Link copiado."; }
        catch (e) { ok.textContent = "Não foi possível copiar. Selecione e copie: " + L.link; }
      });
      const mais = caixa.querySelector("[data-fx-mais]");
      if (mais) mais.addEventListener("click", () => { try { navigator.share({ title: o.nomeApp || "Fênix", text: L.mensagem, url: L.link }); } catch (e) { /* ok */ } });
      const primeiro = caixa.querySelector("a"); if (primeiro) primeiro.focus();
    });
  },

  /** Desenha o botão "Compartilhar" (44 px) dentro do container. */
  montarBotao(container, o) {
    const alvo = _resolverContainer(container);
    if (!alvo) throw new Error("compartilhar.montarBotao: container não encontrado.");
    _fxCompEstilos();
    const b = document.createElement("button"); b.type = "button"; b.className = "fx-comp-bt"; b.setAttribute("data-fx-botao-compartilhar", "1");
    b.textContent = (o && o.texto) || "Compartilhar";
    b.addEventListener("click", () => { compartilhar.abrir(o || {}); });
    alvo.appendChild(b);
    return b;
  },

  /**
   * Uma chamada só para o app: guarda o código do link, desenha o botão (se vier container) e,
   * com a campanha ligada, mostra o aviso na abertura. Nunca lança erro.
   */
  iniciar(o) {
    o = o || {};
    try { indicacoes.capturar(); } catch (e) { /* ok */ }
    try { if (o.container) compartilhar.montarBotao(o.container, o); } catch (e) { /* ok */ }
    try { if (_db) indicacoes.avisoAbertura(_db, o); } catch (e) { /* ok */ }
  }
};

const indicacoes = {
  APPS_PREMIO: _APPS_PREMIO,
  PREMIO_DIAS: _PREMIO_DIAS,
  TEXTO: "Compartilhe e ganhe acesso de 1 ano a um dos nossos aplicativos",

  /** Código de indicação de uma pessoa: os 10 primeiros caracteres do SHA-256 do e-mail em minúsculas. */
  async codigo(email) {
    const e = _emailMin(email);
    if (!e) return null;
    return (await licenca.hashEmail(e)).slice(0, 10);
  },
  /** Guarda o código do link (?ind=...) neste aparelho. O primeiro código que chegou vale. */
  capturar() {
    try {
      if (typeof location === "undefined") return null;
      const c = new URLSearchParams(location.search).get("ind");
      if (c && _reCodigoInd.test(c) && !localStorage.getItem(_chaveInd)) localStorage.setItem(_chaveInd, c);
    } catch (e) { /* ok */ }
    return indicacoes.codigoCapturado();
  },
  codigoCapturado() {
    try { const c = localStorage.getItem(_chaveInd); return _reCodigoInd.test(c || "") ? c : null; } catch (e) { return null; }
  },
  /** A campanha está ligada? Lê config/indicacoes; sem rede ou com erro, vale a última leitura guardada. */
  async ativa(db) {
    try {
      const s = await getDoc(doc(db, "config", "indicacoes"));
      const sim = s.exists() && s.data().ativa === true;
      try { localStorage.setItem(_chaveIndCfg, sim ? "1" : "0"); } catch (e) { /* ok */ }
      return sim;
    } catch (e) {
      try { return localStorage.getItem(_chaveIndCfg) === "1"; } catch (x) { return false; }
    }
  },
  /** Liga ou desliga a campanha para todos os apps (regras do Firestore: só administrador). */
  definirAtiva(db, sim, por) {
    return setDoc(doc(db, "config", "indicacoes"), { ativa: !!sim, atualizadoEm: serverTimestamp(), por: _emailMin(por) }, { merge: true }).then(() => true);
  },
  /** Mostra o aviso da campanha, no máximo uma vez por sessão, só com a campanha ligada. Devolve true se mostrou. */
  async avisoAbertura(db, o) {
    o = o || {};
    if (typeof document === "undefined" || !db) return false;
    try { if (sessionStorage.getItem(_chaveIndSessao) === "1") return false; } catch (e) { /* ok */ }
    if (!(await indicacoes.ativa(db))) return false;
    try { sessionStorage.setItem(_chaveIndSessao, "1"); } catch (e) { /* ok */ }
    _fxCompJanela((caixa, fechar) => {
      const lista = _APPS_PREMIO.filter((a) => a.id !== _nomeAppChamador).map((a) => "<li>" + _esc(a.nome) + "</li>").join("");
      caixa.innerHTML = "<h2>" + _esc(indicacoes.TEXTO) + "</h2>" +
        "<p>Apps que podem ser o seu prêmio:</p><ul>" + lista + "</ul>" +
        '<p class="fx-comp-peq">O prêmio é liberado quando a pessoa que você indicou contratar a licença. Não há prêmio em dinheiro.</p>' +
        '<div class="fx-comp-lista"><button type="button" class="fx-comp-zap" data-fx-agora>Compartilhar agora</button><button type="button" data-fx-depois>Agora não</button></div>';
      caixa.querySelector("[data-fx-depois]").addEventListener("click", fechar);
      caixa.querySelector("[data-fx-agora]").addEventListener("click", () => { fechar(); compartilhar.abrir(o); });
      caixa.querySelector("[data-fx-agora]").focus();
    });
    return true;
  }
};

// Prêmio na licença: um prêmio válido (empresas/{id}.premios.{app} = data de término) libera a gravação NAQUELE app.
const _licencaAcessoBase = licenca.acesso;
licenca.acesso = function (dados, agora, app, opcoes) {
  const a = _licencaAcessoBase.call(licenca, dados, agora, app, opcoes);
  if (a.modo !== "somente-leitura" || !app || !dados || typeof dados !== "object") return a;
  const pr = dados.premios && typeof dados.premios === "object" ? dados.premios[app] : null;
  const fim = _paraData(pr);
  const hoje = agora || new Date();
  if (fim && fim.getTime() > hoje.getTime())
    return { tipo: "premio", modo: "ativa", podeGravar: true, dias: Math.ceil((fim.getTime() - hoje.getTime()) / _MS_DIA), fim, motivo: "premio" };
  return a;
};

// Administração das indicações (usada por fenix-admin.html)
Object.assign(admin, {
  indicacoes: {
    /**
     * Lista as empresas que chegaram por indicação. estado: "aguardando" (indicado ainda em teste ou sem licença),
     * "elegivel" (indicado contratou a licença e o prêmio ainda não foi liberado), "liberado" ou "invalida"
     * (código sem dono ou auto-indicação). Cada item traz `indicado` e `indicador` (empresa ou null).
     */
    async listar(db) {
      const todas = await admin.clientes.listar(db);
      const porCodigo = new Map();
      for (const e of todas) { if (e.donoEmail) porCodigo.set(await indicacoes.codigo(e.donoEmail), e); }
      return todas.filter((e) => e.indicadoPor).map((e) => {
        const indicador = porCodigo.get(e.indicadoPor) || null;
        const efetivada = (e.acesso.tipo === "tempo" || e.acesso.tipo === "definitiva") && e.acesso.modo === "ativa";
        let estado = "aguardando";
        if (e.indicacaoPremiada === true) estado = "liberado";
        else if (!indicador || indicador.id === e.id) estado = "invalida";
        else if (efetivada) estado = "elegivel";
        return { indicado: e, indicador, estado };
      }).sort((a, b) => String(a.indicado.nome || "").localeCompare(String(b.indicado.nome || "")));
    },
    /**
     * Libera, à mão, o prêmio de 1 ano no app escolhido (da lista APPS_PREMIO) para quem indicou.
     * Só vale se o indicado contratou a licença e ainda não foi premiado. Grava no indicador
     * premios.{app} e marca o indicado como premiado, na mesma operação.
     */
    async liberarPremio(db, indicadoEmpresaId, appId, por) {
      if (!_APPS_PREMIO.some((a) => a.id === appId)) throw new Error("Escolha um app da lista do prêmio.");
      const itens = await admin.indicacoes.listar(db);
      const it = itens.find((x) => x.indicado.id === indicadoEmpresaId);
      if (!it) throw new Error("Indicação não encontrada.");
      if (it.estado === "liberado") throw new Error("O prêmio desta indicação já foi liberado.");
      if (it.estado === "invalida") throw new Error("Indicação inválida (sem indicador ou auto-indicação).");
      if (it.estado !== "elegivel") throw new Error("O prêmio só é liberado depois que o indicado contratar a licença.");
      const agora = Date.now();
      const atual = it.indicador.premios && it.indicador.premios[appId] ? _paraData(it.indicador.premios[appId]) : null;
      const base = atual && atual.getTime() > agora ? atual.getTime() : agora;
      const ate = new Date(base + _PREMIO_DIAS * _MS_DIA);
      const lote = writeBatch(db);
      lote.set(doc(db, "empresas", it.indicador.id), { premios: { [appId]: ate } }, { merge: true });
      lote.update(doc(db, "empresas", it.indicado.id), {
        indicacaoPremiada: true, indicacaoPremioApp: appId, indicacaoPremioEm: serverTimestamp(), indicacaoPremioPor: _emailMin(por)
      });
      await lote.commit();
      return { indicador: it.indicador.id, app: appId, ate };
    }
  }
});

try { indicacoes.capturar(); } catch (e) { /* ok */ }

// ============================================================================
// 27. ONDE GUARDAR OS DADOS: NESTE APARELHO OU NA NUVEM (v5.5, regra 77)
// ============================================================================
/**
 * armazenamento (regra 77): a escolha do usuário entre guardar os dados só neste aparelho (PADRÃO)
 * ou na nuvem da Fênix. Não usa banco: a escolha fica neste aparelho (localStorage).
 *     armazenamento.iniciar({ app, nomeApp, temNuvem, modoAtual, container, aoMudar })
 *         uma chamada só: no 1º acesso pergunta (janela que só fecha com a resposta) e, se vier
 *         container, desenha no menu Ajuda ou Config o bloco "Onde guardar meus dados" para mudar depois.
 *     armazenamento.modo(app)      "local" ou "nuvem" (sem resposta: o modoAtual do app, ou "local")
 *     armazenamento.nuvem(app)     true se o app deve gravar/sincronizar na nuvem
 *     armazenamento.escolheu(app)  true depois que o usuário respondeu
 *     armazenamento.definir(app, modo)   grava a escolha (o app deve parar/iniciar a sincronia)
 *     armazenamento.perguntar(opcoes)    abre a pergunta; devolve "local", "nuvem" ou null
 *     armazenamento.montarConfig(container, opcoes)  bloco para o menu Ajuda ou Config
 *     armazenamento.AVISO_LOCAL / AVISO_NUVEM       os textos oficiais dos avisos
 * O core NÃO liga nem desliga a sincronia sozinho: o app consulta nuvem(app) antes de iniciar a sincronia
 * e usa aoMudar(novo, antigo) para iniciar, parar e enviar os dados locais (apps antigos não mudam de
 * comportamento sem o app chamar).
 */
const _chaveArmaz = (app) => "fenix_armazenamento_" + String(app || "app");
const _fallbackArmaz = {};
const armazenamento = {
  AVISO_LOCAL: "Seus dados ficarão guardados apenas neste aparelho. Se você formatar o aparelho, limpar o histórico ou os dados do navegador, ou desinstalar o app, todos os dados serão perdidos e não poderão ser recuperados. Faça backup com frequência.",
  AVISO_NUVEM: "Seus dados ficarão guardados na nuvem da Fênix, ligados à sua conta, e poderão ser usados em outros aparelhos. É preciso entrar com a sua conta e ter internet para sincronizar.",
  AVISO_PARA_LOCAL: "A sincronização será desligada neste aparelho. Os dados que já estão na nuvem continuam lá, mas o que você registrar daqui em diante ficará apenas neste aparelho e será perdido se você formatar o aparelho, limpar o histórico ou os dados do navegador.",
  AVISO_PARA_NUVEM: "Os dados deste aparelho serão enviados para a nuvem da Fênix e passarão a ser sincronizados. É preciso estar conectado à internet.",

  escolheu(app) {
    try { const v = localStorage.getItem(_chaveArmaz(app)); return v === "local" || v === "nuvem"; } catch (e) { return false; }
  },
  modo(app) {
    try { const v = localStorage.getItem(_chaveArmaz(app)); if (v === "local" || v === "nuvem") return v; } catch (e) { /* ok */ }
    return _fallbackArmaz[app] === "nuvem" ? "nuvem" : "local";
  },
  nuvem(app) { return armazenamento.modo(app) === "nuvem"; },
  definir(app, modo) {
    if (modo !== "local" && modo !== "nuvem") throw new Error('armazenamento.definir: use "local" ou "nuvem".');
    try { localStorage.setItem(_chaveArmaz(app), modo); localStorage.setItem(_chaveArmaz(app) + "_em", new Date().toISOString()); } catch (e) { /* ok */ }
    return modo;
  },

  /** Abre a pergunta. opcoes: { nomeApp, temNuvem (padrão true), motivoSemNuvem ("assinantes", v7.0), atual, obrigatoria }. Devolve "local", "nuvem" ou null (cancelou). */
  perguntar(o) {
    o = o || {};
    if (typeof document === "undefined") return Promise.resolve(null);
    const temNuvem = o.temNuvem !== false;
    // v7.0: motivoSemNuvem "assinantes" = a nuvem existe, mas só para quem assina (licença definitiva)
    const motivoSem = o.motivoSemNuvem === "assinantes" ? "A nuvem é exclusiva de quem assina (licença definitiva)." : "Este app ainda não guarda dados na nuvem.";
    let escolha = o.atual === "nuvem" && temNuvem ? "nuvem" : "local";
    return new Promise((resolve) => {
      _fxCompJanela((caixa, fechar) => {
        const aviso = () => (o.atual && o.atual !== escolha ? (escolha === "nuvem" ? armazenamento.AVISO_PARA_NUVEM : armazenamento.AVISO_PARA_LOCAL) : (escolha === "nuvem" ? armazenamento.AVISO_NUVEM : armazenamento.AVISO_LOCAL));
        caixa.innerHTML = "<h2>Onde guardar os seus dados?</h2>" +
          "<p>Escolha como o " + _esc(o.nomeApp || "aplicativo") + " vai guardar o que você registrar. Você pode mudar depois em Ajuda ou Configurações.</p>" +
          '<div class="fx-comp-lista" role="radiogroup" aria-label="Onde guardar os dados">' +
          '<button type="button" role="radio" data-fx-op="local"><span><b>Só neste aparelho</b> (padrão)<br><small>Os dados não saem daqui.</small></span></button>' +
          '<button type="button" role="radio" data-fx-op="nuvem"' + (temNuvem ? "" : " disabled") + '><span><b>Na nuvem da Fênix</b><br><small>' + (temNuvem ? "Seus dados acompanham a sua conta, em vários aparelhos." : motivoSem) + "</small></span></button></div>" +
          '<p class="fx-comp-aviso" role="status" aria-live="polite"></p>' +
          '<div class="fx-comp-lista"><button type="button" class="fx-comp-zap" data-fx-ok>Confirmar</button>' + (o.obrigatoria ? "" : '<button type="button" data-fx-cancelar>Cancelar</button>') + "</div>";
        const av = caixa.querySelector(".fx-comp-aviso");
        const marcar = () => {
          caixa.querySelectorAll("[data-fx-op]").forEach((b) => { const on = b.getAttribute("data-fx-op") === escolha; b.setAttribute("aria-checked", on ? "true" : "false"); b.style.background = on ? "#e6f2fb" : "#fff"; });
          av.textContent = aviso();
        };
        caixa.querySelectorAll("[data-fx-op]").forEach((b) => b.addEventListener("click", () => { if (!b.disabled) { escolha = b.getAttribute("data-fx-op"); marcar(); } }));
        caixa.querySelector("[data-fx-ok]").addEventListener("click", () => { fechar(); resolve(escolha); });
        const can = caixa.querySelector("[data-fx-cancelar]");
        if (can) can.addEventListener("click", () => { fechar(); resolve(null); });
        marcar();
        caixa.querySelector("[data-fx-ok]").focus();
      }, !!o.obrigatoria, () => resolve(null));
    });
  },

  /** Bloco "Onde guardar meus dados" para o menu Ajuda ou Config. opcoes: { app, nomeApp, temNuvem, aoMudar(novo, antigo) }. */
  montarConfig(container, o) {
    o = o || {};
    const alvo = _resolverContainer(container);
    if (!alvo) throw new Error("armazenamento.montarConfig: container não encontrado.");
    _fxCompEstilos();
    const caixa = document.createElement("div"); caixa.setAttribute("data-fx-armazenamento", "1");
    caixa.innerHTML = "<b>Onde guardar meus dados</b><p data-fx-atual></p><p class=\"fx-comp-peq\" data-fx-aviso role=\"status\" aria-live=\"polite\"></p><button type=\"button\" class=\"fx-comp-bt\" data-fx-mudar>Alterar</button>";
    alvo.appendChild(caixa);
    const atual = caixa.querySelector("[data-fx-atual]"), av = caixa.querySelector("[data-fx-aviso]");
    const desenhar = () => { const m = armazenamento.modo(o.app); atual.textContent = m === "nuvem" ? "Na nuvem da Fênix." : "Só neste aparelho."; av.textContent = m === "nuvem" ? armazenamento.AVISO_NUVEM : armazenamento.AVISO_LOCAL; };
    desenhar();
    caixa.querySelector("[data-fx-mudar]").addEventListener("click", async () => {
      const antigo = armazenamento.modo(o.app);
      const novo = await armazenamento.perguntar({ nomeApp: o.nomeApp, temNuvem: o.temNuvem, motivoSemNuvem: o.motivoSemNuvem, atual: antigo });
      if (!novo || novo === antigo) return;
      try {
        if (typeof o.aoMudar === "function") await o.aoMudar(novo, antigo);
        armazenamento.definir(o.app, novo);
      } catch (e) { av.textContent = "Não foi possível mudar agora: " + (e && e.message ? e.message : "tente de novo."); return; }
      desenhar();
    });
    return { atualizar: desenhar };
  },

  /**
   * Uma chamada só para o app. No 1º acesso (ainda sem resposta) abre a pergunta, que só fecha com a resposta;
   * com container, também monta o bloco para mudar depois. Se o app já usava a nuvem, passe modoAtual:"nuvem"
   * para o usuário antigo continuar na nuvem até responder. Devolve o modo em vigor.
   */
  async iniciar(o) {
    o = o || {};
    const app = o.app || _nomeAppChamador || "app";
    if (o.modoAtual === "nuvem") _fallbackArmaz[app] = "nuvem";
    let cfg = null;
    if (o.container) { try { cfg = armazenamento.montarConfig(o.container, { ...o, app }); } catch (e) { /* ok */ } }
    if (!armazenamento.escolheu(app) && typeof document !== "undefined") {
      const antigo = armazenamento.modo(app);
      const r = await armazenamento.perguntar({ nomeApp: o.nomeApp, temNuvem: o.temNuvem, motivoSemNuvem: o.motivoSemNuvem, atual: o.modoAtual === "nuvem" ? "nuvem" : undefined, obrigatoria: true });
      const novo = r || "local";
      try { if (novo !== antigo && typeof o.aoMudar === "function") await o.aoMudar(novo, antigo); } catch (e) { /* o app mostra o erro */ }
      armazenamento.definir(app, novo);
      if (cfg) cfg.atualizar();
    }
    return armazenamento.modo(app);
  }
};

// ============================================================================
// SALAS (v6.0) — salas ao vivo para apps de estudo (jogo, estudo em grupo e
// simulado da turma). Entrada sem cadastro (login anônimo) + apelido.
// Coleções: salas/{codigo} e, dentro dela: perguntas, gabarito, jogadores, respostas.
// O gabarito só é lido depois que o anfitrião o libera (regras do Firestore:
// arquivo firestore.rules-salas). Só acréscimos: nada existente foi alterado.
// ============================================================================
const salas = (() => {
  const ALF = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O/1/I
  const MAX_PERG = 50;
  let _auth = null;
  let _off = 0; // diferença (ms) entre o relógio do servidor e o do aparelho
  function _ref(...p) { _garantirInit(); return doc(_db, ...p); }
  function _col(...p) { _garantirInit(); return collection(_db, ...p); }
  function _limpaCodigo(c) { return String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8); }
  function _limpaApelido(a) { return String(a || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 16); }
  function _ms(t) { return t && typeof t.toMillis === "function" ? t.toMillis() : (typeof t === "number" ? t : null); }

  function disponivel() { return typeof signInAnonymously === "function"; }

  /** Entra de forma anônima (sem cadastro). Devolve o uid. */
  async function entrarAnonimo() {
    _garantirInit();
    const app = _obterAppFirebase(firebaseConfig);
    _auth = _auth || getAuth(app);
    // v6.1: espera o Firebase restaurar o login salvo; sem isso, um anfitrião já logado poderia ser trocado por anônimo.
    if (typeof _auth.authStateReady === "function") { try { await _auth.authStateReady(); } catch (e) { /* segue: tenta o login anônimo */ } }
    if (_auth.currentUser) return _auth.currentUser.uid;
    const r = await signInAnonymously(_auth);
    return r.user.uid;
  }
  function uid() { return _auth && _auth.currentUser ? _auth.currentUser.uid : null; }

  function gerarCodigo(tam) {
    let s = ""; const n = tam || 6;
    const a = new Uint32Array(n);
    (globalThis.crypto || window.crypto).getRandomValues(a);
    for (let i = 0; i < n; i++) s += ALF[a[i] % ALF.length];
    return s;
  }

  /**
   * Cria a sala. dados = {titulo, modo:'jogo'|'estudo'|'simulado', tempoPerg (s),
   * tempoTotalMin, ttlHoras, perguntas:[{enun, alts:[...], c:índice, exp, errs}]}
   * Máximo de 50 perguntas. Devolve o código.
   */
  async function criar(dados) {
    const u = await entrarAnonimo();
    const P = (dados.perguntas || []).slice(0, MAX_PERG);
    if (P.length < 1) throw new Error("A sala precisa de pelo menos 1 pergunta.");
    const modo = ["jogo", "estudo", "simulado"].includes(dados.modo) ? dados.modo : "jogo";
    let codigo = "", ok = false;
    for (let t = 0; t < 6 && !ok; t++) {
      codigo = gerarCodigo(6);
      const ex = await getDoc(_ref("salas", codigo));
      ok = !ex.exists();
    }
    if (!ok) throw new Error("Não foi possível gerar o código da sala. Tente de novo.");
    const ttl = Math.min(72, Math.max(1, Number(dados.ttlHoras) || 24));
    await setDoc(_ref("salas", codigo), {
      host: u, titulo: String(dados.titulo || "Sala de estudo").slice(0, 60), modo,
      estado: "espera", idx: -1, n: P.length, liberadas: modo === "estudo" ? P.length : 0,
      tempoPerg: Number(dados.tempoPerg) || 20, tempoTotalMin: Number(dados.tempoTotalMin) || 0,
      inicioPerg: null,
      criadoEm: serverTimestamp(), expiraEm: new Date(Date.now() + ttl * 3600 * 1000), app: _nomeAppChamador
    });
    await _calibrar(_ref("salas", codigo), "criadoEm");
    for (let i = 0; i < P.length; i += 200) { /* lotes (cada pergunta usa 2 gravações) */
      const b = writeBatch(_db);
      P.slice(i, i + 200).forEach((q, k) => {
        const n = i + k;
        b.set(_ref("salas", codigo, "perguntas", String(n)), { n, enun: String(q.enun || "").slice(0, 1500), alts: (q.alts || []).map(a => String(a).slice(0, 400)) });
        b.set(_ref("salas", codigo, "gabarito", String(n)), { n, c: q.c | 0, exp: String(q.exp || "").slice(0, 3000), errs: String(q.errs || "").slice(0, 3000) });
      });
      await b.commit();
    }
    return codigo;
  }

  async function obter(codigo) {
    const s = await getDoc(_ref("salas", _limpaCodigo(codigo)));
    return s.exists() ? _norm(s.data()) : null;
  }
  function _norm(d) { return Object.assign({}, d, { inicioMs: _ms(d.inicioPerg), criadoMs: _ms(d.criadoEm), expiraMs: _ms(d.expiraEm) }); }
  /** Hora do servidor (ms), corrigida pela calibragem feita ao criar/entrar numa sala. */
  function agora() { return Date.now() + _off; }
  async function _calibrar(ref, campo) {
    try { const t0 = Date.now(); const s = await getDocFromServer(ref); const m = _ms(s.data()[campo]); if (m) _off = m - Math.round((t0 + Date.now()) / 2); } catch (e) { /* segue sem calibrar */ }
  }

  function ouvir(codigo, cb, cbErro) {
    return onSnapshot(_ref("salas", _limpaCodigo(codigo)), s => cb(s.exists() ? _norm(s.data()) : null), cbErro || (() => {}));
  }
  function ouvirJogadores(codigo, cb, cbErro) {
    return onSnapshot(_col("salas", _limpaCodigo(codigo), "jogadores"), q => cb(q.docs.map(d => Object.assign({ uid: d.id }, d.data()))), cbErro || (() => {}));
  }
  function ouvirRespostas(codigo, cb, cbErro) {
    return onSnapshot(_col("salas", _limpaCodigo(codigo), "respostas"), q => cb(q.docs.map(d => { const x = d.data(); return { n: x.n, uid: x.uid, alt: x.alt, tsMs: _ms(x.ts) }; })), cbErro || (() => {}));
  }
  async function lerPerguntas(codigo) {
    const q = await getDocs(_col("salas", _limpaCodigo(codigo), "perguntas"));
    return q.docs.map(d => d.data()).sort((a, b) => a.n - b.n);
  }
  /** Lê o gabarito de uma pergunta; falha (permissão) se o anfitrião ainda não liberou. */
  async function lerGabarito(codigo, n) {
    const s = await getDocFromServer(_ref("salas", _limpaCodigo(codigo), "gabarito", String(n)));
    return s.exists() ? s.data() : null;
  }

  /** Participante entra (ou troca o apelido). */
  async function entrar(codigo, apelido) {
    const u = await entrarAnonimo();
    const c = _limpaCodigo(codigo), ap = _limpaApelido(apelido);
    if (!ap) throw new Error("Digite um apelido.");
    const sala = await obter(c);
    if (!sala) throw new Error("Sala não encontrada. Confira o código.");
    if (sala.expiraMs && agora() > sala.expiraMs) throw new Error("Esta sala já expirou.");
    const r = _ref("salas", c, "jogadores", u);
    const ex = await getDoc(r);
    if (ex.exists()) await updateDoc(r, { apelido: ap });
    else await setDoc(r, { apelido: ap, pontos: 0, acertos: 0, entrou: serverTimestamp() });
    await _calibrar(r, "entrou");
    return { uid: u, sala };
  }

  // ----- anfitrião -----
  function atualizarSala(codigo, campos) { return updateDoc(_ref("salas", _limpaCodigo(codigo)), campos); }
  /** Inicia (ou avança para) a pergunta idx no modo jogo. */
  function iniciarPergunta(codigo, idx) {
    return updateDoc(_ref("salas", _limpaCodigo(codigo)), { estado: "andamento", idx, inicioPerg: serverTimestamp() });
  }
  /** Libera o gabarito das perguntas 0..n-1 (n = quantidade liberada). */
  function liberar(codigo, n) { return updateDoc(_ref("salas", _limpaCodigo(codigo)), { liberadas: n }); }
  /** Começa o simulado cronometrado da turma. O fim = inicioPerg (hora do servidor) + tempoTotalMin. */
  function iniciarSimulado(codigo, minutos) {
    return updateDoc(_ref("salas", _limpaCodigo(codigo)), { estado: "andamento", idx: 0, inicioPerg: serverTimestamp(), tempoTotalMin: Number(minutos) || 0 });
  }
  function encerrar(codigo, liberarTudo, n) {
    const d = { estado: "fim" }; if (liberarTudo) d.liberadas = n;
    return updateDoc(_ref("salas", _limpaCodigo(codigo)), d);
  }
  /** Grava os pontos (calculados no aparelho do anfitrião). placar = {uid:{pontos,acertos}} */
  async function gravarPlacar(codigo, placar) {
    const c = _limpaCodigo(codigo); const ids = Object.keys(placar);
    for (let i = 0; i < ids.length; i += 400) {
      const b = writeBatch(_db);
      ids.slice(i, i + 400).forEach(id => b.update(_ref("salas", c, "jogadores", id), { pontos: placar[id].pontos | 0, acertos: placar[id].acertos | 0 }));
      await b.commit();
    }
  }
  /** Responde uma pergunta (uma vez só; o servidor carimba a hora). */
  async function responder(codigo, n, alt) {
    const u = await entrarAnonimo();
    return setDoc(_ref("salas", _limpaCodigo(codigo), "respostas", n + "_" + u), { n, uid: u, alt, ts: serverTimestamp() });
  }
  /** Apaga a sala inteira (só o anfitrião). */
  async function apagar(codigo) {
    const c = _limpaCodigo(codigo);
    for (const sub of ["respostas", "jogadores", "gabarito", "perguntas"]) {
      const q = await getDocs(_col("salas", c, sub));
      for (let i = 0; i < q.docs.length; i += 400) {
        const b = writeBatch(_db); q.docs.slice(i, i + 400).forEach(d => b.delete(d.ref)); await b.commit();
      }
    }
    await deleteDoc(_ref("salas", c));
  }

  return { disponivel, entrarAnonimo, uid, agora, gerarCodigo, criar, obter, ouvir, ouvirJogadores, ouvirRespostas,
    lerPerguntas, lerGabarito, entrar, atualizarSala, iniciarPergunta, liberar, iniciarSimulado, encerrar,
    gravarPlacar, responder, apagar, MAX_PERG };
})();

// ============================================================================
// RESERVAS (v6.2, regra 81) — agenda com reserva atômica de horários
// ============================================================================
/**
 * Modelo de dados:
 *   go_publico/{slug}                  perfil público do motorista (leitura aberta). Precisa ter:
 *                                      { empresaId, donoUid, valorKm, taxaBase, bufferMin, ... }
 *   go_publico/{slug}/ocupados/{bloco} { bloco, reservaId }  SEM dado pessoal; id = número do bloco de 15 min
 *   go_reservas/{id}                   a reserva completa (só o passageiro e o motorista leem)
 *
 * Como a reserva é atômica: reservar() grava, em UM lote, a reserva e um documento "ocupado" por
 * bloco. As regras do Firestore só deixam CRIAR um ocupado (nunca alterar); se outro passageiro já
 * ocupou o bloco, o lote inteiro falha e nada é gravado. Por isso não há transação nem servidor.
 *
 * Horário: blocos de 15 minutos, contados em ms desde 1970 (UTC). O fuso é fixo em UTC-3
 * (Brasil, sem horário de verão). A reserva ocupa [início, fim + buffer): assim cada corrida
 * fica separada da seguinte por pelo menos o buffer.
 *
 * Limites: série de até 400 blocos por reserva (o lote aceita 500 gravações); as regras só
 * conferem preço unitário e buffer (o km é calculado no aparelho e fica registrado no contrato);
 * os horários de atendimento por dia da semana são aplicados pelo app, não pelas regras.
 */
const reservas = (() => {
  const BLOCO_MIN = 15;
  const BLOCO_MS = BLOCO_MIN * 60000;
  const DIA_MS = 86400000;
  const FUSO_MS = 3 * 3600000;            // Brasil (Aracaju/SE): UTC-3
  const MAX_BLOCOS = 400;                 // 1 reserva + 400 blocos = 401 gravações (limite do lote: 500)
  const SLUG_RE = /^[a-z0-9][a-z0-9-]{2,39}$/;

  function _erro(codigo, msg) { const e = new Error(msg); e.codigo = codigo; return e; }
  function _slug(s) {
    const x = String(s == null ? "" : s).trim().toLowerCase();
    if (!SLUG_RE.test(x)) throw _erro("FENIX_SLUG_INVALIDO", "O endereço do motorista deve ter de 3 a 40 caracteres: letras minúsculas, números e hífen.");
    return x;
  }
  function _usuario() {
    const u = getAuth(_obterAppFirebase(firebaseConfig)).currentUser;
    if (!u) throw _erro("FENIX_LOGIN_NECESSARIO", "Entre na sua conta para continuar.");
    return u;
  }

  // ---------- tempo e blocos (funções puras, sem banco) ----------
  function blocoDe(ms) { return Math.floor(Number(ms) / BLOCO_MS); }
  function inicioDoBloco(b) { return Number(b) * BLOCO_MS; }
  /** Meia-noite (horário de Brasília) do dia de `ms`, em ms. */
  function inicioDoDia(ms) { return Math.floor((Number(ms) - FUSO_MS) / DIA_MS) * DIA_MS + FUSO_MS; }
  /** Dia da semana em Brasília: 0 = domingo ... 6 = sábado. */
  function diaDaSemana(ms) { return new Date(Number(ms) - FUSO_MS).getUTCDay(); }

  /** Blocos ocupados por uma corrida: de `iniMs` até `fimMs` mais o buffer (minutos). */
  function blocos(iniMs, fimMs, bufferMin) {
    const ini = blocoDe(iniMs);
    const fim = Math.ceil((Number(fimMs) + (Number(bufferMin) || 0) * 60000) / BLOCO_MS); // exclusivo
    if (!(fim > ini)) throw _erro("FENIX_INTERVALO_INVALIDO", "Intervalo de horário inválido.");
    const r = [];
    for (let b = ini; b < fim; b++) r.push(b);
    return r;
  }

  /**
   * Série recorrente: mesmo horário nos dias da semana escolhidos, durante um período.
   * @param {object} o - { primeiroMs, duracaoMin, diasSemana: [1,2,3,4,5], periodoDias: 30 }
   * @returns {Array<{iniMs, fimMs}>}  (preço total = preço unitário × resultado.length)
   */
  function serie(o) {
    const dias = new Set((o.diasSemana || []).map(Number));
    const r = [];
    for (let d = 0; d < (Number(o.periodoDias) || 1); d++) {
      const ini = Number(o.primeiroMs) + d * DIA_MS;
      if (dias.size && !dias.has(diaDaSemana(ini))) continue;
      r.push({ iniMs: ini, fimMs: ini + Number(o.duracaoMin) * 60000 });
    }
    return r;
  }

  /**
   * Horários de início possíveis num dia.
   * @param {object} o - { diaMs (inicioDoDia), faixas: [{deMin, ateMin}] (minutos desde 00:00),
   *   duracaoMin, bufferMin, ocupados: Set de blocos, agoraMs (opcional: ignora o passado) }
   * A corrida precisa terminar dentro da faixa; o buffer pode passar do fim dela.
   */
  function iniciosLivres(o) {
    const r = [];
    const oc = o.ocupados || new Set();
    (o.faixas || []).forEach(f => {
      for (let m = f.deMin; m + o.duracaoMin <= f.ateMin; m += BLOCO_MIN) {
        const ini = o.diaMs + m * 60000;
        if (o.agoraMs && ini <= o.agoraMs) continue;
        if (!blocos(ini, ini + o.duracaoMin * 60000, o.bufferMin).some(b => oc.has(b))) r.push(ini);
      }
    });
    return r;
  }

  // ---------- leitura (a página do motorista funciona sem login) ----------
  function _consultaOcupados(slug, deMs, ateMs) {
    _garantirInit();
    return query(collection(_db, "go_publico", _slug(slug), "ocupados"),
      where("bloco", ">=", blocoDe(deMs)), where("bloco", "<=", blocoDe(ateMs)));
  }
  /** Conjunto de blocos ocupados entre duas datas (ms). Sem login. */
  async function ocupados(slug, deMs, ateMs) {
    const snap = await getDocs(_consultaOcupados(slug, deMs, ateMs));
    return new Set(snap.docs.map(d => d.data().bloco));
  }
  /** Tempo real dos blocos ocupados. Devolve a função que para de escutar. */
  function ouvirOcupados(slug, deMs, ateMs, aoMudar, aoErro) {
    return onSnapshot(_consultaOcupados(slug, deMs, ateMs),
      snap => aoMudar(new Set(snap.docs.map(d => d.data().bloco))), aoErro || function () {});
  }
  /** As ocorrências (e o buffer) estão livres agora? */
  async function livre(slug, ocorrencias, bufferMin) {
    const todos = [];
    (ocorrencias || []).forEach(x => blocos(x.iniMs, x.fimMs, bufferMin).forEach(b => todos.push(b)));
    if (!todos.length) return true;
    const oc = await ocupados(slug, inicioDoBloco(Math.min.apply(null, todos)), inicioDoBloco(Math.max.apply(null, todos)));
    return !todos.some(b => oc.has(b));
  }
  /** Perfil público do motorista (QR/link), ou null. Sem login. */
  async function perfil(slug) {
    _garantirInit();
    const s = await getDoc(doc(_db, "go_publico", _slug(slug)));
    return s.exists() ? { slug: s.id, ...s.data() } : null;
  }

  // ---------- motorista: perfil público ----------
  /**
   * Cria ou atualiza o perfil público. Na criação `dados.empresaId` é obrigatório; deve incluir
   * valorKm, taxaBase e bufferMin (as regras os usam para conferir cada reserva).
   */
  async function salvarPerfil(slug, dados) {
    { const b = _barrarGravacao(); if (b) return b; }
    _garantirInit();
    const u = _usuario();
    const s = _slug(slug);
    const ref = doc(_db, "go_publico", s);
    const ex = await getDoc(ref);
    const base = { ..._limparParaFirestore(dados || {}), slug: s, atualizadoEm: serverTimestamp() };
    if (!ex.exists()) {
      if (!base.empresaId) throw _erro("FENIX_EMPRESA_OBRIGATORIA", "Informe empresaId ao criar o perfil público.");
      await setDoc(ref, { ...base, donoUid: u.uid, criadoEm: serverTimestamp() });
    } else {
      delete base.empresaId; delete base.donoUid; delete base.criadoEm;
      await updateDoc(ref, base);
    }
    return s;
  }

  // ---------- reservar, bloquear e cancelar (precisam de login) ----------
  async function _gravarLote(slug, id, docReserva, listaBlocos, oc, bufferMin) {
    const lote = writeBatch(_db);
    lote.set(doc(_db, "go_reservas", id), docReserva);
    listaBlocos.forEach(b => lote.set(doc(_db, "go_publico", slug, "ocupados", String(b)), { bloco: b, reservaId: id }));
    try {
      await lote.commit();
    } catch (e) {
      // As regras só permitem CRIAR um ocupado: se um bloco já existe, o lote todo é recusado.
      let tomado = false;
      try { tomado = !(await livre(slug, oc, bufferMin)); } catch (e2) { tomado = false; }
      if (tomado) throw _erro("FENIX_HORARIO_OCUPADO", "Este horário acabou de ser reservado por outra pessoa. Escolha outro.");
      throw e;
    }
  }

  /**
   * Reserva uma ou mais ocorrências (série) numa só gravação: todas ou nenhuma.
   * @param {object} o - { slug, empresaId, ocorrencias: [{iniMs, fimMs}], bufferMin,
   *   dados: { nome, whatsapp, origem, destino, km, valorKm, taxaBase, precoUnitario, precoTotal, contratoVersao } }
   * @returns {Promise<{id, blocos, reserva}>}
   * Erros (campo codigo): FENIX_LOGIN_NECESSARIO, FENIX_HORARIO_OCUPADO, FENIX_SERIE_GRANDE.
   */
  async function reservar(o) {
    _garantirInit();
    const u = _usuario();
    const slug = _slug(o.slug);
    const oc = (o.ocorrencias || []).map(x => ({ iniMs: Number(x.iniMs), fimMs: Number(x.fimMs) }));
    if (!oc.length) throw _erro("FENIX_INTERVALO_INVALIDO", "Escolha ao menos um horário.");
    const buffer = Number(o.bufferMin) || 0;
    const todos = new Set();
    oc.forEach(x => blocos(x.iniMs, x.fimMs, buffer).forEach(b => todos.add(b)));
    const lista = Array.from(todos).sort((a, b) => a - b);
    if (lista.length > MAX_BLOCOS) throw _erro("FENIX_SERIE_GRANDE", "A série é longa demais. Reduza o período ou os dias da semana.");
    const d = o.dados || {};
    for (const campo of ["valorKm", "taxaBase", "precoUnitario", "precoTotal"]) {
      if (!isFinite(Number(d[campo]))) throw _erro("FENIX_DADOS_INVALIDOS", "Falta o valor: " + campo + ".");
    }
    const id = doc(collection(_db, "go_reservas")).id;
    const reserva = {
      tipo: "agendamento", slug, empresaId: String(o.empresaId || ""),
      passageiroUid: u.uid, passageiroNome: String(d.nome || u.displayName || "").slice(0, 80),
      passageiroEmail: u.email || null, whatsapp: String(d.whatsapp || "").slice(0, 20),
      ocorrencias: oc, blocos: lista, bufferMin: buffer,
      origem: _limparParaFirestore(d.origem || null), destino: _limparParaFirestore(d.destino || null),
      km: Number(d.km) || 0, valorKm: Number(d.valorKm), taxaBase: Number(d.taxaBase),
      precoUnitario: Number(d.precoUnitario), precoTotal: Number(d.precoTotal),
      contratoVersao: String(d.contratoVersao || ""),
      status: "confirmado", aceiteEm: serverTimestamp(), criadoEm: serverTimestamp()
    };
    await _gravarLote(slug, id, reserva, lista, oc, buffer);
    return { id, blocos: lista, reserva };
  }

  /** Motorista: bloqueio pontual de um intervalo (sem buffer). Mesmo caminho da reserva, tipo "bloqueio". */
  async function bloquear(o) {
    { const b = _barrarGravacao(); if (b) return b; }
    _garantirInit();
    const u = _usuario();
    const slug = _slug(o.slug);
    const lista = blocos(o.iniMs, o.fimMs, 0);
    if (lista.length > MAX_BLOCOS) throw _erro("FENIX_SERIE_GRANDE", "O bloqueio é longo demais.");
    const id = doc(collection(_db, "go_reservas")).id;
    const reserva = {
      tipo: "bloqueio", slug, empresaId: String(o.empresaId || ""), passageiroUid: u.uid,
      ocorrencias: [{ iniMs: Number(o.iniMs), fimMs: Number(o.fimMs) }], blocos: lista, bufferMin: 0,
      motivo: String(o.motivo || "").slice(0, 100),
      status: "confirmado", aceiteEm: serverTimestamp(), criadoEm: serverTimestamp()
    };
    await _gravarLote(slug, id, reserva, lista, reserva.ocorrencias, 0);
    return { id, blocos: lista };
  }

  /** Cancela uma reserva ou remove um bloqueio, liberando os blocos. Passageiro (dono) ou motorista. */
  async function cancelar(reservaId, motivo) {
    _garantirInit();
    const u = _usuario();
    const ref = doc(_db, "go_reservas", String(reservaId));
    const snap = await getDoc(ref);
    if (!snap.exists()) throw _erro("FENIX_NAO_ENCONTRADA", "Reserva não encontrada.");
    const r = snap.data();
    if (r.status === "cancelado") return false;
    const lote = writeBatch(_db);
    lote.update(ref, { status: "cancelado", canceladoEm: serverTimestamp(), canceladoPor: u.uid, motivoCancelamento: String(motivo || "").slice(0, 200) });
    (r.blocos || []).forEach(b => lote.delete(doc(_db, "go_publico", r.slug, "ocupados", String(b))));
    await lote.commit();
    return true;
  }

  // ---------- listas ----------
  /** Reservas do passageiro logado (mais recentes primeiro). */
  async function doPassageiro() {
    _garantirInit();
    const u = _usuario();
    const snap = await getDocs(query(collection(_db, "go_reservas"), where("passageiroUid", "==", u.uid)));
    return snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(r => r.tipo === "agendamento")
      .sort((a, b) => ((b.ocorrencias && b.ocorrencias[0] && b.ocorrencias[0].iniMs) || 0) - ((a.ocorrencias && a.ocorrencias[0] && a.ocorrencias[0].iniMs) || 0));
  }
  /** Reservas e bloqueios de uma empresa (motorista). */
  async function doMotorista(empresaId) {
    _garantirInit();
    const snap = await getDocs(query(collection(_db, "go_reservas"), where("empresaId", "==", String(empresaId))));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
  /** Tempo real das reservas da empresa. Devolve a função que para de escutar. */
  function ouvirDoMotorista(empresaId, aoMudar, aoErro) {
    _garantirInit();
    return onSnapshot(query(collection(_db, "go_reservas"), where("empresaId", "==", String(empresaId))),
      snap => aoMudar(snap.docs.map(d => ({ id: d.id, ...d.data() }))), aoErro || function () {});
  }

  return {
    BLOCO_MIN, MAX_BLOCOS,
    blocoDe, inicioDoBloco, inicioDoDia, diaDaSemana, blocos, serie, iniciosLivres,
    ocupados, ouvirOcupados, livre, perfil, salvarPerfil,
    reservar, bloquear, cancelar, doPassageiro, doMotorista, ouvirDoMotorista
  };
})();

// ============================================================================
// REGRA 58 — EXCEÇÃO PARA O CLIENTE FINAL (v6.2)
// ============================================================================
/**
 * Em app com cliente final (Fênix | Go), o PASSAGEIRO pode entrar com Google sem licença
 * definitiva: o app passa { clienteFinal: true } às duas funções abaixo. O DONO/MOTORISTA
 * continua sob a regra 58: Google só com licença definitiva da empresa. Por isso o app deve ter
 * entradas separadas ("Sou passageiro" e "Sou motorista"); a do motorista NUNCA passa clienteFinal
 * e mostra o botão do Google só depois de liberaGoogle() devolver true.
 *   licenca.liberaGoogle(db, { app, email, clienteFinal: true })                 -> true
 *   licenca.confirmarAposGoogle(db, modAuth, usuario, app, { clienteFinal: true }) -> true (não desloga)
 */
const _liberaGoogleBase = licenca.liberaGoogle;
licenca.liberaGoogle = async function (db, o) {
  if (o && o.clienteFinal === true) return true;
  return _liberaGoogleBase.call(licenca, db, o);
};
const _confirmarAposGoogleBase = licenca.confirmarAposGoogle;
licenca.confirmarAposGoogle = async function (db, modAuth, usuario, app, opcoes) {
  if (opcoes && opcoes.clienteFinal === true) return true;
  return _confirmarAposGoogleBase.call(licenca, db, modAuth, usuario, app);
};

// ============================================================================
// EXPORTAÇÃO
// ============================================================================

// ============================================================================
// v6.8 — FICHA DE FUNÇÕES, CONSULTAS POR API E ENDEREÇO PADRÃO (só acréscimos)
// ============================================================================
/**
 * FenixCore.funcoes  — catálogo da Ficha (letras A a S) e leitura/gravação do marcador no <head>:
 *   <meta name="fenix-livro" content="7.0">
 *   <meta name="fenix-ficha" content="B,C,E">         (letras MARCADAS)
 *   <meta name="fenix-ficha-off" content="A,D,F,...">  (letras RECUSADAS: perguntadas e não marcadas)
 * Letra que não está em nenhuma das duas listas = "não perguntada" (app anterior à v6.8 ou catálogo novo).
 *   funcoes.CATALOGO                      -> lista { letra, nome, regras, pergunta }
 *   funcoes.ler(doc?)                     -> { livro, marcadas, recusadas, naoPerguntadas, temSelo }
 *   funcoes.situacao(doc?)                -> [{ letra, nome, regras, pergunta, estado: "marcada"|"recusada"|"nao-perguntada" }]
 *   funcoes.diferenca(doc, novasMarcadas) -> { incluir: [...], excluir: [...] } em relação ao marcador atual
 *   funcoes.metaTags(marcadas, livro?)    -> texto das três tags para colar no <head>
 *   funcoes.texto(doc?)                   -> resumo em linhas para mostrar ao Cristiano ou na tela Sobre
 */
const funcoes = {
  VERSAO_CATALOGO: 1,
  CATALOGO: Object.freeze([
    { letra: "A", nome: "Banco de dados Firebase (Firestore) ativo", regras: "4, 46, 66", pergunta: "O app guarda dados na nuvem (Firestore)?" },
    { letra: "B", nome: "Acesso com login", regras: "23 a 31, 67", pergunta: "O app tem login (e-mail e senha)?" },
    { letra: "C", nome: "Cadastro de pessoas PF/PJ", regras: "33 a 38, 41, 42", pergunta: "O app cadastra pessoas físicas e jurídicas? Pede CPF? Pede CNPJ?" },
    { letra: "D", nome: "Ficha de produto/equipamento", regras: "43, 42", pergunta: "O app cadastra produtos ou equipamentos (marca, modelo e série)?" },
    { letra: "E", nome: "Backup dos dados no aparelho", regras: "44", pergunta: "O app guarda dados no aparelho e precisa de backup?" },
    { letra: "F", nome: "Documentos em PDF", regras: "45", pergunta: "O app gera recibos, orçamentos ou relatórios em PDF?" },
    { letra: "G", nome: "Dashboard com indicadores", regras: "54", pergunta: "O app tem dashboard com indicadores?" },
    { letra: "H", nome: "Login com Google e licença definitiva", regras: "56, 58", pergunta: "Oferece Entrar com Google (só com a licença definitiva)?" },
    { letra: "I", nome: "Sincronização entre aparelhos", regras: "57", pergunta: "Trabalha em tempo real em mais de um aparelho?" },
    { letra: "J", nome: "Tema escuro opcional", regras: "60", pergunta: "Oferece tema escuro opcional?" },
    { letra: "K", nome: "Endereço padrão com consulta de CEP", regras: "85", pergunta: "O app pede endereço? (CEP, código IBGE, logradouro, endereço, nº, complemento, referência, bairro, cidade, UF)" },
    { letra: "L", nome: "Campo de ISBN (livros)", regras: "84", pergunta: "O app pede ISBN de livros (consulta automática de título, autores, editora...)?" },
    { letra: "M", nome: "Código de barras (GTIN/EAN)", regras: "84", pergunta: "O app pede código de barras de produto (consulta automática de nome, marca, fotos...)?" },
    { letra: "N", nome: "Veículos (tabela FIPE)", regras: "84", pergunta: "O app trabalha com veículos (marca, modelo, ano e preço de referência FIPE)?" },
    { letra: "O", nome: "Dados territoriais e classificações fiscais", regras: "84", pergunta: "O app usa estados, municípios, código IBGE, NCM, CNAE, banco ou DDD?" },
    { letra: "P", nome: "Aplicativo de estudo ou treino", regras: "79", pergunta: "É um app de estudo, treino ou preparação?" },
    { letra: "Q", nome: "Salas online", regras: "80", pergunta: "Abre salas de jogo, estudo em grupo ou simulado para vários usuários?" },
    { letra: "R", nome: "Agendamento com página pública e cliente final", regras: "81", pergunta: "Oferece agenda com página pública e cliente final?" },
    { letra: "S", nome: "Dados dos clientes pelos meios do cliente", regras: "82", pergunta: "Os dados dos clientes ficam pelos meios do cliente, e não no core?" }
  ]),
  _letras(doc, nome) {
    try {
      const d = doc || (typeof document !== "undefined" ? document : null);
      const m = d && d.querySelector ? d.querySelector('meta[name="' + nome + '"]') : null;
      const v = m ? String(m.getAttribute("content") || "") : null;
      if (v === null) return null;
      return v.split(",").map(x => x.trim().toUpperCase()).filter(x => funcoes.CATALOGO.some(c => c.letra === x));
    } catch (e) { return null; }
  },
  ler(doc) {
    const d = doc || (typeof document !== "undefined" ? document : null);
    let livro = null;
    try { const m = d.querySelector('meta[name="fenix-livro"]'); livro = m ? m.getAttribute("content") : null; } catch (e) {}
    const on = funcoes._letras(d, "fenix-ficha"), off = funcoes._letras(d, "fenix-ficha-off");
    const marcadas = on || [], recusadas = off || [];
    const todas = funcoes.CATALOGO.map(c => c.letra);
    return { livro, marcadas, recusadas, naoPerguntadas: todas.filter(l => !marcadas.includes(l) && !recusadas.includes(l)), temSelo: !!livro };
  },
  situacao(doc) {
    const r = funcoes.ler(doc);
    return funcoes.CATALOGO.map(c => ({ ...c, estado: r.marcadas.includes(c.letra) ? "marcada" : r.recusadas.includes(c.letra) ? "recusada" : "nao-perguntada" }));
  },
  diferenca(doc, novasMarcadas) {
    const r = funcoes.ler(doc), novas = (novasMarcadas || []).map(x => String(x).toUpperCase());
    return { incluir: novas.filter(l => !r.marcadas.includes(l)), excluir: r.marcadas.filter(l => !novas.includes(l)) };
  },
  metaTags(marcadas, livro) {
    const on = funcoes.CATALOGO.map(c => c.letra).filter(l => (marcadas || []).map(x => String(x).toUpperCase()).includes(l));
    const off = funcoes.CATALOGO.map(c => c.letra).filter(l => !on.includes(l));
    return '<meta name="fenix-livro" content="' + (livro || _CORE_VERSAO) + '">\n<meta name="fenix-ficha" content="' + on.join(",") + '">\n<meta name="fenix-ficha-off" content="' + off.join(",") + '">';
  },
  texto(doc) {
    const s = funcoes.situacao(doc);
    const lin = (est, rot) => { const l = s.filter(x => x.estado === est); return l.length ? rot + ": " + l.map(x => x.letra + " (" + x.nome + ")").join("; ") : ""; };
    return [lin("marcada", "Marcadas"), lin("recusada", "Não marcadas"), lin("nao-perguntada", "Ainda não perguntadas")].filter(Boolean).join("\n");
  }
};

/**
 * FenixCore.endereco — endereço padrão da Fênix (regra 85). Campos (data-end="..."):
 *   cep, ibge, logradouro (TIPO: R., Av., Pç.), endereco (NOME da via: Sergipe), numero,
 *   complemento, referencia, bairro, cidade, uf, observacao.
 * Dados (objeto): { cep, codigoIBGE, tipoLogradouro, nomeLogradouro, numero, complemento, referencia, bairro, cidade, uf, observacao }.
 *   endereco.html(prefixo?)                 -> markup do bloco completo, na ordem da regra 85
 *   endereco.ligar(raiz?, opcoes?)          -> liga o CEP: ao sair do campo (Enter, Tab, clique fora) busca e preenche;
 *                                              tudo continua editável. Devolve { preencher, ler, validar, limpar }
 *   endereco.abreviarTipo("Rua")            -> "R."      endereco.separarLogradouro("Rua Sergipe") -> { tipo: "R.", tipoExtenso: "Rua", nome: "Sergipe" }
 *   endereco.montarLogradouro("R.", "Sergipe") -> "R. Sergipe"   endereco.abreviarComplemento("Apartamento 12") -> "Apto 12"
 *   endereco.abreviarTitulos("Avenida Doutor Silva") -> "Avenida Dr. Silva"
 * A abreviação segue a prática dos Correios (R., Av., Pç., Rod. ...); não há norma ABNT específica que eu tenha podido confirmar.
 */
const _TIPOS_LOGR = [["Alameda", "Al."], ["Avenida", "Av."], ["Beco", "Bc."], ["Caminho", "Cam."], ["Conjunto", "Conj."], ["Estrada", "Estr."], ["Largo", "Lg."], ["Loteamento", "Lot."], ["Parque", "Pq."], ["Passagem", "Pass."], ["Praça", "Pç."], ["Quadra", "Q."], ["Rodovia", "Rod."], ["Rua", "R."], ["Travessa", "Trav."], ["Viela", "Vl."], ["Via", "V."]];
const _TITULOS_LOGR = [["Doutor", "Dr."], ["Doutora", "Dra."], ["Professor", "Prof."], ["Professora", "Profa."], ["Engenheiro", "Eng."], ["Coronel", "Cel."], ["General", "Gen."], ["Governador", "Gov."], ["Presidente", "Pres."], ["Senador", "Sen."], ["Deputado", "Dep."], ["Capitão", "Cap."], ["Major", "Maj."], ["Tenente", "Ten."], ["Marechal", "Mal."], ["Almirante", "Alm."], ["Monsenhor", "Mons."], ["Padre", "Pe."], ["Vereador", "Ver."], ["Prefeito", "Pref."]];
const _COMPL_ABREV = [["Apartamento", "Apto"], ["Bloco", "Bl."], ["Sala", "Sl."], ["Loja", "Lj."], ["Andar", "And."], ["Conjunto", "Conj."], ["Quadra", "Q."], ["Lote", "Lt."]];
const _semAc = s => String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function _trocarPalavras(txt, tabela) {
  const mapa = {}; tabela.forEach(([a, b]) => { mapa[_semAc(a)] = b; });
  return String(txt == null ? "" : txt).replace(/[A-Za-zÀ-ÿ]+/g, w => mapa[_semAc(w)] || w);
}
const endereco = {
  TIPOS: Object.freeze(_TIPOS_LOGR.map(x => x.slice())),
  CAMPOS: Object.freeze(["cep", "ibge", "logradouro", "endereco", "numero", "complemento", "referencia", "bairro", "cidade", "uf", "observacao"]),
  abreviarTipo(t) {
    const k = _semAc(t).replace(/\./g, "").trim();
    for (const [ext, ab] of _TIPOS_LOGR) if (_semAc(ext) === k || _semAc(ab).replace(/\./g, "") === k) return ab;
    return "";
  },
  separarLogradouro(txt) {
    const s = String(txt == null ? "" : txt).trim().replace(/\s+/g, " ");
    const m = /^([A-Za-zÀ-ÿ]+\.?)(?:\s+(.*))?$/.exec(s);
    if (m) {
      const ab = endereco.abreviarTipo(m[1]);
      if (ab) { const ext = (_TIPOS_LOGR.find(x => x[1] === ab) || [""])[0]; return { tipo: ab, tipoExtenso: ext, nome: (m[2] || "").trim() }; }
    }
    return { tipo: "", tipoExtenso: "", nome: s };
  },
  montarLogradouro(tipo, nome) { return [String(tipo || "").trim(), String(nome || "").trim()].filter(Boolean).join(" "); },
  abreviarComplemento(txt) { return _trocarPalavras(txt, _COMPL_ABREV); },
  abreviarTitulos(txt) { return _trocarPalavras(txt, _TITULOS_LOGR); },
  html(prefixo) {
    const p = prefixo || "end";
    const c = (campo, rot, extra) => '<div class="fx-campo"><label for="' + p + "-" + campo + '">' + rot + '</label><input id="' + p + "-" + campo + '" data-end="' + campo + '" ' + (extra || "") + "></div>";
    return '<fieldset class="fx-endereco"><legend>Endereço</legend>' +
      c("cep", "CEP", 'data-mask="cep" data-consulta="cep" inputmode="numeric" autocomplete="postal-code"') +
      c("ibge", "Código IBGE", 'inputmode="numeric" maxlength="7"') +
      c("logradouro", "Logradouro (tipo)", 'placeholder="R., Av., Pç., Rod." maxlength="8"') +
      c("endereco", "Endereço", 'autocomplete="address-line1"') +
      c("numero", "Nº", 'maxlength="10"') +
      c("complemento", "Complemento", 'autocomplete="address-line2"') +
      c("referencia", "Ponto de referência", "") +
      c("bairro", "Bairro", "") +
      c("cidade", "Cidade", "") +
      c("uf", "UF", 'data-mask="uf" maxlength="2"') +
      c("observacao", "Observação", "") + "</fieldset>";
  },
  ligar(raiz, opcoes) { return _ligarEndereco(raiz || (typeof document !== "undefined" ? document : null), opcoes || {}); }
};

/**
 * FenixCore.consultas — consultas automáticas por API aberta (regra 84). Nada usa o Firestore.
 * Cada função devolve um objeto padronizado com `fontes` (de onde veio cada campo) e `falhas`
 * (APIs que não responderam), ou null se nenhuma fonte achou. A primária preenche e as
 * secundárias completam SÓ o que ficou vazio. Há cache de 24 h no aparelho (localStorage) e
 * tempo limite de 8 s por chamada.
 *   consultas.cnpj(cnpj)      BrasilAPI -> CNPJ.ws -> (endereço) CEP
 *   consultas.cep(cep)        ViaCEP -> BrasilAPI v2 -> (código IBGE) API do IBGE
 *   consultas.isbn(isbn)      BrasilAPI -> Google Books -> Open Library
 *   consultas.gtin(codigo)    Open Food Facts -> Open Products Facts -> Open Beauty Facts
 *   consultas.fipe.marcas(tipo) / modelos(tipo, marca) / preco(codigoFipe)   (BrasilAPI; tipo: carros|motos|caminhoes)
 *   consultas.ibge.estados() / municipios(uf) / regioes() / paises() / codigoMunicipio(cidade, uf)
 *   consultas.ncm(codigo) / banco(codigo) / ddd(ddd) / cnae(codigo)
 *   consultas.ligar(raiz?, opcoes?)   liga campos do HTML (data-consulta="cnpj|cep|isbn|gtin") aos alvos (data-cnpj="..." etc.)
 * CPF não tem consulta pública: só validação (mascaras.validar("cpf", ...)). Não há consulta de placa.
 * GS1 Brasil exige contrato e não está ligada; CFOP, CEST e NBS não têm API aberta conhecida (só validação de formato).
 */
const _CONS_TTL = 24 * 3600 * 1000;
function _consCache(chave, valor) {
  try {
    const k = "fx_cons_" + chave;
    if (valor === undefined) { const r = localStorage.getItem(k); if (!r) return null; const o = JSON.parse(r); return Date.now() - o.t < _CONS_TTL ? o.v : null; }
    localStorage.setItem(k, JSON.stringify({ t: Date.now(), v: valor }));
  } catch (e) { /* sem cache: segue */ }
  return null;
}
async function _consGet(url, falhas, nome) {
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const to = ctl ? setTimeout(() => ctl.abort(), 8000) : null;
  try {
    const r = await fetch(url, ctl ? { signal: ctl.signal } : undefined);
    if (r.status === 404) return null;
    if (!r.ok) { if (falhas) falhas.push(nome); return null; }
    return await r.json();
  } catch (e) { if (falhas) falhas.push(nome); return null; }
  finally { if (to) clearTimeout(to); }
}
const _vazio = v => v == null || v === "" || (Array.isArray(v) && v.length === 0);
function _completar(dest, orig, fonte, fontes, pref) {
  for (const k of Object.keys(orig)) if (_vazio(dest[k]) && !_vazio(orig[k])) { dest[k] = orig[k]; fontes[(pref || "") + k] = fonte; }
}
const _txt = v => (v == null ? "" : String(v).trim());
async function _cacheado(chave, fn) {
  const c = _consCache(chave); if (c) return c;
  const r = await fn(); if (r) _consCache(chave, r); return r;
}
const _consIbge = {
  async estados() { return _cacheado("ibge_uf", async () => { const j = await _consGet("https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome"); return j ? j.map(e => ({ id: e.id, sigla: e.sigla, nome: e.nome, regiao: e.regiao && e.regiao.nome })) : null; }); },
  async municipios(uf) { const u = _txt(uf).toUpperCase(); if (!/^[A-Z]{2}$/.test(u)) throw new Error("UF inválida: " + uf); return _cacheado("ibge_mun_" + u, async () => { const j = await _consGet("https://servicodados.ibge.gov.br/api/v1/localidades/estados/" + u + "/municipios"); return j ? j.map(m => ({ id: m.id, nome: m.nome })) : null; }); },
  async regioes() { return _cacheado("ibge_reg", async () => { const j = await _consGet("https://servicodados.ibge.gov.br/api/v1/localidades/regioes"); return j ? j.map(r => ({ id: r.id, sigla: r.sigla, nome: r.nome })) : null; }); },
  async paises() { return _cacheado("ibge_pais", async () => { const j = await _consGet("https://servicodados.ibge.gov.br/api/v1/localidades/paises"); return j ? j.map(p => ({ id: p.id && p.id["ISO-ALPHA-2"], nome: p.nome })) : null; }); },
  async codigoMunicipio(cidade, uf) {
    const lista = await _consIbge.municipios(uf); if (!lista) return null;
    const k = _semAc(cidade).trim(); const m = lista.find(x => _semAc(x.nome) === k);
    return m ? String(m.id) : null;
  }
};
const consultas = {
  ibge: _consIbge,
  async cep(cep) {
    const c = limparDocumento(cep);
    if (c.length !== 8) throw new Error("CEP inválido: " + cep);
    return _cacheado("cep_" + c, async () => {
      const falhas = [], fontes = {}; const r = { cep: c, codigoIBGE: "", tipoLogradouro: "", nomeLogradouro: "", bairro: "", cidade: "", uf: "" };
      let achou = false;
      const v = await _consGet("https://viacep.com.br/ws/" + c + "/json/", falhas, "viacep");
      if (v && !v.erro) {
        achou = true; const sp = endereco.separarLogradouro(v.logradouro);
        _completar(r, { codigoIBGE: _txt(v.ibge), tipoLogradouro: sp.tipo, nomeLogradouro: sp.nome, bairro: _txt(v.bairro), cidade: _txt(v.localidade), uf: _txt(v.uf).toUpperCase() }, "viacep", fontes);
      }
      if (_vazio(r.nomeLogradouro) || _vazio(r.cidade) || _vazio(r.uf) || (_vazio(r.bairro) && !achou)) {
        const b = await _consGet("https://brasilapi.com.br/api/cep/v2/" + c, falhas, "brasilapi-cep");
        if (b && !b.errors) { achou = true; const sp = endereco.separarLogradouro(b.street); _completar(r, { tipoLogradouro: sp.tipo, nomeLogradouro: sp.nome, bairro: _txt(b.neighborhood), cidade: _txt(b.city), uf: _txt(b.state).toUpperCase() }, "brasilapi-cep", fontes); }
      }
      if (!achou) return null;
      if (_vazio(r.codigoIBGE) && r.cidade && r.uf) { const id = await _consIbge.codigoMunicipio(r.cidade, r.uf).catch(() => null); if (id) { r.codigoIBGE = id; fontes.codigoIBGE = "ibge"; } }
      r.logradouroCompleto = endereco.montarLogradouro(r.tipoLogradouro, r.nomeLogradouro);
      r.fontes = fontes; r.falhas = falhas; return r;
    });
  },
  async cnpj(cnpj) {
    const c = limparDocumento(cnpj);
    if (!validarCNPJ(c)) throw new Error("CNPJ inválido: " + cnpj);
    return _cacheado("cnpj_" + c, async () => {
      const falhas = [], fontes = {};
      const r = { cnpj: c, razaoSocial: "", nomeFantasia: "", situacaoCadastral: "", dataAbertura: "", naturezaJuridica: "", porte: "", capitalSocial: "", cnaePrincipal: "", cnaePrincipalCodigo: "", cnaesSecundarios: [], socios: [], telefone: "", email: "", endereco: { cep: "", codigoIBGE: "", tipoLogradouro: "", nomeLogradouro: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" } };
      const so = x => (/^(r|rua|av|avenida|al|alameda|pc|praca|rod|rodovia|estr|estrada|trav|travessa)\.?$/.test(_semAc(x).trim()) ? "" : x);
      let achou = false;
      const a = await _consGet("https://brasilapi.com.br/api/cnpj/v1/" + c, falhas, "brasilapi");
      if (a && a.razao_social) {
        achou = true;
        const sp = endereco.separarLogradouro(so(_txt(a.logradouro)) ? _txt(a.descricao_tipo_de_logradouro) + " " + _txt(a.logradouro) : "");
        _completar(r, { razaoSocial: _txt(a.razao_social), nomeFantasia: _txt(a.nome_fantasia), situacaoCadastral: _txt(a.descricao_situacao_cadastral), dataAbertura: _txt(a.data_inicio_atividade), naturezaJuridica: _txt(a.natureza_juridica), porte: _txt(a.porte || a.descricao_porte), capitalSocial: a.capital_social == null ? "" : a.capital_social, cnaePrincipal: _txt(a.cnae_fiscal_descricao), cnaePrincipalCodigo: _txt(a.cnae_fiscal), cnaesSecundarios: (a.cnaes_secundarios || []).filter(x => x && x.codigo).map(x => ({ codigo: String(x.codigo), descricao: _txt(x.descricao) })), socios: (a.qsa || []).map(s => ({ nome: _txt(s.nome_socio), qualificacao: _txt(s.qualificacao_socio) })), telefone: _txt(a.ddd_telefone_1), email: _txt(a.email).toLowerCase() }, "brasilapi", fontes);
        _completar(r.endereco, { cep: limparDocumento(a.cep), codigoIBGE: _txt(a.codigo_municipio_ibge), tipoLogradouro: sp.tipo || endereco.abreviarTipo(a.descricao_tipo_de_logradouro), nomeLogradouro: sp.nome || (so(_txt(a.logradouro)) ? _txt(a.logradouro) : ""), numero: _txt(a.numero), complemento: _txt(a.complemento), bairro: _txt(a.bairro), cidade: _txt(a.municipio), uf: _txt(a.uf).toUpperCase() }, "brasilapi", fontes, "endereco.");
      }
      const chaves = () => _vazio(r.razaoSocial) || _vazio(r.situacaoCadastral) || _vazio(r.cnaePrincipal) || _vazio(r.naturezaJuridica) || _vazio(r.endereco.nomeLogradouro) || _vazio(r.endereco.bairro) || _vazio(r.endereco.cidade) || _vazio(r.endereco.uf) || _vazio(r.endereco.cep);
      if (!achou || chaves()) {
        const w = await _consGet("https://publica.cnpj.ws/cnpj/" + c, falhas, "cnpjws");
        if (w && w.razao_social) {
          achou = true; const e = w.estabelecimento || {};
          const sp = endereco.separarLogradouro(_txt(e.tipo_logradouro) + " " + _txt(e.logradouro));
          _completar(r, { razaoSocial: _txt(w.razao_social), nomeFantasia: _txt(e.nome_fantasia), situacaoCadastral: _txt(e.situacao_cadastral), dataAbertura: _txt(e.data_inicio_atividade), naturezaJuridica: _txt(w.natureza_juridica && w.natureza_juridica.descricao), porte: _txt(w.porte && w.porte.descricao), capitalSocial: w.capital_social == null ? "" : w.capital_social, cnaePrincipal: _txt(e.atividade_principal && e.atividade_principal.descricao), cnaePrincipalCodigo: _txt(e.atividade_principal && (e.atividade_principal.subclasse || e.atividade_principal.id)), cnaesSecundarios: (e.atividades_secundarias || []).map(x => ({ codigo: _txt(x.subclasse || x.id), descricao: _txt(x.descricao) })), socios: (w.socios || []).map(s => ({ nome: _txt(s.nome), qualificacao: _txt(s.qualificacao_socio && s.qualificacao_socio.descricao) })), telefone: _txt(e.ddd1) + _txt(e.telefone1), email: _txt(e.email).toLowerCase() }, "cnpjws", fontes);
          _completar(r.endereco, { cep: limparDocumento(e.cep), codigoIBGE: _txt(e.cidade && e.cidade.ibge_id), tipoLogradouro: sp.tipo, nomeLogradouro: sp.nome, numero: _txt(e.numero), complemento: _txt(e.complemento), bairro: _txt(e.bairro), cidade: _txt(e.cidade && e.cidade.nome), uf: _txt(e.estado && e.estado.sigla).toUpperCase() }, "cnpjws", fontes, "endereco.");
        }
      }
      if (!achou) return null;
      const en = r.endereco;
      if (en.cep.length === 8 && (_vazio(en.nomeLogradouro) || _vazio(en.bairro) || _vazio(en.cidade) || _vazio(en.uf) || _vazio(en.codigoIBGE))) {
        const x = await consultas.cep(en.cep).catch(() => null);
        if (x) _completar(en, { codigoIBGE: x.codigoIBGE, tipoLogradouro: x.tipoLogradouro, nomeLogradouro: x.nomeLogradouro, bairro: x.bairro, cidade: x.cidade, uf: x.uf }, "cep:" + (x.fontes.nomeLogradouro || x.fontes.cidade || "cep"), fontes, "endereco.");
      } else if (_vazio(en.codigoIBGE) && en.cidade && en.uf) {
        const id = await _consIbge.codigoMunicipio(en.cidade, en.uf).catch(() => null); if (id) { en.codigoIBGE = id; fontes["endereco.codigoIBGE"] = "ibge"; }
      }
      if (!_vazio(en.tipoLogradouro) || !_vazio(en.nomeLogradouro)) en.logradouroCompleto = endereco.montarLogradouro(en.tipoLogradouro, en.nomeLogradouro);
      r.fontes = fontes; r.falhas = falhas; return r;
    });
  },
  async isbn(isbn) {
    const raw = _alnum(isbn);
    if (!mascaras.validar("isbn", raw)) throw new Error("ISBN inválido: " + isbn);
    const i13 = raw.length === 13 ? raw : mascaras.isbn10para13(raw), i10 = raw.length === 10 ? raw : mascaras.isbn13para10(raw);
    return _cacheado("isbn_" + (i13 || raw), async () => {
      const falhas = [], fontes = {}; const r = { isbn13: i13 || "", isbn10: i10 || "", titulo: "", subtitulo: "", autores: [], editora: "", dataPublicacao: "", paginas: "", idioma: "", sinopse: "", categorias: [], capaUrl: "" };
      let achou = false; const cod = i13 || raw;
      const b = await _consGet("https://brasilapi.com.br/api/isbn/v1/" + cod, falhas, "brasilapi-isbn");
      if (b && (b.title || b.isbn)) { achou = true; _completar(r, { titulo: _txt(b.title), subtitulo: _txt(b.subtitle), autores: (b.authors || []).map(_txt).filter(Boolean), editora: _txt(b.publisher), dataPublicacao: _txt(b.year), paginas: b.page_count || "", sinopse: _txt(b.synopsis), categorias: (b.subjects || []).map(_txt).filter(Boolean), capaUrl: _txt(b.cover_url) }, "brasilapi-isbn", fontes); }
      const falta = () => _vazio(r.titulo) || _vazio(r.autores) || _vazio(r.editora) || _vazio(r.paginas) || _vazio(r.sinopse) || _vazio(r.capaUrl) || _vazio(r.idioma);
      if (!achou || falta()) {
        const g = await _consGet("https://www.googleapis.com/books/v1/volumes?q=isbn:" + cod, falhas, "google-books");
        const v = g && g.items && g.items[0] && g.items[0].volumeInfo;
        if (v) { achou = true; _completar(r, { titulo: _txt(v.title), subtitulo: _txt(v.subtitle), autores: (v.authors || []).map(_txt), editora: _txt(v.publisher), dataPublicacao: _txt(v.publishedDate), paginas: v.pageCount || "", idioma: _txt(v.language), sinopse: _txt(v.description), categorias: (v.categories || []).map(_txt), capaUrl: _txt(v.imageLinks && (v.imageLinks.thumbnail || v.imageLinks.smallThumbnail)).replace(/^http:/, "https:") }, "google-books", fontes); }
      }
      if (!achou || falta()) {
        const o = await _consGet("https://openlibrary.org/api/books?bibkeys=ISBN:" + cod + "&format=json&jscmd=data", falhas, "open-library");
        const v = o && o["ISBN:" + cod];
        if (v) { achou = true; _completar(r, { titulo: _txt(v.title), subtitulo: _txt(v.subtitle), autores: (v.authors || []).map(x => _txt(x.name)), editora: ((v.publishers || [])[0] || {}).name || "", dataPublicacao: _txt(v.publish_date), paginas: v.number_of_pages || "", categorias: (v.subjects || []).slice(0, 8).map(x => _txt(x.name)), capaUrl: _txt(v.cover && (v.cover.medium || v.cover.large || v.cover.small)) }, "open-library", fontes); }
      }
      if (!achou) return null;
      r.fontes = fontes; r.falhas = falhas; return r;
    });
  },
  async gtin(codigo) {
    const d = limparDocumento(codigo);
    if (!mascaras.validar("ean", d)) throw new Error("Código de barras inválido: " + codigo);
    return _cacheado("gtin_" + d, async () => {
      const falhas = [], fontes = {}; const r = { gtin: d, nome: "", marca: "", quantidade: "", categorias: "", ingredientes: "", alergenicos: "", nutricao: null, fotoUrl: "" };
      let achou = false;
      const bases = [["open-food-facts", "https://world.openfoodfacts.org"], ["open-products-facts", "https://world.openproductsfacts.org"], ["open-beauty-facts", "https://world.openbeautyfacts.org"]];
      for (const [nome, base] of bases) {
        if (achou && !_vazio(r.nome) && !_vazio(r.marca) && !_vazio(r.fotoUrl) && !_vazio(r.quantidade)) break;
        const j = await _consGet(base + "/api/v2/product/" + d + ".json?fields=product_name,brands,quantity,categories,ingredients_text,allergens,nutriments,image_url", falhas, nome);
        const p = j && j.status === 1 && j.product;
        if (p) { achou = true; _completar(r, { nome: _txt(p.product_name), marca: _txt(p.brands), quantidade: _txt(p.quantity), categorias: _txt(p.categories), ingredientes: _txt(p.ingredients_text), alergenicos: _txt(p.allergens).replace(/\ben:/g, ""), nutricao: p.nutriments && Object.keys(p.nutriments).length ? p.nutriments : null, fotoUrl: _txt(p.image_url) }, nome, fontes); }
      }
      if (!achou) return null;
      r.fontes = fontes; r.falhas = falhas; return r;
    });
  },
  fipe: {
    _tipo(t) { const k = _semAc(t); const m = { carro: "carros", carros: "carros", moto: "motos", motos: "motos", caminhao: "caminhoes", caminhoes: "caminhoes" }[k]; if (!m) throw new Error("Tipo de veículo inválido (carros, motos ou caminhoes): " + t); return m; },
    async marcas(tipo) { const t = consultas.fipe._tipo(tipo); return _cacheado("fipe_m_" + t, async () => { const j = await _consGet("https://brasilapi.com.br/api/fipe/marcas/v1/" + t); return j ? j.map(x => ({ codigo: String(x.valor), nome: x.nome })) : null; }); },
    async modelos(tipo, codigoMarca) { const t = consultas.fipe._tipo(tipo); return _cacheado("fipe_mo_" + t + "_" + codigoMarca, async () => { const j = await _consGet("https://brasilapi.com.br/api/fipe/veiculos/v1/" + t + "/" + encodeURIComponent(codigoMarca)); return j ? j.map(x => ({ nome: x.modelo })) : null; }); },
    async preco(codigoFipe) { const c = _txt(codigoFipe); if (!/^[0-9]{6}-?[0-9]$/.test(c)) throw new Error("Código FIPE inválido: " + codigoFipe); return _cacheado("fipe_p_" + c, async () => { const j = await _consGet("https://brasilapi.com.br/api/fipe/preco/v1/" + c); return j && j.length ? j.map(x => ({ marca: x.marca, modelo: x.modelo, anoModelo: x.anoModelo, combustivel: x.combustivel, codigoFipe: x.codigoFipe, referencia: x.mesReferencia, valor: mascaras.moedaParaNumero(x.valor) })) : null; }); }
  },
  async ncm(codigo) { const d = limparDocumento(codigo); if (d.length !== 8) throw new Error("NCM inválido: " + codigo); return _cacheado("ncm_" + d, async () => { const j = await _consGet("https://brasilapi.com.br/api/ncm/v1/" + d); return j && j.codigo ? { codigo: j.codigo, descricao: _txt(j.descricao), inicio: j.data_inicio, fim: j.data_fim } : null; }); },
  async banco(codigo) { const d = limparDocumento(codigo); if (!d) throw new Error("Código de banco inválido: " + codigo); return _cacheado("banco_" + d, async () => { const j = await _consGet("https://brasilapi.com.br/api/banks/v1/" + Number(d)); return j && j.code != null ? { codigo: String(j.code), ispb: j.ispb, nome: _txt(j.name), nomeCompleto: _txt(j.fullName) } : null; }); },
  async ddd(ddd) { const d = limparDocumento(ddd); if (d.length !== 2) throw new Error("DDD inválido: " + ddd); return _cacheado("ddd_" + d, async () => { const j = await _consGet("https://brasilapi.com.br/api/ddd/v1/" + d); return j && j.state ? { ddd: d, uf: j.state, cidades: j.cities || [] } : null; }); },
  async cnae(codigo) { const d = limparDocumento(codigo); if (d.length < 5) throw new Error("CNAE inválido: " + codigo); return _cacheado("cnae_" + d, async () => { const j = await _consGet("https://servicodados.ibge.gov.br/api/v2/cnae/subclasses/" + d); const x = Array.isArray(j) ? j[0] : null; return x ? { codigo: String(x.id), descricao: _txt(x.descricao) } : null; }); },
  ligar(raiz, opcoes) { return _ligarConsultas(raiz || (typeof document !== "undefined" ? document : null), opcoes || {}); }
};

// ---- DOM: ligação dos campos (regras 84 e 85) ----
function _setAuto(el, valor) {
  if (!el) return;
  const v = valor == null ? "" : String(valor);
  if (el.tagName && el.tagName.toUpperCase() === "IMG") { el.setAttribute("src", v); return; }
  el.value = v; el.setAttribute("data-fx-auto", "1");
  try { el.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) { /* ambiente sem DOM */ }
}
function _podeSobrescrever(el, forcar) { return !!el && (forcar || _vazio(el.value) || el.getAttribute("data-fx-auto") === "1"); }
function _marcarManual(el) { if (el && el.addEventListener) el.addEventListener("input", e => { if (e && e.isTrusted) el.removeAttribute("data-fx-auto"); }); }
function _ligarEndereco(raiz, opcoes) {
  const q = c => (raiz && raiz.querySelector ? raiz.querySelector('[data-end="' + c + '"]') : null);
  const campos = {}; endereco.CAMPOS.forEach(c => { campos[c] = q(c); if (campos[c]) _marcarManual(campos[c]); });
  let ultimo = "";
  const ctl = {
    campos,
    preencher(d, forcar) {
      d = d || {};
      const m = { ibge: d.codigoIBGE, logradouro: d.tipoLogradouro, endereco: d.nomeLogradouro, numero: d.numero, complemento: d.complemento ? endereco.abreviarComplemento(d.complemento) : d.complemento, referencia: d.referencia, bairro: d.bairro, cidade: d.cidade, uf: d.uf, observacao: d.observacao };
      if (d.cep) m.cep = mascaras.cep(d.cep);
      for (const k of Object.keys(m)) if (m[k] != null && m[k] !== "" && campos[k] && (k === "cep" || _podeSobrescrever(campos[k], forcar))) _setAuto(campos[k], m[k]);
      if (d.cep) ultimo = limparDocumento(d.cep);
    },
    ler() {
      const v = c => (campos[c] ? String(campos[c].value || "").trim() : "");
      const tipo = v("logradouro"), nome = v("endereco");
      return { cep: limparDocumento(v("cep")), codigoIBGE: limparDocumento(v("ibge")), tipoLogradouro: tipo, nomeLogradouro: nome, logradouroCompleto: endereco.montarLogradouro(tipo, nome), numero: v("numero"), complemento: v("complemento"), referencia: v("referencia"), bairro: v("bairro"), cidade: v("cidade"), uf: v("uf").toUpperCase(), observacao: v("observacao") };
    },
    validar() {
      const d = ctl.ler(), p = [];
      if (d.cep.length !== 8) p.push("CEP");
      if (!d.nomeLogradouro) p.push("Endereço");
      if (!d.numero) p.push("Nº");
      if (!d.bairro) p.push("Bairro");
      if (!d.cidade) p.push("Cidade");
      if (!mascaras.validar("uf", d.uf)) p.push("UF");
      return p;
    },
    limpar() { endereco.CAMPOS.forEach(c => { if (campos[c]) { campos[c].value = ""; campos[c].removeAttribute("data-fx-auto"); } }); ultimo = ""; },
    async buscar() {
      const c = campos.cep; if (!c) return null;
      const cep = limparDocumento(c.value);
      if (cep.length !== 8 || cep === ultimo) return null;
      const st = raiz.querySelector ? raiz.querySelector("[data-end-status]") : null; if (st) st.textContent = "Buscando o CEP...";
      let r = null; try { r = await consultas.cep(cep); } catch (e) { r = null; }
      if (r) { ctl.preencher(r, true); if (st) st.textContent = ""; }
      else { ultimo = cep; if (st) st.textContent = "CEP não encontrado ou sem internet: preencha o endereço à mão."; }
      try { c.dispatchEvent(new CustomEvent("fenix-consulta", { detail: { tipo: "cep", resultado: r }, bubbles: true })); } catch (e) {}
      return r;
    }
  };
  if (campos.cep && campos.cep.addEventListener) {
    const go = () => { ctl.buscar(); };
    campos.cep.addEventListener("change", go); campos.cep.addEventListener("blur", go);
    campos.cep.addEventListener("keydown", e => { if (e && (e.key === "Enter" || e.key === "Tab")) go(); });
  }
  return ctl;
}
function _ligarConsultas(raiz, opcoes) {
  const gatilhos = raiz && raiz.querySelectorAll ? Array.from(raiz.querySelectorAll("[data-consulta]")) : [];
  let endCtl = null; const temEnd = raiz && raiz.querySelector && raiz.querySelector("[data-end]");
  if (temEnd) endCtl = _ligarEndereco(raiz, opcoes);
  const alvo = (tipo, campo) => raiz.querySelector('[data-' + tipo + '="' + campo + '"]');
  const ultimo = {};
  const aplicar = {
    cnpj(r, forcar) {
      const txt = { razaoSocial: r.razaoSocial, nomeFantasia: r.nomeFantasia, situacaoCadastral: r.situacaoCadastral, dataAbertura: r.dataAbertura, naturezaJuridica: r.naturezaJuridica, porte: r.porte, cnaePrincipal: (r.cnaePrincipalCodigo ? r.cnaePrincipalCodigo + " - " : "") + r.cnaePrincipal, telefone: r.telefone ? mascaras.telefone(r.telefone) : "", email: r.email };
      for (const k of Object.keys(txt)) { const el = alvo("cnpj", k); if (el && txt[k] && _podeSobrescrever(el, forcar)) _setAuto(el, txt[k]); }
      if (endCtl && r.endereco) endCtl.preencher(r.endereco, forcar);
    },
    isbn(r, forcar) {
      const t = { titulo: r.titulo, subtitulo: r.subtitulo, autores: (r.autores || []).join(", "), editora: r.editora, dataPublicacao: r.dataPublicacao, paginas: r.paginas, idioma: r.idioma, sinopse: r.sinopse, categorias: (r.categorias || []).join(", "), capaUrl: r.capaUrl };
      for (const k of Object.keys(t)) { const el = alvo("isbn", k); if (el && t[k] !== "" && t[k] != null && _podeSobrescrever(el, forcar || el.tagName === "IMG")) _setAuto(el, t[k]); }
    },
    gtin(r, forcar) {
      const t = { nome: r.nome, marca: r.marca, quantidade: r.quantidade, categorias: r.categorias, ingredientes: r.ingredientes, alergenicos: r.alergenicos, fotoUrl: r.fotoUrl };
      for (const k of Object.keys(t)) { const el = alvo("gtin", k); if (el && t[k] && _podeSobrescrever(el, forcar || el.tagName === "IMG")) _setAuto(el, t[k]); }
    }
  };
  const ctl = { endereco: endCtl, gatilhos, async consultar(el) {
    const tipo = String(el.getAttribute("data-consulta") || "").toLowerCase();
    if (tipo === "cep" || !aplicar[tipo]) return null;
    const val = String(el.value || "").trim();
    if (!val || ultimo[tipo] === val) return null;
    if (!mascaras.validar(tipo === "gtin" ? "ean" : tipo, val)) return null;
    const st = raiz.querySelector("[data-consulta-status='" + tipo + "']"); if (st) st.textContent = "Consultando...";
    let r = null; try { r = await consultas[tipo](val); } catch (e) { r = null; }
    const mudou = ultimo[tipo] !== undefined && ultimo[tipo] !== val; ultimo[tipo] = val;
    if (r) { aplicar[tipo](r, mudou || true); if (st) st.textContent = ""; }
    else if (st) st.textContent = "Não encontrado ou sem internet: preencha à mão.";
    try { el.dispatchEvent(new CustomEvent("fenix-consulta", { detail: { tipo, resultado: r }, bubbles: true })); } catch (e) {}
    return r;
  } };
  gatilhos.forEach(el => {
    if (String(el.getAttribute("data-consulta")).toLowerCase() === "cep") return;
    const go = () => { ctl.consultar(el); };
    el.addEventListener("change", go); el.addEventListener("blur", go);
    el.addEventListener("keydown", e => { if (e && (e.key === "Enter" || e.key === "Tab")) go(); });
  });
  return ctl;
}

// ============================================================================
// 40. ACORDEÃO EXCLUSIVO (v6.9, regra 18)
// ============================================================================
/**
 * Quando há mais de um acordeão no mesmo grupo (mesma tela ou mesmo container, no mesmo nível),
 * abrir um fecha o que estava aberto: o usuário abre UF, depois abre Cidades, e UF se fecha.
 *
 * Uso (uma vez, depois do init):
 *   FenixCore.acordeao.iniciar();                       // a tela inteira
 *   FenixCore.acordeao.iniciar("#painel-cadastro");     // só um container
 *
 * Marcações aceitas (as duas podem existir juntas):
 *   1. <details> nativo (abre e fecha pelo atributo `open`).
 *   2. Cabeçalho com aria-expanded + aria-controls (o app continua abrindo e fechando o próprio painel;
 *      o core fecha os outros "tocando" no cabeçalho deles, então a animação e o código do app valem).
 * Acordeão dentro de outro acordeão forma outro grupo: abrir o de dentro não fecha o de fora.
 * Para deixar um grupo de fora (vários abertos ao mesmo tempo, como numa comparação), ponha
 * data-acordeao-livre no container do grupo. O cartão do dashboard (.fx-dash-card) não entra.
 * Funciona também com acordeões criados depois (usa observação, não lista fixa).
 */
const _acordeoes = new WeakMap();
const acordeao = {
  /**
   * @param {Element|string} [container] - padrão: document.body
   * @param {object} [opcoes] - { rolar: true } rola até o cabeçalho aberto quando o fechamento do outro o empurra para fora da tela
   * @returns {{destruir: function}|null}
   */
  iniciar(container, opcoes = {}) {
    if (typeof document === "undefined" || typeof MutationObserver === "undefined") return null;
    const raiz = _resolverContainer(container) || document.body;
    if (!raiz) return null;
    if (_acordeoes.has(raiz)) return _acordeoes.get(raiz);
    const rolar = opcoes.rolar !== false;
    const SEL = "details, [aria-expanded][aria-controls]";
    const aberto = (it) => it.tagName === "DETAILS" ? it.open : it.getAttribute("aria-expanded") === "true";
    const livre = (it) => !!it.closest("[data-acordeao-livre]") || it.classList.contains("fx-dash-card");
    const pai = (it) => {
      if (it.tagName === "DETAILS") return it.parentElement ? it.parentElement.closest("details") : null;
      let p = it.parentElement;
      while (p && p !== raiz && p !== document.body) {
        if (p.id) {
          const cab = raiz.querySelector('[aria-expanded][aria-controls="' + String(p.id).replace(/"/g, '\\"') + '"]');
          if (cab && cab !== it) return cab;
        }
        if (p.tagName === "DETAILS") return p;
        p = p.parentElement;
      }
      return null;
    };
    const fechar = (it) => {
      if (it.tagName === "DETAILS") it.open = false;
      else it.click();
    };
    const obs = new MutationObserver((lista) => {
      const abertos = new Set();
      lista.forEach((m) => {
        const it = m.target;
        if (!it || !it.matches || !it.matches(SEL) || !raiz.contains(it)) return;
        if (livre(it) || !aberto(it)) return;
        abertos.add(it);
      });
      abertos.forEach((it) => {
        const meuPai = pai(it);
        const irmaos = Array.from(raiz.querySelectorAll(SEL)).filter((o) => o !== it && !livre(o) && pai(o) === meuPai && aberto(o));
        if (!irmaos.length) return;
        irmaos.forEach(fechar);
        if (rolar) {
          setTimeout(() => {
            try {
              const alvo = it.tagName === "DETAILS" ? (it.querySelector("summary") || it) : it;
              const r = alvo.getBoundingClientRect();
              if (r.top < 0) {
                const menos = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                alvo.scrollIntoView({ block: "start", behavior: menos ? "auto" : "smooth" });
              }
            } catch (e) { /* ok */ }
          }, 50);
        }
      });
    });
    obs.observe(raiz, { subtree: true, attributes: true, attributeFilter: ["open", "aria-expanded"] });
    const ctl = { destruir() { obs.disconnect(); _acordeoes.delete(raiz); } };
    _acordeoes.set(raiz, ctl);
    return ctl;
  }
};

// ============================================================================
// 41. CONFIGURAÇÃO REMOTA, REGIÃO (AUDIÊNCIA) E COMERCIAIS (v7.0, regras 88 a 90)
// ============================================================================
// Coleções (regras do Firestore): config_apps/{_todos | app} (leitura pública; grava a administração),
// audiencia_acessos/{uid}__{app} (o usuário cria, altera e apaga o PRÓPRIO; só a administração lê) e
// assinantes_nuvem/{e-mail em minúsculas}. Nada aqui guarda dado pessoal além de UF e cidade declaradas.

const _reYoutube = /^[A-Za-z0-9_-]{11}$/;
function _cfgHttps(u) { try { const x = new URL(String(u).trim()); return x.protocol === "https:" && !!x.hostname; } catch (e) { return false; } }
function _cfgTexto(v, max) { return typeof v === "string" ? v.trim().slice(0, max) : ""; }
/** Cidade sem acento, minúscula, com hífens (ex.: "São Cristóvão" -> "sao-cristovao"). */
function _cfgSlug(v) {
  return String(v == null ? "" : v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function _cfgComercial(c) {
  if (!c || typeof c !== "object") return null;
  const r = { ativo: c.ativo === true };
  const titulo = _cfgTexto(c.titulo, 120); if (titulo) r.titulo = titulo;
  const texto = _cfgTexto(c.texto, 600); if (texto) r.texto = texto;
  if (typeof c.youtube === "string" && _reYoutube.test(c.youtube.trim())) r.youtube = c.youtube.trim();
  if (_cfgHttps(c.link)) { r.link = String(c.link).trim(); const rot = _cfgTexto(c.rotuloLink, 60); if (rot) r.rotuloLink = rot; }
  return r;
}
function _cfgPatrocinio(c) {
  const r = _cfgComercial(c);
  if (!r) return null;
  r.ufs = Array.isArray(c.ufs) ? c.ufs.map((u) => String(u).trim().toUpperCase()).filter((u) => /^[A-Z]{2}$/.test(u)).slice(0, 27) : [];
  r.cidades = Array.isArray(c.cidades) ? c.cidades.map(_cfgSlug).filter(Boolean).slice(0, 200) : [];
  return r;
}

const configRemota = {
  /** Valida e normaliza um documento de config_apps (campos fora do esperado são descartados). */
  validar(c) {
    const r = {};
    if (!c || typeof c !== "object") return r;
    if (Number.isInteger(c.trialDias) && c.trialDias >= 1 && c.trialDias <= 365) r.trialDias = c.trialDias;
    if (typeof c.pedirRegiao === "boolean") r.pedirRegiao = c.pedirRegiao;
    if (c.comercialFenix) { const x = _cfgComercial(c.comercialFenix); if (x) r.comercialFenix = x; }
    if (c.portao && typeof c.portao === "object") {
      const p = { ativo: c.portao.ativo === true };
      if (Number.isInteger(c.portao.segundos) && c.portao.segundos >= 5 && c.portao.segundos <= 120) p.segundos = c.portao.segundos;
      r.portao = p;
    }
    if (Array.isArray(c.patrocinios)) r.patrocinios = c.patrocinios.slice(0, 50).map(_cfgPatrocinio).filter(Boolean);
    return r;
  },
  /** Junta `_todos` com o do app; o do app vence (comercialFenix e portao são mesclados campo a campo; patrocinios do app substitui). */
  mesclar(todos, doApp) {
    const t = todos || {}, a = doApp || {};
    const m = { ...t, ...a };
    ["comercialFenix", "portao"].forEach((k) => { if (t[k] && a[k]) m[k] = { ...t[k], ...a[k] }; });
    return m;
  },
  _chave(app) { return "fenix_config_remota_" + String(app || "app"); },
  /** Última configuração guardada neste aparelho (ou null). */
  lerCache(app) {
    try {
      const o = JSON.parse(localStorage.getItem(configRemota._chave(app)) || "null");
      return o && o.config ? configRemota.validar(o.config) : null;
    } catch (e) { return null; }
  },
  /**
   * Lê config_apps/_todos e config_apps/{app}, mescla, valida, guarda no aparelho e devolve o objeto.
   * Offline (ou erro): devolve o cache; sem cache, devolve só { _origem: "padrao" }. `_origem`: "rede" | "cache" | "padrao".
   */
  async carregar(db, app) {
    const nome = String(app || _nomeAppChamador || "app");
    let todos = null, doApp = null, falhou = false;
    try {
      const lidos = await Promise.all([getDoc(doc(db, "config_apps", "_todos")), getDoc(doc(db, "config_apps", nome))]);
      todos = lidos[0].exists() ? lidos[0].data() : {};
      doApp = lidos[1].exists() ? lidos[1].data() : {};
    } catch (e) { falhou = true; }
    if (!falhou) {
      const cfg = configRemota.mesclar(configRemota.validar(todos), configRemota.validar(doApp));
      try { localStorage.setItem(configRemota._chave(nome), JSON.stringify({ ts: Date.now(), config: cfg })); } catch (e) { /* ok */ }
      return { ...cfg, _origem: "rede" };
    }
    const c = configRemota.lerCache(nome);
    return c ? { ...c, _origem: "cache" } : { _origem: "padrao" };
  },
  /** Opções para licenca.acessoLocal a partir da configuração (trialDias). Sem trialDias, {} (padrão do core). */
  opcoesTeste(cfg) {
    return cfg && Number.isInteger(cfg.trialDias) && cfg.trialDias >= 1 && cfg.trialDias <= 365 ? { diasTeste: cfg.trialDias } : {};
  }
};

const _UFS_BR = Object.freeze([
  ["AC", "Acre"], ["AL", "Alagoas"], ["AP", "Amapá"], ["AM", "Amazonas"], ["BA", "Bahia"], ["CE", "Ceará"], ["DF", "Distrito Federal"],
  ["ES", "Espírito Santo"], ["GO", "Goiás"], ["MA", "Maranhão"], ["MT", "Mato Grosso"], ["MS", "Mato Grosso do Sul"], ["MG", "Minas Gerais"],
  ["PA", "Pará"], ["PB", "Paraíba"], ["PR", "Paraná"], ["PE", "Pernambuco"], ["PI", "Piauí"], ["RJ", "Rio de Janeiro"], ["RN", "Rio Grande do Norte"],
  ["RS", "Rio Grande do Sul"], ["RO", "Rondônia"], ["RR", "Roraima"], ["SC", "Santa Catarina"], ["SP", "São Paulo"], ["SE", "Sergipe"], ["TO", "Tocantins"]
]);
let _audSeq = 0;

const audiencia = {
  UFS: _UFS_BR,
  TEXTO_CONSENTIMENTO: "Autorizo a Fênix a contar, de forma somada por cidade e estado, quantas pessoas usam este aplicativo. A região é a que eu informo e não é verificada. Posso apagar isso quando quiser em Ajustes.",
  _chaveLocal(app) { return "fenix_audiencia_" + String(app || "app"); },
  _chaveRecusa(app) { return "fenix_audiencia_recusa_" + String(app || "app"); },
  /** Região guardada neste aparelho: { uf, cidade } ou null. */
  lerLocal(app) {
    try {
      const o = JSON.parse(localStorage.getItem(audiencia._chaveLocal(app)) || "null");
      return o && /^[A-Z]{2}$/.test(String(o.uf)) && typeof o.cidade === "string" && o.cidade ? { uf: o.uf, cidade: o.cidade } : null;
    } catch (e) { return null; }
  },
  salvarLocal(app, d) {
    const v = audiencia.validar(d);
    try { localStorage.setItem(audiencia._chaveLocal(app), JSON.stringify({ uf: v.uf, cidade: v.cidade })); localStorage.removeItem(audiencia._chaveRecusa(app)); } catch (e) { /* ok */ }
    return v;
  },
  /** Apaga a região do aparelho (Ajustes). Para apagar na nuvem, use também revogar. */
  limparLocal(app) { try { localStorage.removeItem(audiencia._chaveLocal(app)); localStorage.removeItem(audiencia._chaveRecusa(app)); } catch (e) { /* ok */ } },
  /** Marca que a pessoa escolheu "Agora não", para o app não perguntar de novo. */
  recusar(app) { try { localStorage.setItem(audiencia._chaveRecusa(app), "1"); } catch (e) { /* ok */ } },
  /** true se já respondeu (informou a região ou recusou). */
  jaRespondeu(app) {
    try { return !!audiencia.lerLocal(app) || localStorage.getItem(audiencia._chaveRecusa(app)) === "1"; } catch (e) { return false; }
  },
  validar(d) {
    const x = d && typeof d === "object" ? d : {};
    const uf = String(x.uf || "").trim().toUpperCase();
    const cidade = String(x.cidade || "").trim().replace(/\s+/g, " ");
    if (!/^[A-Z]{2}$/.test(uf)) throw new Error("Informe a UF com 2 letras.");
    if (!cidade || cidade.length > 80) throw new Error("Informe a cidade (até 80 letras).");
    return { uf, cidade, versao: String(x.versao || "").slice(0, 20) };
  },
  /** Grava audiencia_acessos/{uid}__{app}. Só para quem tem Conta Fênix (uid); a pessoa consente antes (montarSeletor). */
  async registrar(db, uid, app, d) {
    if (!uid) throw new Error("Região na nuvem só para quem tem Conta Fênix.");
    const nome = String(app || "").trim();
    if (!nome || nome.length > 60) throw new Error("Nome do app inválido.");
    const v = audiencia.validar(d);
    await setDoc(doc(db, "audiencia_acessos", uid + "__" + nome), { app: nome, uf: v.uf, cidade: v.cidade, uid, versao: v.versao, ts: serverTimestamp() });
    return v;
  },
  /** Apaga o próprio registro (revoga o consentimento). */
  async revogar(db, uid, app) {
    if (!uid) return false;
    await deleteDoc(doc(db, "audiencia_acessos", uid + "__" + String(app || "")));
    return true;
  },
  /** SÓ ADMINISTRADOR (as regras negam a leitura aos demais). Totais por cidade, UF e Brasil; `app` filtra um app. */
  async contar(db, app) {
    const base = collection(db, "audiencia_acessos");
    const snaps = await getDocs(app ? query(base, where("app", "==", String(app))) : base);
    const porUF = {}, porCidade = {};
    let total = 0;
    snaps.docs.forEach((d) => {
      const x = d.data() || {};
      const uf = String(x.uf || "").toUpperCase(), cid = String(x.cidade || "");
      total++;
      porUF[uf] = (porUF[uf] || 0) + 1;
      const k = uf + "|" + cid; porCidade[k] = (porCidade[k] || 0) + 1;
    });
    const ordem = (a, b) => b.total - a.total || String(a.uf + (a.cidade || "")).localeCompare(String(b.uf + (b.cidade || "")));
    return {
      app: app || null, brasil: total, total,
      ufs: Object.keys(porUF).map((uf) => ({ uf, total: porUF[uf] })).sort(ordem),
      cidades: Object.keys(porCidade).map((k) => { const i = k.indexOf("|"); return { uf: k.slice(0, i), cidade: k.slice(i + 1), total: porCidade[k] }; }).sort(ordem)
    };
  },
  /**
   * Seletor de UF e cidade com consentimento. opcoes: { container, app, valor:{uf,cidade}, textoConsentimento,
   * aoSalvar({uf,cidade}), aoRecusar() }. A cidade é um campo de texto com a lista do IBGE como sugestão
   * (se estiver offline, digite à vontade). Salvar fica desligado até marcar o consentimento. Devolve { destruir }.
   */
  montarSeletor(o) {
    o = o || {};
    const alvo = _resolverContainer(o.container);
    if (!alvo) throw new Error("audiencia.montarSeletor: container não encontrado.");
    _fxCompEstilos();
    const n = ++_audSeq;
    const caixa = document.createElement("div"); caixa.setAttribute("data-fx-audiencia", "1");
    const mk = (tag, txt, attrs) => { const e = document.createElement(tag); if (txt) e.textContent = txt; if (attrs) Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k])); return e; };
    const lblUF = mk("label", "Estado (UF)", { for: "fx-aud-uf-" + n });
    const selUF = mk("select", "", { id: "fx-aud-uf-" + n });
    selUF.style.cssText = "min-height:44px;width:100%;margin:4px 0 10px";
    selUF.appendChild(mk("option", "Escolha o estado", { value: "" }));
    _UFS_BR.forEach((u) => selUF.appendChild(mk("option", u[0] + " · " + u[1], { value: u[0] })));
    const lblCid = mk("label", "Cidade", { for: "fx-aud-cid-" + n });
    const inpCid = mk("input", "", { id: "fx-aud-cid-" + n, type: "text", list: "fx-aud-lista-" + n, autocomplete: "off", maxlength: "80" });
    inpCid.style.cssText = "min-height:44px;width:100%;margin:4px 0 10px;box-sizing:border-box";
    const lista = mk("datalist", "", { id: "fx-aud-lista-" + n });
    const ck = mk("input", "", { id: "fx-aud-ck-" + n, type: "checkbox" });
    const lblCk = mk("label", o.textoConsentimento || audiencia.TEXTO_CONSENTIMENTO, { for: "fx-aud-ck-" + n });
    const linhaCk = mk("div"); linhaCk.style.cssText = "display:flex;gap:8px;align-items:flex-start;margin:6px 0 12px"; ck.style.cssText = "min-width:24px;min-height:24px;margin-top:2px"; linhaCk.appendChild(ck); linhaCk.appendChild(lblCk);
    const botoes = mk("div", "", { class: "fx-comp-lista" });
    const btSalvar = mk("button", "Salvar", { type: "button", class: "fx-comp-zap" }); btSalvar.disabled = true;
    const btNao = mk("button", "Agora não", { type: "button" });
    const msg = mk("p", "", { class: "fx-comp-peq", role: "status", "aria-live": "polite" });
    botoes.appendChild(btSalvar); botoes.appendChild(btNao);
    [lblUF, selUF, lblCid, inpCid, lista, linhaCk, botoes, msg].forEach((e) => caixa.appendChild(e));
    alvo.appendChild(caixa);
    const pronto = () => { btSalvar.disabled = !(ck.checked && /^[A-Z]{2}$/.test(selUF.value) && inpCid.value.trim().length > 0); };
    let municipiosDaUF = "";
    const carregarCidades = () => {
      const uf = selUF.value; pronto();
      if (!/^[A-Z]{2}$/.test(uf) || uf === municipiosDaUF) return;
      municipiosDaUF = uf; lista.innerHTML = "";
      Promise.resolve().then(() => consultas.ibge.municipios(uf)).then((m) => {
        if (!m || selUF.value !== uf) return;
        m.forEach((c) => lista.appendChild(mk("option", "", { value: c.nome })));
      }).catch(() => { /* offline: digitação livre */ });
    };
    if (o.valor && /^[A-Z]{2}$/.test(String(o.valor.uf || "").toUpperCase())) { selUF.value = String(o.valor.uf).toUpperCase(); inpCid.value = String(o.valor.cidade || ""); carregarCidades(); }
    selUF.addEventListener("change", carregarCidades);
    inpCid.addEventListener("input", pronto); ck.addEventListener("change", pronto);
    btSalvar.addEventListener("click", () => {
      try {
        const v = audiencia.salvarLocal(o.app, { uf: selUF.value, cidade: inpCid.value });
        msg.textContent = "Região salva.";
        if (typeof o.aoSalvar === "function") o.aoSalvar({ uf: v.uf, cidade: v.cidade });
      } catch (e) { msg.textContent = e && e.message ? e.message : "Não foi possível salvar."; }
    });
    btNao.addEventListener("click", () => { audiencia.recusar(o.app); if (typeof o.aoRecusar === "function") o.aoRecusar(); });
    pronto();
    return { destruir() { caixa.remove(); } };
  }
};

const _comKey = (modo, app) => "fenix_comercial_" + modo + "_" + String(app || "app");
const comerciais = {
  /**
   * Escolhe o comercial: patrocinador da cidade, depois da UF, depois nacional (sem ufs e sem cidades), depois o comercial da Fênix.
   * Entre vários do mesmo nível, alterna por dia. Devolve { origem: "cidade"|"uf"|"nacional"|"fenix", item } ou null.
   */
  escolherPatrocinador(config, regiao) {
    const cfg = config && typeof config === "object" ? config : {};
    const pats = (Array.isArray(cfg.patrocinios) ? cfg.patrocinios : []).filter((p) => p && p.ativo === true);
    const uf = String((regiao && regiao.uf) || "").toUpperCase(), cid = _cfgSlug((regiao && regiao.cidade) || "");
    const nenhum = (a) => !(Array.isArray(a) && a.length);
    const dia = _diaBR(new Date());
    const um = (lista, origem) => (lista.length ? { origem, item: lista[dia % lista.length] } : null);
    const dentro = (a, v) => Array.isArray(a) && a.indexOf(v) >= 0;
    if (cid) {
      const r = um(pats.filter((p) => dentro(p.cidades, cid) && (nenhum(p.ufs) || !uf || dentro(p.ufs, uf))), "cidade");
      if (r) return r;
    }
    if (uf) { const r = um(pats.filter((p) => nenhum(p.cidades) && dentro(p.ufs, uf)), "uf"); if (r) return r; }
    { const r = um(pats.filter((p) => nenhum(p.cidades) && nenhum(p.ufs)), "nacional"); if (r) return r; }
    if (cfg.comercialFenix && cfg.comercialFenix.ativo === true) return { origem: "fenix", item: cfg.comercialFenix };
    return null;
  },
  /** O comercial deste modo ("teste" ou "portao") já foi mostrado hoje (horário de Brasília)? */
  jaMostradoHoje(app, modo) { try { return localStorage.getItem(_comKey(modo, app)) === String(_diaBR(new Date())); } catch (e) { return false; } },
  marcarMostrado(app, modo) { try { localStorage.setItem(_comKey(modo, app), String(_diaBR(new Date()))); } catch (e) { /* ok */ } },
  /** O portão diário já foi liberado hoje? (vale até o fim do dia, horário de Brasília) */
  liberadoHoje(app) { return comerciais.jaMostradoHoje(app, "portao"); },
  /**
   * Mostra o comercial. opcoes: { app, config, regiao, modo: "teste"|"portao", container?, aoLiberar(), aoFechar() }.
   *  - modo "teste": comercial curto da Fênix (config.comercialFenix) durante o teste, UMA vez por dia; o ✕ fecha na hora.
   *  - modo "portao": depois do teste, só se config.portao.ativo; escolhe o patrocinador (cidade, UF, nacional, Fênix);
   *    o cronômetro (config.portao.segundos, 5 a 120; padrão 30) só conta com a página visível; ao terminar,
   *    libera o uso até o fim do dia (aoLiberar). Fechar no ✕ antes do fim NÃO libera (aoFechar).
   * Vídeo só por YouTube (youtube-nocookie). A janela não fecha ao tocar fora. O app nunca promete conferir
   * se a pessoa assistiu fora do app. Devolve { mostrado, motivo, origem?, fechar() }; motivo quando não mostra:
   * "inativo" | "ja-mostrado" | "liberado-hoje" | "sem-comercial" (o app decide se bloqueia ou não nesse caso).
   */
  montarComercial(o) {
    o = o || {};
    const app = o.app || _nomeAppChamador || "app";
    const cfg = o.config && typeof o.config === "object" ? o.config : {};
    const modo = o.modo === "portao" ? "portao" : "teste";
    const nao = (motivo) => ({ mostrado: false, motivo, fechar() { /* nada aberto */ } });
    if (typeof document === "undefined") return nao("sem-tela");
    let escolha, segundos = 0;
    if (modo === "teste") {
      if (!(cfg.comercialFenix && cfg.comercialFenix.ativo === true)) return nao("inativo");
      if (comerciais.jaMostradoHoje(app, "teste")) return nao("ja-mostrado");
      escolha = { origem: "fenix", item: cfg.comercialFenix };
    } else {
      if (!(cfg.portao && cfg.portao.ativo === true)) return nao("inativo");
      if (comerciais.liberadoHoje(app)) return nao("liberado-hoje");
      escolha = comerciais.escolherPatrocinador(cfg, o.regiao);
      if (!escolha) return nao("sem-comercial");
      segundos = Math.min(120, Math.max(5, Number.isInteger(cfg.portao.segundos) ? cfg.portao.segundos : 30));
    }
    const item = escolha.item;
    let janela = null, relogio = null, fim = false;
    const parar = () => { if (relogio) { clearInterval(relogio); relogio = null; } document.removeEventListener("visibilitychange", aoVisibilidade); };
    let ultimo = Date.now(), acumulado = 0;
    const aoVisibilidade = () => { ultimo = Date.now(); };
    const controle = { mostrado: true, motivo: "", origem: escolha.origem, modo, fechar() { if (janela) { const j = janela; janela = null; parar(); j.fechar(); } } };
    janela = _fxCompJanela((caixa, fechar) => {
      const mk = (tag, txt, attrs) => { const e = document.createElement(tag); if (txt) e.textContent = txt; if (attrs) Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k])); return e; };
      const topo = mk("div"); topo.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px";
      topo.appendChild(mk("small", escolha.origem === "fenix" ? "Comercial da Fênix" : "Publicidade", { class: "fx-comp-peq" }));
      const x = mk("button", "✕", { type: "button", "aria-label": "Fechar", "data-fx-com-fechar": "1" });
      x.style.cssText = "min-width:44px;min-height:44px;border-radius:10px;border:2px solid #0076CE;background:#fff;color:#0076CE;font:600 18px/1 system-ui,sans-serif;cursor:pointer";
      topo.appendChild(x); caixa.appendChild(topo);
      if (item.titulo) caixa.appendChild(mk("h2", item.titulo));
      if (item.texto) caixa.appendChild(mk("p", item.texto));
      if (item.youtube && _reYoutube.test(item.youtube)) {
        const f = mk("iframe", "", { src: "https://www.youtube-nocookie.com/embed/" + item.youtube + "?rel=0", title: "Vídeo", loading: "lazy", allowfullscreen: "", referrerpolicy: "strict-origin-when-cross-origin", allow: "accelerometer; encrypted-media; gyroscope; picture-in-picture" });
        f.style.cssText = "width:100%;aspect-ratio:16/9;border:0;border-radius:10px;margin:0 0 10px"; caixa.appendChild(f);
      }
      const lista = mk("div", "", { class: "fx-comp-lista" });
      if (item.link && _cfgHttps(item.link)) lista.appendChild(mk("a", item.rotuloLink || "Saiba mais", { href: item.link, target: "_blank", rel: "noopener noreferrer", "data-fx-com-link": "1" }));
      const cont = mk("button", modo === "portao" ? "Aguarde " + segundos + " s" : "Continuar", { type: "button", class: "fx-comp-zap", "data-fx-com-continuar": "1" });
      if (modo === "portao") cont.disabled = true;
      lista.appendChild(cont); caixa.appendChild(lista);
      const aviso = mk("p", modo === "portao" ? "O tempo só conta com esta janela aberta e visível. Ao terminar, o uso fica liberado até o fim do dia." : "", { class: "fx-comp-peq", role: "status", "aria-live": "polite" });
      if (modo === "portao") caixa.appendChild(aviso);
      const concluir = () => {
        parar(); fechar(); janela = null;
        if (modo === "teste") { comerciais.marcarMostrado(app, "teste"); if (typeof o.aoLiberar === "function") o.aoLiberar(); }
        else if (fim) { comerciais.marcarMostrado(app, "portao"); if (typeof o.aoLiberar === "function") o.aoLiberar(); }
        else if (typeof o.aoFechar === "function") o.aoFechar();
      };
      x.addEventListener("click", concluir); cont.addEventListener("click", concluir);
      if (modo === "portao") {
        document.addEventListener("visibilitychange", aoVisibilidade);
        relogio = setInterval(() => {
          const agora = Date.now(), delta = agora - ultimo; ultimo = agora;
          if (document.visibilityState !== "visible") return;
          acumulado += Math.min(Math.max(delta, 0), 2000);
          const falta = Math.max(0, Math.ceil(segundos - acumulado / 1000));
          if (falta > 0) cont.textContent = "Aguarde " + falta + " s";
          else { fim = true; parar(); cont.disabled = false; cont.textContent = "Continuar"; aviso.textContent = "Pronto. Toque em Continuar."; comerciais.marcarMostrado(app, "portao"); }
        }, 250);
      }
      x.focus();
    }, true, null);
    return controle;
  }
};


// v7.0: administração da nuvem exclusiva de assinantes, da configuração remota e da audiência (usada por fenix-admin.html)
Object.assign(admin, {
  assinantes: {
    /** Todos os documentos de assinantes_nuvem: [{ email, ativo, apps, ate, nome, ... }]. */
    async listar(db) {
      const snaps = await getDocs(collection(db, "assinantes_nuvem"));
      return snaps.docs.map((d) => ({ email: d.id, ...d.data() })).sort((a, b) => String(a.email).localeCompare(String(b.email)));
    },
    /** Concede a nuvem: assinantes_nuvem/{e-mail minúsculo} = { ativo:true, apps:["*"] ou lista, nome, concedidoEm, concedidoPor, ate? }. */
    async conceder(db, email, { apps, ate, nome, por } = {}) {
      const e = _emailMin(email);
      if (!e || e.indexOf("@") < 1) throw new Error("E-mail do assinante inválido.");
      const dados = { ativo: true, apps: Array.isArray(apps) && apps.length ? apps.map(String) : ["*"], nome: String(nome || ""), concedidoEm: serverTimestamp(), concedidoPor: _emailMin(por) };
      if (ate instanceof Date && !isNaN(ate.getTime())) dados.ate = ate;
      await setDoc(doc(db, "assinantes_nuvem", e), dados);
      return true;
    },
    /** Revoga: ativo:false (mantém o documento). Se o assinante não existe, não faz nada. */
    async revogar(db, email) {
      const e = _emailMin(email);
      if (!e) return false;
      const ref = doc(db, "assinantes_nuvem", e);
      const snap = await getDoc(ref);
      if (!snap.exists()) return false;
      await updateDoc(ref, { ativo: false, revogadoEm: serverTimestamp() });
      return true;
    }
  },
  configApps: {
    /** Lê config_apps/{app} (ou "_todos") já validado. */
    async ler(db, app) {
      const snap = await getDoc(doc(db, "config_apps", String(app)));
      return snap.exists() ? configRemota.validar(snap.data()) : {};
    },
    /** Grava config_apps/{app} (ou "_todos"): o que não passa na validação é descartado. */
    async salvar(db, app, config) {
      const nome = String(app || "").trim();
      if (!nome) throw new Error("Informe o app (ou _todos).");
      const v = configRemota.validar(config);
      await setDoc(doc(db, "config_apps", nome), v);
      return v;
    }
  },
  audiencia: {
    /** Totais por cidade, UF e Brasil (só administrador lê). */
    contar(db, app) { return audiencia.contar(db, app); }
  }
});

export const FenixCore = {
  salas,
  reservas,
  init,
  initFirebase,
  initFirebaseComCache,
  criarModuloAuth,
  criarModuloEmpresas,
  criarModuloConvites,
  criarModuloEquipe,
  criarModuloAppData,
  criarModuloMateriais,
  criarModuloProdutosServicos,
  criarModuloFamiliasMateriais,
  criarModuloCatalogoEmpresa,
  criarModuloPessoas,
  criarModuloDadosPessoais,
  criarSincronia,
  criarModuloSincronia,
  criarModuloAcesso,
  licenca,
  admin,
  seguranca,
  esquema,
  saida,
  compartilhar,
  indicacoes,
  armazenamento,
  som,
  preferencias,
  versoes,
  pessoas,
  produtos,
  localidades,
  backup,
  sobre,
  manual,
  dashboard,
  mascaras,
  funcoes,
  endereco,
  consultas,
  acordeao,
  configRemota,
  audiencia,
  comerciais,
  validarCPF,
  validarCNPJ,
  formatarCPF,
  formatarCNPJ,
  formatarDocumento,
  limparDocumento,
  normalizarBusca,
  formatarTitulo,
  formatarNomeMaiusculo,
  tipoDocumento,
  CPF_CNPJ_DISCLOSURE,
  EMPRESA
};

/**
 * ============================================================================
 * EXEMPLO DE USO EM UM APP (ex: Fênix Financiamentos)
 * ============================================================================
 *
 * <script type="module">
 *   import { FenixCore } from "https://fenicris-dev.github.io/Fenix-Core/fenix-core.js";
 *
 *   FenixCore.init("fenix-financiamentos");
 *
 *   // Tela "Sobre": conta o acesso e devolve os textos prontos
 *   const info = FenixCore.sobre.registrarAcesso("fenix-financiamentos", "v1.0");
 *   // info.acessos | info.primeiroAcessoTexto | info.ultimaAtualizacaoTexto
 *
 *   // Alerta de backup (mais de 7 dias sem cópia de segurança):
 *   FenixCore.backup.verificarLembrete("fenix-financiamentos", {
 *     aoFazerBackup: () => FenixCore.backup.baixarJSON("fenix-financiamentos", meusDados)
 *   });
 *
 *   // Dados da Fênix (rodapé, documentos): FenixCore.EMPRESA.razaoSocial, FenixCore.EMPRESA.cnpjFormatado, FenixCore.EMPRESA.email
 *
 *   // Ao digitar o CPF do cliente no formulário:
 *   const cpfDigitado = "12345678900";
 *   const pessoa = await FenixCore.pessoas.buscar(cpfDigitado);
 *
 *   if (pessoa) {
 *     // preenche o formulário automaticamente
 *     document.getElementById("nome").value = pessoa.nome;
 *     document.getElementById("endereco").value = pessoa.endereco?.logradouro || "";
 *   } else {
 *     // mostra formulário de cadastro novo
 *
 *     // 1) Ao digitar o CEP, busca endereço oficial (Correios via ViaCEP):
 *     const endereco = await FenixCore.localidades.buscarPorCEP("49000-000");
 *     if (endereco) {
 *       document.getElementById("logradouro").value = endereco.logradouro;
 *       document.getElementById("cidade").value = endereco.cidade;
 *       document.getElementById("uf").value = endereco.uf;
 *       if (endereco.bairro) {
 *         // CEP trouxe o bairro (caso comum) — já preenche e já está registrado
 *         document.getElementById("bairro").value = endereco.bairro;
 *       } else {
 *         // CEP genérico de cidade pequena, sem bairro — libera campo manual
 *         document.getElementById("bairro").disabled = false;
 *         // ao usuário digitar e sair do campo:
 *         // await FenixCore.localidades.registrarBairro(endereco.codigoIBGE, valorDigitado, "manual");
 *       }
 *     }
 *
 *     // 2) Ao salvar o cadastro:
 *     await FenixCore.pessoas.salvarFisica({
 *       cpf: cpfDigitado,
 *       nome: "João da Silva",
 *       telefone: "(79) 99999-0000",
 *       email: "joao@email.com",
 *       endereco: {
 *         cep: "49000-000", logradouro: "Rua Y", numero: "123",
 *         bairro: "Centro", cidade: "Aracaju", uf: "SE"
 *       }
 *     });
 *   }
 *
 *   // Autocomplete por nome (prefixo, sem diferenciar maiúsculas/acentos):
 *   // const achados = await FenixCore.pessoas.buscarPorNome("joao", "fisica");
 *
 *   // Mesma lógica serve para CNPJ, buscando na Receita Federal:
 *   const dadosReceita = await FenixCore.pessoas.buscarNaReceita("12345678000199");
 *   if (dadosReceita) {
 *     document.getElementById("razaoSocial").value = dadosReceita.razaoSocial;
 *     document.getElementById("cidade").value = dadosReceita.endereco.cidade;
 *     // etc. — depois, ao salvar, chama FenixCore.pessoas.salvarJuridica(dadosReceita)
 *   }
 * </script>
 *
 * // No app operacional (banco próprio do Financiamentos), grava só a referência:
 * // { cpfCliente: "12345678900", valorFinanciado: 15000, ... }
 * // Nunca duplica nome/endereço lá — sempre busca no FenixCore quando precisar exibir.
 * ============================================================================
 */
