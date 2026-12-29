# Pendências da v7.0 (leia antes de publicar)

## 1. O que veio neste pacote

`fenix-core.js` (v7.0), `firestore.rules` (v7.0, regras da v6.9 mais as permissões da administração), `index.html` (Painel da biblioteca, v7.0) e `admin/fenix-admin.html` (Painel administrativo, v7.0), Livro, Guia, Bloco de entrega, Resumo do livro, os três templates, Termos de Uso, Política de Privacidade, `versao.json` e os testes que mudaram (`testes/regras/teste-regras.mjs`, `testes/app/teste-consultas.mjs` e os dois `LEIAME.txt` de `testes/`), todos na 7.0.

## 2. Resposta aos arquivos `-para-Autonomo-v1.8`

**Core-para-Autonomo (pedidos 1 a 9):**

1. `armazenamento` com `motivoSemNuvem: "assinantes"`: feito (também em `iniciar` e `montarConfig`).
2. `FenixCore.configRemota`: feito (`carregar`, `validar`, `mesclar`, `lerCache`, `opcoesTeste`). Validação: `trialDias` de 1 a 365, `portao.segundos` de 5 a 120, `youtube` com 11 caracteres, links só `https`; cache no aparelho e uso offline.
3. `licenca.acessoLocal(nomeApp, agora, { diasTeste, diasTeto })`: feito, e também em `licenca.acesso(dados, agora, app, opcoes)`. Teto padrão: o maior entre 45 e 3 vezes o prazo. O app pode parar de usar `licenca._usoLocal`.
4. `FenixCore.audiencia`: feito (`registrar`, `revogar`, `contar`, seletor de UF e cidade com consentimento, e funções do aparelho).
5. `FenixCore.comerciais`: feito (`escolherPatrocinador` e `montarComercial` com os modos "teste" e "portao"). **Escrito só a partir da descrição do pedido**: o bloco de referência do `index.html` do app não foi anexado. Ao migrar o app, compare o comportamento com o bloco original e me diga as diferenças.
6. `fenix-admin.html`: feito. `admin/fenix-admin.html` v7.0 tem as abas Assinantes, Config. dos apps e Audiência; os botões somam dias de uso; cada cliente mostra os dias usados e o prazo máximo. `admin.clientes.listar` junta o contador `empresas_uso` e `definirLicenca` grava `assinantes_nuvem`. Testado em ambiente simulado (6 casos).
7. Publicar o `firestore.rules`: use o deste pacote, não o v14 do pedido. Ele traz tudo o que o v14 tem, mais `empresas_uso` e o teste imposto no servidor (item 4 abaixo).
8. `versao.json` e guia: feitos (Guia, seções 2.32 a 2.35).
9. Documentar "entrega por destino" no Guia e no Bloco: feito (regra 91).

**Livro-para-Autonomo:** regras 88, 89, 90 e 91 novas; ajustes nas regras 46, 58, 62, 72 e 77; Termos e Política com os anexos. Um ponto foi adaptado: o prazo configurável por `config_apps` vale só para app SEM empresa. Em app com empresa, as regras do Firestore fixam 15 dias de uso e 45 corridos; configurar isso no servidor exigiria as regras lerem `config_apps` a cada gravação (leitura a mais, cobrada).

**Firebase-para-Autonomo:** não precisa publicar o arquivo v14. Os documentos `assinantes_nuvem` ainda precisam ser criados ANTES de publicar as regras (se publicar antes, os assinantes param de gravar na nuvem; a leitura continua). O roteiro de 11 casos no Playground continua válido.

## 3. O que ainda falta e o que merece decisão

