# Pendências da v7.0 (leia antes de publicar)

## 1. O que veio neste pacote

`fenix-core.js` (v7.0), `firestore.rules` (v7.0, mesmas regras da v6.9), Livro, Guia, Bloco de entrega, Resumo do livro, os três templates, Termos de Uso, Política de Privacidade, `versao.json` e os testes que mudaram (`testes/regras/teste-regras.mjs`, `testes/app/teste-consultas.mjs` e os dois `LEIAME.txt` de `testes/`), todos na 7.0.

## 2. Resposta aos arquivos `-para-Autonomo-v1.8`

**Core-para-Autonomo (pedidos 1 a 9):**

1. `armazenamento` com `motivoSemNuvem: "assinantes"`: feito (também em `iniciar` e `montarConfig`).
2. `FenixCore.configRemota`: feito (`carregar`, `validar`, `mesclar`, `lerCache`, `opcoesTeste`). Validação: `trialDias` de 1 a 365, `portao.segundos` de 5 a 120, `youtube` com 11 caracteres, links só `https`; cache no aparelho e uso offline.
3. `licenca.acessoLocal(nomeApp, agora, { diasTeste, diasTeto })`: feito, e também em `licenca.acesso(dados, agora, app, opcoes)`. Teto padrão: o maior entre 45 e 3 vezes o prazo. O app pode parar de usar `licenca._usoLocal`.
4. `FenixCore.audiencia`: feito (`registrar`, `revogar`, `contar`, seletor de UF e cidade com consentimento, e funções do aparelho).
5. `FenixCore.comerciais`: feito (`escolherPatrocinador` e `montarComercial` com os modos "teste" e "portao"). **Escrito só a partir da descrição do pedido**: o bloco de referência do `index.html` do app não foi anexado. Ao migrar o app, compare o comportamento com o bloco original e me diga as diferenças.
6. `fenix-admin.html`: **pendente** (arquivo não anexado). O Core já tem o que a tela precisa: `admin.assinantes`, `admin.configApps`, `admin.audiencia.contar`, e `admin.clientes.definirLicenca` agora grava `assinantes_nuvem`.
7. Publicar o `firestore.rules`: use o deste pacote, não o v14 do pedido. Ele traz tudo o que o v14 tem, mais `empresas_uso` e o teste imposto no servidor (item 4 abaixo).
8. `versao.json` e guia: feitos (Guia, seções 2.32 a 2.35).
9. Documentar "entrega por destino" no Guia e no Bloco: feito (regra 91).

**Livro-para-Autonomo:** regras 88, 89, 90 e 91 novas; ajustes nas regras 46, 58, 62, 72 e 77; Termos e Política com os anexos. Um ponto foi adaptado: o prazo configurável por `config_apps` vale só para app SEM empresa. Em app com empresa, as regras do Firestore fixam 15 dias de uso e 45 corridos; configurar isso no servidor exigiria as regras lerem `config_apps` a cada gravação (leitura a mais, cobrada).

**Firebase-para-Autonomo:** não precisa publicar o arquivo v14. Os documentos `assinantes_nuvem` ainda precisam ser criados ANTES de publicar as regras (se publicar antes, os assinantes param de gravar na nuvem; a leitura continua). O roteiro de 11 casos no Playground continua válido.

## 3. O que ainda falta

- `admin/fenix-admin.html`: telas de assinantes, `config_apps` e audiência; mostrar os dias usados do teste; trocar os botões "+15 dias" e "+30 dias" para "+15 dias de uso" e "+30 dias de uso".
- `index.html` (Painel) e `fenix-admin.html` (redirecionamento): só sobem a versão para 7.0.
- `LEIAME.txt` da raiz do repositório da biblioteca (o do pacote é só um guia).
- Os blocos `config_apps`, `audiencia_acessos` e `assinantes_nuvem` do `firestore.rules` não têm casos em `teste-regras.mjs`; o roteiro do Playground (11 casos, `Firebase-para-Autonomo-v1.8.md`) cobre o app Autônomo x CLT.
- Termos e Política: o anexo P.2 já prevê que a Fênix pode definir outro prazo de teste; o texto continua sem revisão de advogado.

## 4. firestore.rules (v6.9, mantido na v7.0): o que mudou em relação ao arquivo do console

Base: o arquivo que você mandou (publicado no console, v6.8 com o bloco do Autônomo x CLT). Tudo que existia foi mantido; o que entrou está marcado `[v6.9]` (12 marcas).

**Atenção: antes da v6.9 este arquivo NÃO impunha o teste de 15 dias no servidor.** Só o core travava a gravação no aparelho. Agora o servidor impõe. Isso é a mudança de comportamento mais importante desta versão e a que pode fazer um app parar de gravar.

O que passou a valer:

1. **Contador `empresas_uso/{empresaId}`** = `{ diasUsados, ultimoUso }`. O cliente só cria com os dias corridos já passados desde o `testeInicio` e depois só soma exatamente 1, em dia novo, com a hora do servidor. Zerar ou ajustar: só o administrador (fxAdmin, incluindo os três e-mails raiz).
2. **Funções:** `diaBR`, `dadosEmpresa`, `licencaEmDia`, `caminhoUso`, `diasUsadosHoje`, `testeVigente`, `empresaPodeGravar`, `premioVigente`, `podeGravarPessoal`. Mesma conta do core: 15 dias de uso, teto de 45 dias corridos, dia no horário de Brasília. Sem contador, conta dias corridos (como o core antigo). Empresa antiga sem `testeInicio` continua liberada.
3. **Onde a gravação (criar, alterar e apagar) passou a exigir `empresaPodeGravar`:** `empresas/{id}/{coleção}/{doc}` (exceto `membros` e `cidades`), bairros da empresa, `pessoas_fisicas` e `pessoas_juridicas` (criar e alterar, para quem tem vínculo) e `dados_pessoais` (quem tem vínculo; o documento `relogio` sempre grava; prêmio vigente do app libera aquele app). A leitura nunca é bloqueada.
4. **`empresas`:** criar passa a exigir `testeInicio` = hora do servidor (o core grava assim desde a v4.9). O administrador (fxAdmin) pode alterar SÓ o `testeInicio` (prorrogar e reiniciar). A licença continua só pelo console, como já era.
5. **Não mudaram:** ambientes compartilhados, catálogo de produtos, perfis e admins, `assinantes_nuvem`, `config_apps`, `audiencia_acessos`, `licencas`, convites, vínculo, membros, regra final.

**O que pode quebrar (confira antes de publicar):**

- App que cria empresa por conta própria, sem o `criarEmpresa` do core, e não grava `testeInicio`: a criação passa a ser negada. Se existir, reverta só a linha `[v6.9]` do `allow create` de `empresas`.
- Empresa cujo teste já acabou e que não tem licença (campos `licenca` e `licencaAte` na empresa): passa a ficar em somente leitura **no servidor**. Confira no console quem está nessa situação antes de publicar.
- Cada gravação passa a fazer até 2 leituras a mais nas regras (a empresa e o contador); são cobradas.
- Cliente que usa `dados_pessoais` e também tem vínculo com uma empresa vencida deixa de gravar, salvo prêmio do app.
- `licenca: 'tempo'` sem `licencaAte`, ou `licencaAte` que não seja timestamp, conta como licença vencida.

**Não testado:** as regras não foram executadas em emulador nem no Playground (o ambiente de montagem não baixa o emulador do Firestore). Foram conferidas só a estrutura (chaves, parênteses e funções usadas) e a lógica contra o core. Pontos que o emulador deve confirmar: `math.floor` com divisão de inteiros em `diaBR`, a comparação de número inteiro com decimal em `diasUsados`, e `.get('premios', {})` com mapa vazio.

## 5. Testes das regras

- `teste-regras.mjs` ganhou 40 casos da v6.9 no fim do arquivo (contador, soma diária, administração, 15º e 16º dia de uso, teto de 45 dias, app que não registra o uso, empresa antiga, licenças, pessoas, dados pessoais e bairros). Foram escritos para o arquivo do console (administração por `fxRaiz` e `fxAdmin`).
- **O arquivo de testes é de outra linhagem.** Dos 233 testes (já contando os 40 novos), pelo menos 81 citam `equipe_fenix`, salas, reservas, laudos, níveis comercial e suporte, indicações e catálogo, que o `firestore.rules` do console não tem. Eles vão falhar neste arquivo. Os outros 152 em princípio se aplicam, mas não conferi um a um, então outras diferenças podem aparecer na primeira execução. Decida entre: (a) manter só os testes que cobrem este arquivo (recomendado agora); (b) trazer para as regras os blocos que faltam (equipe Fênix, salas, reservas, laudos), o que é uma versão à parte. Não mexi nos 81.
- Rode: `npm install` (uma vez) e `npm test` em `testes/regras/`. Só publique se os casos da v6.9 passarem.

## 6. Ordem de publicação

1. Conferir no console as empresas com teste vencido e sem licença (item 3).
2. Rodar os testes e o Playground com o `firestore.rules` novo, e publicar.
3. Publicar `fenix-core.js`, `versao.json` e os documentos.
4. Abrir o Painel da biblioteca e tocar em "Testar tudo".
5. Avisar os clientes em teste: nenhum dia já usado é perdido (os dias corridos já passados contam como dias de uso; daí em diante só contam os dias em que abrirem o app).

## 7. O que foi testado

- **Core (Node, Firestore simulado em memória e DOM simulado), 20 casos:** o exemplo de 01/12 com 04/12 e 05/12 sem acesso terminando em 17/12; o 16º dia de uso encerrando; o teto de 45 dias; empresa antiga sem contador; vários acessos no mesmo dia; contador recusado pelas regras (cai nos dias corridos, sem erro); prorrogar e reiniciar; app sem login com migração da chave antiga; backup apagando os dados e restaurando; acordeão com `<details>`, com cabeçalhos `aria-expanded`, aninhado e com `data-acordeao-livre`.
- **Não testado:** o `firestore.rules`, os 40 casos de `teste-regras.mjs`, o `teste-consultas.mjs` (só trocou o selo esperado para 6.9), os templates, o Resumo, o Painel administrativo, o comportamento em aparelho real e o acordeão nos layouts de cada app. O teste de fumaça de cada app (regra 68) roda na próxima entrega de cada um.
- **Observação do que ficou fora do Livro:** os blocos `[v6.8]` do app Autônomo x CLT (`assinantes_nuvem`, `config_apps`, `audiencia_acessos`, `appSoAssinante`) estão no arquivo do console mas não constam no Livro, no Guia nem nos testes da biblioteca. Foram mantidos como estão.
- **Textos legais:** o trecho novo dos Termos e da Política foi redigido sem revisão de advogado; confirme antes de publicar.
