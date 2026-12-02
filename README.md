# Portal Dom Bosco | Equipe (prévia)

Prévia navegável do portal interno do Colégio Dom Bosco Vila Matilde, feita pela Sentiero AI. Tudo o que aparece é **fictício**: nomes, telefones, alunos, ocorrências e pedidos são gerados por computador. Da escola, só o nome e a marca (a mesma da landing, sem rebrand).

- No ar: https://portaldombosco.vercel.app
- Landing de matrículas (ligada ao portal): https://dombosco-eta.vercel.app

## Como gerar

```
cd sistema/site
python3 assets-src/build.py     # gera index.html, favicon.svg, robots.txt e sitemap.xml
python3 assets-src/make_og.py   # gera og-image.jpg (imagem do link no WhatsApp); aumente OG_VER no build.py ao mudar
```

Teste local: `python3 -m http.server 8823 --bind 127.0.0.1` dentro desta pasta e abra http://127.0.0.1:8823/.
Push na `main` publica sozinho na Vercel.

## Onde fica cada coisa

| Arquivo | O que é |
|---|---|
| `assets-src/index.src.html` | Esqueleto da página: abertura com a marca, topo, menu, tela de entrada e rodapé |
| `assets-src/app.css` | Estilo do portal (cores e fontes da landing). As cores são tokens: os valores do modo claro e do escuro ficam no `build.py` (`CLARO` e `ESCURO`), conforme `sistema/cores-claro-escuro.md` |
| `assets-src/marca.js` | Cópia do `site/assets-src/marca.js` da landing: monograma DB, fachada e ícones |
| `assets-src/dados-escola.js` | **Base de dados fictícia comum, reutilizável.** Semente fixa (`SEMENTE = 2027`): ~500 alunos em 30 turmas, responsáveis (financeiro e pedagógico), autorizados de busca (com forma de retirada e veículo), saúde, documentos, 60 funcionários e os avisos da escola. `DADOS.gerarBase()` devolve `{ T, A, F, SEG, SERIES, PROX, familia }` e `DADOS.avisos(base)` os comunicados. Datas contadas a partir de hoje, no fuso de São Paulo. Também funciona no Node (`require`) |
| `assets-src/dados-equipe.js` | Estado inicial da demonstração deste portal (atrasos do dia, leads, ocorrências, pedidos, ausências, aulas sem professor, registro de acessos), com outra semente |
| `assets-src/ds/` | **Design system comum dos dois portais** (cópia de `sistema/ux/ds/`, a fonte única; não edite aqui): `ds.css` (tokens claro e escuro e classes `ds-`) e `ds.js` (objeto `DS`: cabeçalho, trilha, botão, status, campo com máscara e erro ao lado, toast com desfazer, camada com foco preso, confirmar, tabela que vira cartão, um clique só). Regras em `sistema/ux/DESIGN-SYSTEM.md`; teste em `ds_teste.py` com `demo.html`. O `build.py` junta o `ds.css` depois dos tokens e o `ds.js` depois do `marca.js`; os nomes antigos de cor (`--gelo`, `--marinho`...) viram apelidos dos novos (`APELIDOS` no `build.py`) |
| `assets-src/decisoes.js` | Chaves das decisões de produto aplicadas por padrão (`window.DECISOES`): `loginCpf`, `portaria3Toques`, `professorSoRelata`, `sensivelPrimeiroCoordenacao`, `painelDirecaoSeparado`, `financeiroSoDirSec`, `avisoTrocaSecretaria`. Para voltar atrás, troque para `false` e gere de novo. Lista em `sistema/ux/AUDITORIA.md`, seção 6 |
| `assets-src/app1.js` | Núcleo: estado, perfis e permissões, rotas (`#/painel`, `#/portaria`...), menu e abertura |
| `assets-src/app2.js` | Telas: painel, matrículas 2027 (barra do funil, lista "Precisa de ação" / "Próximos dias", quadro opcional, gaveta de detalhe, vagas, rematrícula, lead da landing), alunos e turmas (ficha Aluno 360, busca ativa) |
| `assets-src/app3.js` | Telas: portaria (atraso, saída antecipada, visitantes, registros do dia), ocorrências (e guarda de celular), pedidos das famílias e a entrada da ponte `#/chegou` |
| `assets-src/app5.js` | Contas, login simulado, encerrar acesso, regras de acesso, "+ Registrar", busca, "Ao salvar" e "Precisa de você hoje" |
| `assets-src/app4.js` | Telas: funcionários (ausências, substituições, documentos, escala), comunicados e agenda (eventos com confirmação), professor (turmas, horário do dia e chamada), configurações e LGPD |
| `assets-src/login/` | Tela de login no estilo do Portal do Aluno e da Família: `login-1.html` e `login-1.css` (opção 1, "Dividida com a marca", em uso), `login-3.html` e `login-3.css` (opção 3, "Cartão central com o monograma", pronta), `login-base.css` (formulário, igual nas duas) e `conteudo-equipe.html` (caixa do formulário, aparência e nota). Para trocar, mude `LOGIN_ESTILO = 1` para `3` no `build.py` e gere de novo; o formulário (passo 1, código, "Esqueceu a senha?", conta encerrada, "Falta entrar") é montado por `T.loginBox` no `app5.js` e não muda. Referência: `sistema/login-opcoes/LOGIN-OPCAO-1.md` |
| `assets-src/app6.js` | Implantação e importação (só direção): checklist da implantação e assistente "Importar planilha" (escolher, baixar o modelo, enviar, conferir linha a linha com CPF, turma, duplicado e telefone, corrigir ou ignorar, importar simulado) |
| `assets-src/app7.js` | Poderes da direção (desativar e reativar aluno e funcionário, excluir com motivo, Lixeira de 30 dias, Valores das mensalidades) e Resultados e metas (site e captação, matrículas e receita, metas com previsão e aviso no Painel, financeiro pela educbank simulado, gráfico em SVG) |
| `assets-src/app9.js` | Cadastro de aluno: **Concluir matrícula** no fim do funil (`#/matriculas/lead/<id>/concluir`, o interessado vira aluno de 2027 com matrícula nova e selo Novo) e **Cadastrar aluno** direto (`#/alunos/novo`, transferência ou balcão), só direção e secretaria; confere duplicado, CPF, responsável sem celular e turma lotada (com confirmação); rascunho em `sessionStorage`; os alunos criados ficam em `S.alunosNovos` e somem com Restaurar a prévia |
| `assets-src/app8.js` | App instalável e convite: registro do service worker, aviso "Instalar" (uma vez por aparelho, depois do login; Android/Chrome com o pedido do navegador, iPhone com o passo a passo do Compartilhar, computador com "Instalar no computador"; nunca com o app já instalado), convite de primeiro acesso (Configurações > Contas e acessos: "Convidar alguém da equipe", "Reenviar convite", situação Convite enviado / Convite aceito; Funcionários > Novo funcionário) e a tela "Criar minha senha" (`#/convite?c=<conta>&t=<código>`, no visual do login, com regras de senha, código de verificação e a oferta de instalar) |
| `manifest.webmanifest`, `sw.js`, `offline.html`, `icons/`, `apple-touch-icon.png` | PWA "Dom Bosco Equipe", igual ao Portal da Família (`sistema/login-opcoes/PWA.md`). O `build.py` gera o manifest, o `sw.js` (de `assets-src/sw.src.js`, cache `equipe-<hash do index.html>`: rede primeiro no HTML, cache primeiro em fontes e ícones, limpa caches antigos) e o `offline.html`. Os ícones saem do `assets-src/make_icons.py` (rodar só se a marca mudar). Cabeçalhos no `vercel.json` |
| `modelos/*.csv` | Modelos de planilha servidos para baixar e lidos pelo `build.py` (variável `MODELOS_CSV`). `exemplo-escola-alunos.csv` é fictício, com 4 erros de propósito. Cópia comentada em `sistema/implantacao/` |