- **O painel administrativo e as regras do console usam modelos de administração diferentes.** O painel (e o core) usam a coleção `equipe_fenix` com níveis (administrador, comercial, suporte) e 4 e-mails raiz, incluindo `baudofenix@gmail.com`. As regras do console usam `fxAdmin` (só 3 e-mails raiz, mais os administradores guardados em `dados_pessoais/_fenix_equipe/admins/{e-mail}`) e não têm `equipe_fenix`. Na prática, com as regras deste pacote: funcionam para os 3 e-mails raiz e para os administradores do arquivo, na aba Clientes (listar, somar dias de uso, reiniciar teste, carimbar, conceder e revogar licença) e nas abas Assinantes, Config. dos apps e Audiência. **Não funcionam:** a aba Equipe (grava em `equipe_fenix`, negado pela regra final) e a aba Indicações (coleções de indicação que o arquivo do console não tem); `baudofenix@gmail.com` não é administrador nas regras. Para resolver, escolha: (a) acrescentar `equipe_fenix` e as coleções de indicação às regras, o que exige o `firestore.rules` do repositório da biblioteca (linhagem v6.5/6.6), ou (b) fazer o core reconhecer `fxAdmin` como nível e esconder as abas Equipe e Indicações. Não decidi sozinho porque muda quem manda.
- `fenix-admin.html` da raiz (redirecionamento): não tem versão; não muda.
- `LEIAME.txt` da raiz do repositório da biblioteca (o do pacote é só um guia).
- Os blocos `config_apps`, `audiencia_acessos` e `assinantes_nuvem` do `firestore.rules` não têm casos em `teste-regras.mjs`; o roteiro do Playground (11 casos, `Firebase-para-Autonomo-v1.8.md`) cobre o app Autônomo x CLT.
- Termos e Política: o anexo P.2 já prevê que a Fênix pode definir outro prazo de teste; o texto continua sem revisão de advogado.

## 4. firestore.rules (v6.9, mantido na v7.0): o que mudou em relação ao arquivo do console

Base: o arquivo que você mandou (publicado no console, v6.8 com o bloco do Autônomo x CLT). Tudo que existia foi mantido; o que entrou está marcado `[v6.9]` (12 marcas).

**Atenção: antes da v6.9 este arquivo NÃO impunha o teste de 15 dias no servidor.** Só o core travava a gravação no aparelho. Agora o servidor impõe. Isso é a mudança de comportamento mais importante desta versão e a que pode fazer um app parar de gravar.

O que passou a valer (itens 1 a 4 na v6.9; item 5 na v7.0):

1. **Contador `empresas_uso/{empresaId}`** = `{ diasUsados, ultimoUso }`. O cliente só cria com os dias corridos já passados desde o `testeInicio` e depois só soma exatamente 1, em dia novo, com a hora do servidor. Zerar ou ajustar: só o administrador (fxAdmin, incluindo os três e-mails raiz).
2. **Funções:** `diaBR`, `dadosEmpresa`, `licencaEmDia`, `caminhoUso`, `diasUsadosHoje`, `testeVigente`, `empresaPodeGravar`, `premioVigente`, `podeGravarPessoal`. Mesma conta do core: 15 dias de uso, teto de 45 dias corridos, dia no horário de Brasília. Sem contador, conta dias corridos (como o core antigo). Empresa antiga sem `testeInicio` continua liberada.
3. **Onde a gravação (criar, alterar e apagar) passou a exigir `empresaPodeGravar`:** `empresas/{id}/{coleção}/{doc}` (exceto `membros` e `cidades`), bairros da empresa, `pessoas_fisicas` e `pessoas_juridicas` (criar e alterar, para quem tem vínculo) e `dados_pessoais` (quem tem vínculo; o documento `relogio` sempre grava; prêmio vigente do app libera aquele app). A leitura nunca é bloqueada.
4. **`empresas`:** criar passa a exigir `testeInicio` = hora do servidor (o core grava assim desde a v4.9). O administrador (fxAdmin) pode alterar SÓ o `testeInicio` (prorrogar e reiniciar). A licença continua só pelo console, como já era.
5. **[v7.0] Administração (fxAdmin):** passa a ler `empresas`, a alterar nas empresas só os campos `testeInicio`, `licenca`, `licencaAte`, `licencaObs`, `licencaPor` e `licencaEm` e a gravar o espelho `licencas/{hash}`, que o Painel administrativo usa para conceder licença; antes só o console fazia isso. Nenhum outro campo (donoUid, nome, premios) nem nenhum app comum.
6. **Não mudaram:** ambientes compartilhados, catálogo de produtos, perfis e admins, `assinantes_nuvem`, `config_apps`, `audiencia_acessos`, `licencas`, convites, vínculo, membros, regra final.

**O que pode quebrar (confira antes de publicar):**

