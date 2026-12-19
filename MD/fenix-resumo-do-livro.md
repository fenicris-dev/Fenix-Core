# RESUMO DO LIVRO DAS REGRAS FÊNIX (v7.0)

Uma folha para começar. Ela diz **quais regras valem em cada tipo de trabalho**. Os detalhes de cada regra estão no Livro das Regras; o que cada função do core faz está no Guia da biblioteca. Se o resumo e o livro divergirem, vale o livro.

Endereço base: https://fenicris-dev.github.io/Fenix-Core/

## 1. Vale sempre, em qualquer entrega

- **Versão:** sobe a cada alteração, sem pular número, com uma casa decimal; declare a versão no texto da entrega e, em PWA, no nome do cache do service worker (regras 7 a 9).
- **Nome e cópias:** `fenix-nome-do-app-vX.X.html`, sempre em minúsculas e sem acentos, mais a cópia neutra sem versão; tudo que tem versão sai em duas cópias; mais de um arquivo leva também um `.zip` com `LEIAME.txt` (regras 10 e 11).
- **Core:** o app carrega o `fenix-core.js` oficial, com o banco desligado até eu dar o sinal (regras 1 e 2). Nada de cópia do core dentro do app.
- **Selo:** `fenix-livro` e `fenix-ficha` no `<head>` (regra 53) e o selo de versões `v3.2 | c 7.0` (regra 61).
- **Visual:** paleta, degradê, fundo, rodapé, águia e toque de 44 px (regras 14 a 22). **Acordeão exclusivo (regra 18, v6.9):** com mais de um acordeão no mesmo grupo, abrir um fecha o outro; chame `FenixCore.acordeao.iniciar()` uma vez depois do `init`; `data-acordeao-livre` só quando o uso exigir vários abertos.
- **Splash, animações e preferências:** regras 32, 59 e 60.
- **Texto e formato:** mensagens em português claro, moeda `R$ 0.000,00`, datas `dd/mm/aaaa` (regras 21, 39 e 40).
- **Ajuda:** Changelog, Manual e tela Sobre dentro do app (regras 12 e 13).
- **Qualidade:** excluir um item pede "Tem certeza que quer excluir X?" e as ações em massa exigem digitar APAGAR (regra 47); `node --check` igual a 0; teste em 360 px e sem internet (regras 47 a 51).
- **Teste de 15 dias de uso:** o cliente usa tudo por 15 dias de uso (só contam os dias em que abre o app, pelo horário de Brasília; teto de 45 dias corridos desde o primeiro acesso); depois, sem licença por tempo ou definitiva, só lê e exporta o backup. App só no aparelho: o backup leva a marca do teste e a importação chama `FenixCore.backup.aplicarTeste` (regras 44 e 62). Chame `licenca.carregar`, mostre `montarAviso` e trate `FENIX_SOMENTE_LEITURA` (regra 62). Desde a v5.6 o core mostra a faixa de aviso sozinho nos apps com login, até nos antigos.
- **Texto seguro:** texto de usuário na tela com `textContent` ou `FenixCore.seguranca`, nunca cru em `innerHTML` (regra 64).
- **Dados:** versão do esquema e migração com backup (regra 65, `FenixCore.esquema`).
- **Testes e transparência (regra 86, v6.9):** a cada alteração, regressão completa (os testes das versões anteriores) e teste de lógica quando o app calcula; entrega com teste falhando não sai; toda entrega diz o que NÃO foi testado e lista as pendências.
- **Entrega por destino (regra 91, v7.0):** mudança fora do app (Core, Livro, Firebase e regras, Termos e Política, outro repositório) vai em arquivo separado, `Core-para-<App>-vX.X.md`, `Livro-para-<App>-vX.X.md`, `Firebase-para-<App>-vX.X.md`, ao lado do app e do zip.
- **Qualidade extra:** teste de fumaça `testes/app/fumaca-modelo.mjs` (regra 68), acessibilidade básica (regra 69) e a versão de volta informada na entrega (regra 70).
- **Saída protegida:** nenhuma tela com edição em andamento fecha sem perguntar Continuar editando ou Sair sem salvar; use `FenixCore.saida` (regra 71).
- **Entrega de app (regra 72):** termina com a linha "Conferência de entrega": versão no nome, cópia `index.html`, zip com `LEIAME.txt`, selo, Changelog e Manual, teste de fumaça, versão de volta, botão Compartilhar, escolha de onde guardar os dados, estrutura de pastas, acordeões exclusivos, o que não foi testado e as pendências declarados, Termos e Política conforme o perfil do app, arquivos por destino.
- **Onde guardar os dados (regra 77):** no primeiro acesso o app pergunta: só neste aparelho (padrão, com o aviso de que formatar ou limpar o histórico apaga tudo) ou na nuvem; dá para mudar em Ajuda ou Configurações. `FenixCore.armazenamento.iniciar(...)`.
- **Estrutura de pastas (regra 78):** na raiz só o que precisa estar lá. App: `index.html`, `LEIAME.txt` e, se PWA, `manifest.json` e service worker; pastas `MD/` (manual), `DOC/` (manual em PDF), `Icon/` e `versoes/`. Biblioteca: `admin/`, `templates/`, `testes/`, `MD/`, `DOC/`, `Termos/`, `Icon/`, `Logo/`, `versoes/`. O zip já vem assim.
- **Compartilhar (regra 74):** todo app tem o botão Compartilhar (WhatsApp, e-mail, copiar link), pelo core: `FenixCore.compartilhar.iniciar(...)`.
- **Compartilhe e ganhe (regras 75 e 76):** campanha que o Cristiano liga e desliga na página administrativa; o aviso na abertura é do core. Prêmio: 1 ano de acesso a um app da lista, só depois que o indicado contratar a licença, liberado à mão; nunca em dinheiro.
- **Links que não abrem (regra 73):** diga que não abriu, peça os arquivos anexados e use só o que foi anexado.
- **Guia atualizado** em todo pacote da biblioteca, em `.md` e `.docx`.