## O que é prévia

- Uma conta por pessoa (o setor é o papel da conta): Helena (Direção), Rosana e Fernanda (Secretaria), Patrícia e Bruna (Coordenação), Antônio (Portaria), Jéssica (Professora) e Marcelo (Professor substituto, conta temporária). As contas ficam em `S.contas` (`dados-equipe.js`).
- A entrada é a tela de login (e-mail institucional ou CPF, senha e, para direção, secretaria e coordenação, código de verificação; "Esqueci a senha"). O papel vem da conta. Na prévia, o botão "Contas de demonstração" da faixa de prévia lista as contas de exemplo e "Usar esta conta" preenche o login e entra; qualquer código de 6 números passa. Conta desligada mostra "Este acesso foi encerrado pela direção". Página interna aberta sem login mostra o login e volta para ela depois. Exceções da prévia: o pedido vindo do site (`#/matriculas?lead=`) e a ponte (`#/chegou`) abrem direto na secretaria.
- O Portal da Equipe não é linkado no site público da escola: na versão real, a equipe entra pelo endereço próprio ou pelo app instalado nos aparelhos da escola.
- Configurações > Contas e acessos: encerrar o acesso de uma pessoa (bloqueia, derruba as sessões, passa as pendências para outra pessoa do mesmo papel, guarda o histórico) e reativar. Configurações > Regras de acesso: quem entra de onde, aparelhos da portaria e avisos de segurança (simulados).
- "+ Registrar" (topo no computador, botão no canto no celular), busca "O que você quer fazer?" (Ctrl K) e o quadro "Ao salvar" antes de qualquer ação que avisa alguém.
- Alunos e famílias **não entram neste portal**. Eles terão o Portal do Aluno e da Família, em outro endereço, só com os próprios dados. Os pedidos que a família faz lá aparecem aqui em Pedidos das famílias com o canal "Portal da Família" (na prévia, já vêm dois de exemplo).
- O que a pessoa faz (registrar atraso, mover cartão, aprovar autorizado) fica no `localStorage` do aparelho, chave `pdb-estado`. Num dia novo, os dados voltam ao começo. O botão "Restaurar a prévia" (menu, entrada e Configurações) apaga as ações.
- WhatsApp: as mensagens são montadas, mas o número fica vazio. O botão mostra "Prévia: no sistema real, a mensagem vai para o WhatsApp do responsável".
- Nenhuma foto de criança: alunos e autorizados aparecem com as iniciais.
- `noindex` enquanto for prévia (`PREVIEW = True` no `build.py`).
- Resultados e metas, Implantação e importação, Valores e Lixeira são só da direção. Os números de site, receita e financeiro são fictícios (banner na tela); a importação confere de verdade o CSV enviado, mas não grava nada fora do aparelho.
- Sem rodapé de página (pedido do Wendel em 01/12/2026): a tela de login ocupa exatamente a altura da tela (`--topo-h` medido pelo `app8.js`), sem rolagem no computador. O crédito "Website by Sentiero AI" fica no menu lateral, e o aviso de prévia na faixa do topo. O `dispositivos.py` acusa "credito" e "rodapeCoberto" por isso: é esperado.
- Rodada de UX (01/12/2026): login com erro ao lado do campo, reenviar código e primeiro acesso; conta visível no topo e no menu, Sair no menu da conta; trilhas nas telas de detalhe; cada número do painel abre a lista com o mesmo total; portaria com alvos de 48 px e 3 toques; confirmação antes de comunicar a família, encerrar ocorrência e recusar autorizado; Restaurar a prévia recarrega no estado inicial. Auditoria e plano em `sistema/ux/AUDITORIA.md`.
- Aparência: Claro, Escuro ou Sistema (segue o aparelho), no topo, no menu do celular e na entrada. A escolha fica no `localStorage` (`pdb-tema`) e um script no `<head>` aplica antes de desenhar, sem piscar.