- App que cria empresa por conta própria, sem o `criarEmpresa` do core, e não grava `testeInicio`: a criação passa a ser negada. Se existir, reverta só a linha `[v6.9]` do `allow create` de `empresas`.
- Empresa cujo teste já acabou e que não tem licença (campos `licenca` e `licencaAte` na empresa): passa a ficar em somente leitura **no servidor**. Confira no console quem está nessa situação antes de publicar.
- Cada gravação passa a fazer até 2 leituras a mais nas regras (a empresa e o contador); são cobradas.
- Cliente que usa `dados_pessoais` e também tem vínculo com uma empresa vencida deixa de gravar, salvo prêmio do app.
- `licenca: 'tempo'` sem `licencaAte`, ou `licencaAte` que não seja timestamp, conta como licença vencida.

**Não testado:** as regras não foram executadas em emulador nem no Playground (o ambiente de montagem não baixa o emulador do Firestore). Foram conferidas só a estrutura (chaves, parênteses e funções usadas) e a lógica contra o core. Pontos que o emulador deve confirmar: `math.floor` com divisão de inteiros em `diaBR`, a comparação de número inteiro com decimal em `diasUsados`, e `.get('premios', {})` com mapa vazio.

## 4b. Fênix | Agenda de Viagens: blocos `go_publico` e `go_reservas` (v7.0)

O app de agendamento pediu estes blocos. Conferi contra o core (`FenixCore.reservas` grava exatamente estes campos e caminhos: perfil com `donoUid`, `slug` e `empresaId`; reserva com `tipo`, `slug`, `empresaId`, `passageiroUid`, `valorKm`, `taxaBase`, `bufferMin`, `status`; blocos com `bloco` e `reservaId`; cancelamento com `status`, `canceladoEm`, `canceladoPor` e `motivoCancelamento`) e contra a regra 81. **Encaixa:** usa só `autenticado()` e `pertenceAEmpresa()`, que já temos; os caminhos são raiz novos e não colidem com nenhum bloco; a regra final de negar tudo não atrapalha, porque as permissões se somam.

**Lacunas que eu fechei (marcadas `[v7.0 ajuste]` no arquivo):**

1. O motorista podia gravar o perfil e os bloqueios com o teste esgotado. Agora exige `empresaPodeGravar` (regra 62). O core já barra isso no aparelho (`_barrarGravacao`); agora o servidor também.
2. `autenticado()` aceita login anônimo, o mesmo das salas. Reservar agora exige conta de verdade (regra 81b).
3. Nada impedia o CPF na reserva. Agora a reserva com campo `cpf` é negada (regra 81f).
4. O buffer do motorista não era conferido, embora a regra 81e e o comentário do core digam que é. Agora `bufferMin` tem de ser igual ao do perfil.
5. Qualquer parte da reserva podia apagar um bloco ocupado sem cancelar, liberando o horário e mantendo a reserva confirmada. Agora o bloco só sai junto do cancelamento (`status` vira `cancelado` no mesmo lote, como o core faz).

**Correção rápida do erro "Sem permissão para essa ação. Entre de novo e tente outra vez." no app de agendamento:** o arquivo publicado no console não tem os blocos `go_publico` e `go_reservas`, e a regra final nega tudo; por isso salvar o perfil do motorista falha. O arquivo `firestore-console-mais-go.rules` é o do console (v14) mais só o bloco Go, com os ajustes 2 a 5 (sem o ajuste 1, que depende do `empresaPodeGravar` da v6.9), e não remove nenhuma linha do arquivo atual. Publique-o no lugar do atual para resolver o erro agora, sem trazer para os outros apps o teste imposto no servidor; depois, quando publicar o `firestore.rules` v7.0, ele já traz tudo isso.

**O que não mudei, de propósito:** o passageiro continua podendo reservar com o motorista em somente leitura. Se você quiser que o servidor recuse a reserva quando a empresa do motorista estiver sem teste ou licença, acrescente `&& empresaPodeGravar(perfilGo().empresaId)` na condição do `agendamento`; o passageiro receberá erro de permissão sem mensagem amigável, então o core e a página pública precisariam avisar "agenda indisponível" antes.

**Confira no emulador:** (a) o lote de 400 blocos (`MAX_BLOCOS`) passa pelas regras (o limite de acessos a documentos em lote é 20; as regras leem sempre os mesmos 3 ou 4 documentos); (b) o perfil público (`get: if true`) não pode ter WhatsApp nem e-mail: o core grava o que o app mandar, então confira no app que o perfil só tem dados de agenda e preço; (c) o `blocos` dentro da reserva não é comparado com os documentos `ocupados` (as regras não fazem laço); quem monta o lote é o core, mas um app alterado poderia gravar blocos a menos em `ocupados`.

