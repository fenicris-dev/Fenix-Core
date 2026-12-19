# Bloco de entrega de apps Fênix (v7.0)

Cole este bloco no começo do chat de cada app, junto com o pacote da biblioteca (.zip) anexado.

## Antes de começar
1. Use o Livro das Regras e o Guia da biblioteca ANEXADOS (a versão do pacote). Se não conseguir abrir os endereços do GitHub Pages, tente o endereço alternativo de leitura `https://raw.githubusercontent.com/fenicris-dev/Fenix-Core/main/` + caminho (ex.: `MD/fenix-livro-das-regras.md`); se nem ele abrir, diga isso e peça os arquivos; nunca trabalhe de memória (regra 73).
2. Confirme comigo a Ficha de aplicação (grupos A a J) antes de construir.

## Toda entrega de app (novo, alterado ou trazido ao padrão)
- Arquivo com a versão no nome: `fenix-nome-do-app-vX.X.html`, sempre em letras minúsculas e sem acentos (sequência 1.0, 1.1 ... 1.9, 2.0; nunca pule versão). Diga no texto da entrega qual versão está sendo entregue; em app PWA, a versão também vai no nome do cache do service worker (`sw.js`).
- Cópia IDÊNTICA sem versão no nome: `index.html` (é a que vai para o GitHub Pages).
- Quando houver mais de um arquivo (app e cópias, manual MD e PDF, service worker, ícones, pastas): também um `.zip` com tudo e um `LEIAME.txt` dizendo o que vai em cada pasta, além dos arquivos soltos.
- Versão visível no rodapé e selo `v | c` (versão do app e do core).
- Changelog e Manual (MD e PDF) atualizados.
- Botão Compartilhar (regra 74): `FenixCore.compartilhar.iniciar({ nomeApp, url, email, container })` uma vez, depois do `init`. O aviso "Compartilhe e ganhe" (regra 75) vem do core, quando o Cristiano liga a campanha; o app não escreve nada dele.
- Onde guardar os dados (regra 77): `FenixCore.armazenamento.iniciar({ app, nomeApp, temNuvem, modoAtual, container, aoMudar })` uma vez, depois do `init`: pergunta no primeiro acesso (padrão: só neste aparelho, com o aviso de perda de dados) e deixa mudar em Ajuda ou Configurações; o app só sincroniza se `armazenamento.nuvem(app)` for verdadeiro.
- Acordeões (regra 18): se o app tiver mais de um acordeão na mesma tela, `FenixCore.acordeao.iniciar()` uma vez, depois do `init` (abrir um fecha o outro; `data-acordeao-livre` só quando o uso exigir vários abertos).
- Teste no aparelho (regras 44 e 62): app sem login que guarda dados no aparelho importa o backup com `FenixCore.backup.aplicarTeste(app, dadosLidos)`, para a restauração não reiniciar o teste.
- Estrutura de pastas do repositório do app (regra 78): na raiz só `index.html`, `LEIAME.txt` e, se for PWA, `manifest.json` e o service worker; manual em `MD/` (md) e `DOC/` (pdf), ícones próprios em `Icon/`, cópias com versão em `versoes/`. O zip já sai nessa estrutura.
- Testes (regra 86): teste de fumaça, regressão completa (os testes das versões anteriores) e, se o app calcula, o teste de lógica; entrega com teste falhando não sai. A versão de volta informada.
- Diga o que NÃO foi testado (ex.: instalação real no Android, Firebase com vários aparelhos, serviços externos na rede real, `firestore.rules` no emulador) e liste as pendências (o que foi combinado e não foi feito). Mudança de esquema de dados: avise que todos os aparelhos devem ser atualizados juntos (regra 65).
- Mudança fora do app (regra 91): se a alteração exigir mexer no Core, no Livro, no Firebase e regras, nos Termos e Política ou em outro repositório, cada destino vai em arquivo separado (`Core-para-<App>-vX.X.md`, `Livro-para-<App>-vX.X.md`, `Firebase-para-<App>-vX.X.md`), ao lado do app e do zip, com o que enviar, a ordem, o texto pronto e como testar; o zip tem as pastas `App-GitHub/`, `Core-para-<App>/`, `Livro-para-<App>/` e `Firebase-para-<App>/`.
- Termos de Uso e Política conferidos com o perfil do app: retém dados? usa nuvem? pede região (regra 89)? mostra comercial (regra 90)? Nuvem só para assinantes: regra 88.
- Imposto, taxa, limite ou API de terceiros (regra 87): valores em tabela de configuração, com data e fonte, e o aviso "Confira com o seu contador ou na fonte oficial"; liste na entrega os valores usados.
- Na pasta de entrega e no zip vai só a versão desta entrega; as anteriores já estão no repositório, em `versoes/`.

## Última linha de TODA entrega (obrigatória)
> Conferência de entrega: versão no nome: sim/não | index.html: sim/não | zip com LEIAME: sim/não/não se aplica | selo: sim/não | Changelog e Manual: sim/não | teste de fumaça: sim/não | versão de volta: vX.X | botão Compartilhar: sim/não | onde guardar os dados: sim/não | estrutura de pastas: sim/não | acordeões: sim/não/não se aplica | não testado e pendências declarados: sim/não | Termos e Política conforme o perfil: sim/não/não se aplica | arquivos por destino: sim/não/não se aplica

Todo "não" vem com o motivo. Sem essa linha, a entrega está incompleta.