## Ligação com a landing

A landing abre `#/matriculas?lead=<base64url do JSON>` depois que a família envia o formulário de visita (link só na prévia). O JSON tem `resp`, `tel` (opcional), `filhos` (`nome`, `serie`, `nasc`), `periodo`, `dia`, `horario`, `origem`, `duvida` e `lgpd`. O portal cria o cartão "Interessado, origem: site", destaca e não duplica se o mesmo link abrir de novo.

## Ponte com o Portal do Aluno e da Família

Ver `sistema/PONTE.md`. Depois de registrar atraso, ocorrência, comunicado ou evento aparece (só na prévia) o link "Prévia: ver como isso chega no Portal da Família", que abre `https://alunodombosco.vercel.app/#/chegou?d=<base64url do JSON>`. Na volta, `#/chegou?d=` com `tipo` `autorizado` ou `pedido` cria o item em Pedidos das famílias, destacado e sem duplicar.

## Para o Portal do Aluno e da Família

Copie `assets-src/dados-escola.js` sem mudar nada e chame `DADOS.gerarBase()`: os alunos, turmas, responsáveis, autorizados, avisos (`DADOS.avisos`) e a agenda (`DADOS.eventos`) saem idênticos aos deste portal. Para as mesmas ocorrências, pedidos e atrasos de exemplo, carregue também `dados-equipe.js` e chame `DADOS_EQUIPE.estadoInicial(base)`. A família da demonstração é `base.familia` (Laura, 3º ano manhã, e Pedro, 7º ano manhã; mãe Camila Ribeiro Santos). Não mude a ordem dos sorteios no arquivo, senão os nomes mudam nos dois portais.