Testes: 26 casos novos no fim de `teste-regras.mjs` (seção "v7.0 — Fênix | Agenda de Viagens"). Não foram executados.

## 5. Testes das regras

- `teste-regras.mjs` ganhou 69 casos da v6.9 e da v7.0 (43 do teste, da licença e da administração e 26 da Agenda de Viagens) no fim do arquivo (contador, soma diária, administração, 15º e 16º dia de uso, teto de 45 dias, app que não registra o uso, empresa antiga, licenças, pessoas, dados pessoais e bairros). Foram escritos para o arquivo do console (administração por `fxRaiz` e `fxAdmin`).
- **O arquivo de testes é de outra linhagem.** Dos 262 testes (já contando os 69 novos), pelo menos 81 citam `equipe_fenix`, salas, reservas, laudos, níveis comercial e suporte, indicações e catálogo, que o `firestore.rules` do console não tem. Eles vão falhar neste arquivo. Os outros 181 em princípio se aplicam, mas não conferi um a um, então outras diferenças podem aparecer na primeira execução. Decida entre: (a) manter só os testes que cobrem este arquivo (recomendado agora); (b) trazer para as regras os blocos que faltam (equipe Fênix, salas, reservas, laudos), o que é uma versão à parte. Não mexi nos 81.
- Rode: `npm install` (uma vez) e `npm test` em `testes/regras/`. Só publique se os casos da v6.9 passarem.

## 6. Ordem de publicação

1. Conferir no console as empresas com teste vencido e sem licença (item 3).
2. Rodar os testes e o Playground com o `firestore.rules` novo, e publicar.
3. Publicar `fenix-core.js`, `versao.json` e os documentos.
4. Abrir o Painel da biblioteca e tocar em "Testar tudo".
5. Avisar os clientes em teste: nenhum dia já usado é perdido (os dias corridos já passados contam como dias de uso; daí em diante só contam os dias em que abrirem o app).

## 7. O que foi testado

- **Painel administrativo (Node, Firestore simulado e DOM simulado), 6 casos:** lista de clientes com dias usados e prazo máximo, botões "+15 dias de uso", abas novas, conceder e revogar assinantes, formulário de `config_apps` (salvar, validar JSON, carregar, descartar o inválido) e audiência. Painel da biblioteca (`index.html`): só a versão subiu para 7.0 (4 linhas); não abri a página.
- **Core v7.0 (Node, Firestore simulado e DOM simulado), 43 casos:** os 20 da v6.9 mais 23 novos (prazo configurável, `motivoSemNuvem`, `configRemota`, `audiencia`, `comerciais` com o portão, `admin.assinantes`, `configApps` e `definirLicenca`). Dos 20 da v6.9: o exemplo de 01/12 com 04/12 e 05/12 sem acesso terminando em 17/12; o 16º dia de uso encerrando; o teto de 45 dias; empresa antiga sem contador; vários acessos no mesmo dia; contador recusado pelas regras (cai nos dias corridos, sem erro); prorrogar e reiniciar; app sem login com migração da chave antiga; backup apagando os dados e restaurando; acordeão com `<details>`, com cabeçalhos `aria-expanded`, aninhado e com `data-acordeao-livre`.
- **Não testado:** o `firestore.rules`, os 40 casos de `teste-regras.mjs`, o `teste-consultas.mjs` (só trocou o selo esperado para 6.9), os templates, o Resumo, o Painel administrativo, o comportamento em aparelho real e o acordeão nos layouts de cada app. O teste de fumaça de cada app (regra 68) roda na próxima entrega de cada um.
- **Observação do que ficou fora do Livro:** os blocos `[v6.8]` do app Autônomo x CLT (`assinantes_nuvem`, `config_apps`, `audiencia_acessos`, `appSoAssinante`) estão no arquivo do console mas não constam no Livro, no Guia nem nos testes da biblioteca. Foram mantidos como estão.
- **Textos legais:** o trecho novo dos Termos e da Política foi redigido sem revisão de advogado; confirme antes de publicar.