## 2. App novo

1. Preencha a Ficha comigo (regra 52) e pergunte sempre os grupos H (Google), I (tempo real) e J (tema escuro).
2. Use os templates oficiais de login, onboarding e splash (regras 23 a 32; o splash, regra 32, vale em todo app, até sem login).
3. Cadastros de pessoas e CNPJ pelas funções do core, com máscaras (regras 33 a 43).
4. Backup, PDF padrão e dashboard clicável, conforme a Ficha (regras 44, 45 e 54).
5. Entregue conforme "Como entregar" e registre a Ficha no primeiro item do Changelog.

## 3. App antigo que eu trouxer (regra 55)

1. Leia o selo (regra 53) e preencha a Ficha comigo.
2. Faça o inventário (o que já cumpre e o que falta) e me mostre antes de mexer.
3. Proteja os dados: não mude nomes nem formato de chaves e coleções; se precisar, migração e backup antes.
4. Entregue em etapas testadas: core e selo; identidade; acesso; cadastros e máscaras; qualidade.
5. Cópia do core ou módulo embutido sai do app e entra a função do core. Depois, acrescente o app em "Apps já no padrão".

## 4. Só uma alteração pequena em app que já está no padrão

- Suba a versão, atualize o Changelog e o Manual se a tela mudou, mantenha o selo (o selo do livro só muda quando o livro for aplicado) e entregue com as duas cópias.
- Não mude visual nem comportamento que eu não pedi (regra 55f).

## 5. Quando o app tiver...

| Se o app tiver | Regras |
|---|---|
| Login | 23 a 31, 56 e 67 (excluir conta e dados); a 32 (splash) vale sempre |
| Google (só licença definitiva) | 56 e 58 |
| Licença por tempo ou definitiva, teste e somente leitura | 58 e 62 |
| Sincronização entre aparelhos | 57 (teste com dois aparelhos) |
| Dados no aparelho | 44 (backup, com a marca do teste) e 62 |
| Imposto, alíquota, taxa, limite ou API de terceiros | 87 (tabela configurável, data, fonte e aviso de conferir) |
| Nuvem só para assinantes | 88 (`appSoAssinante`, `assinantes_nuvem`, e-mail verificado; nuvem desativada com o motivo, regra 77) |
| Região (UF e cidade) para audiência | 89 (`FenixCore.audiencia`, consentimento, apagável, só a administração lê) |
| Comercial, patrocínio ou portão diário | 90 (`FenixCore.comerciais`, `config_apps`, YouTube incorporado, ✕ que não fecha ao tocar fora) |
| Prazo do teste configurável (app sem empresa) | 62 (`FenixCore.configRemota`, `trialDias`) |
| Dados compartilhados (Firestore, sincronia) | 65 (versão do esquema; aparelho desatualizado só lê e mostra "Atualize o app") |
| Banco ativo (Firestore) | 3, 4, 46 e 66 (regras de segurança e cota) |
| CPF, CNPJ, CEP ou telefone | 35, 37 e 38 (máscaras e consulta do CNPJ) |
| Pessoas cadastradas | 33, 34, 36, 41 e 42 |
| Produto ou equipamento | 43 |
| PDF | 45 |
| Dashboard | 54 |
| Tema escuro | 60 (grupo J) |
| Ficha de funções e marcador no `<head>` | 83 (letras A a S; `fenix-ficha` e `fenix-ficha-off`) |
| Consulta automática por API (CNPJ, ISBN, código de barras, veículos, CEP...) | 84 (`FenixCore.consultas`; CPF só valida) |
| Endereço | 85 (campos padrão, CEP como base, tipo abreviado + nome da via) |
| Estudo, treino ou preparação para provas | 79 (aviso de apoio a cada 7 dias, verde e vermelho só no retorno da resposta, anexo nos Termos e na Política, menores só com autorização do responsável, explicação da resposta, IA conferida) |
| Salas online (jogo, estudo em grupo, simulado) | 80 (`FenixCore.salas`, login anônimo e apelido, gabarito separado, prazo da sala, máximo de 50 perguntas, "Anônimo" ligado e regras das salas publicadas) |
| Agenda de profissional com página pública e cliente final (Fênix Go) | 81 (`FenixCore.reservas`, reserva atômica em blocos de 15 min, contrato sem CPF, Google do passageiro sem licença definitiva, anexo nos Termos e na Política) |
| Dados dos clientes pelos meios do cliente (Fênix Cofre Digital) | 82 (pergunte antes: core da Fênix ou meios do cliente; dados cifrados no aparelho, a Fênix não lê; exceção à regra 77) |

## 6. Biblioteca (core, templates, regras do Firestore)

- Livro, guia, resumo, core, `versao.json`, regras do Firestore, Painel, página administrativa, templates e documentos legais sobem juntos para o mesmo número (regra 7).
- O core só recebe acréscimos; nenhuma função é removida (regra 11).
- Antes de entregar: varredura de versões antigas em todos os arquivos, validação do JS e Painel em "Testar tudo".
- Regras do Firestore: rode os testes de `testes/regras/` no seu computador, copie as regras atuais para um backup, teste no Playground e só então publique (regra 46).
- Administração (regra 63): `admin/fenix-admin.html` gere clientes, licenças e equipe; depois de publicar as regras v4.9, use Carimbar início do teste uma vez.
- Se o assistente não abrir o GitHub Pages: endereço alternativo para ler, `https://raw.githubusercontent.com/fenicris-dev/Fenix-Core/main/` + caminho (regra 73).
- Depois de publicar: Painel em "Testar tudo" e o "Teste de aparelho" no celular.

## 7. Se algo conflitar

Avise e pergunte antes de executar (último item de "Como entregar").
