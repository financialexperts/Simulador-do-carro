# Simulador do carro

O simulador da aula **"Carro: ativo ou passivo?"**: o aluno escreve o valor de um carro e quanto ele gasta com o carro em um ano (IPVA, seguro, manutenção e gasolina), escolhe por quantos anos vai ficar com ele e descobre quanto o carro custa de verdade, **somando os gastos e a desvalorização**. As contas são feitas sozinhas, enquanto o aluno digita, e no fim o simulador responde à pergunta da aula: sem trabalhar pra você, o carro é um **passivo**.

- **O simulador** (`index.html`): a abertura, a **Parte 1** (os gastos de um ano), a **Parte 2** (o carro com o tempo) e o resultado (ativo ou passivo?). São as 2 partes do protótipo da aula, com a tabela "Desvalorização acumulada" dentro da Parte 2. Veja [O simulador](#o-simulador).
- **O login** é o mesmo da Calculadora custo por uso, do Milionário em 3 passos, da Teoria das caixas, do Fluxo de Caixa e das Escolhas da Vanessa e da Karine, com o mesmo banco (Supabase): quem já tem conta lá entra aqui com o mesmo e-mail e a mesma senha (ou com o Google). O que o aluno escreve fica guardado na conta dele. Veja [O login e o banco](#o-login-e-o-banco).

Não tem build nem instalação: é uma página `.html` + alguns arquivos `.js` e `.css` estáticos, na identidade visual da Financial Experts (a mesma da Calculadora custo por uso). Para rodar, basta publicar a pasta no GitHub Pages (ou abrir o `index.html` no navegador, com internet, por causa do login). Ele foi feito primeiro para o celular: os alunos entram pelo QR code do slide.

---

## O simulador

Como no protótipo da aula, **o que o aluno escreve fica nas caixas brancas** e **o que o simulador calcula fica nas verdes** (com o selo "calculado"). Não tem botão de calcular: cada conta aparece assim que tem o que precisa, e embaixo de cada caixa verde está de onde o número saiu ("4% de R$ 80.000,00").

1. **A abertura.** O título ("Quanto custa ter um carro?") e o que fazer em 3 linhas.

2. **Parte 1: os gastos de um ano** (azul). No computador, fica ao lado da Parte 2; no celular, em cima dela.

   | Campo | O que é |
   | --- | --- |
   | Valor do carro | o aluno escreve |
   | IPVA por ano | **calculado**: 4% do valor do carro |
   | Seguro por ano | o aluno escreve (sem seguro, 0) |
   | Manutenção por ano | o aluno escreve (revisões, pneus, troca de óleo) |
   | Gasolina | o aluno escreve, **por ano** (o padrão, como no protótipo) ou **por mês** (que quase todo mundo sabe de cabeça). Por mês, aparece embaixo quanto dá no ano: "= R$ 6.000,00 por ano" |

   Embaixo, em verde, o **gasto por ano com o carro** (IPVA + seguro + manutenção + gasolina) e a **média por mês** (÷ 12). Enquanto falta alguma coisa, a caixa diz o quê ("Falta preencher seguro e gasolina"). O cartão mostra quantos dos 4 campos já foram preenchidos e, com a conta feita, "Calculado".

3. **Parte 2: o carro com o tempo** (âmbar).

   - **Por quantos anos você fica com o carro?** 3 botões, **1 ano**, **2 anos** (o padrão: o protótipo é "em 2 anos") e **3 anos**, cada um com a desvalorização acumulada da tabela da aula (perde 25%, 35% e 40%) e uma barrinha do tamanho da perda. Substitui o "Qtde de anos" e o "% Desvalorização do período" do protótipo: o aluno escolhe os anos e a porcentagem vem junto, sem precisar procurar na tabela.
   - **Gastos em 2 anos** (calculado): o gasto por ano da Parte 1 × os anos.
   - **Perda na desvalorização** (calculado): o valor do carro × a desvalorização dos anos escolhidos.
   - **Quanto o carro vale com o tempo**: uma barra por ano (hoje, 1, 2 e 3 anos) com o valor que sobra do carro, e o ano escolhido em destaque. Sem o valor do carro, as barras mostram a porcentagem (100%, 75%, 65%, 60%).
   - Embaixo, em verde, o **total**: gastos + desvalorização.

4. **O resultado ("Ativo ou passivo?").** Enquanto falta alguma coisa, ele diz o que falta. Com tudo preenchido:

   - **O veredito**, numa faixa escura: o selo **Passivo** e a frase "Em 2 anos, o carro tira R$ 56.400,00 do seu bolso.", com quanto foi de gastos e quanto foi de desvalorização.
   - **Os números do mês**: **por mês, com a desvalorização** (o total ÷ os meses) ao lado de **por mês, só os gastos** (a média da Parte 1), pra o aluno ver quanto a desvalorização pesa; e **quanto o carro vale** no fim.
   - **De onde saiu o total**: uma barra em 2 pedaços, os gastos (azul) e a desvalorização (âmbar), com a parte de cada um escrita na barra (quando o pedaço é fino demais, ela vai na legenda) e o valor na legenda.
   - **A lição**, embaixo: sem trabalhar pra você, o carro é um passivo; ele só vira um ativo quando traz mais dinheiro do que custa, como o carro de quem trabalha com aplicativo (o mesmo exemplo do "Ligue os pontos" das Escolhas da Vanessa e da Karine).

Ao lado do título "As contas do carro", um aviso mostra onde está guardado: **Salvo na sua conta**, **Salvando…** ou **Salvo só neste navegador** (com o motivo ao parar o mouse em cima).

**Apagar e começar de novo** apaga tudo (na conta e no navegador) e volta pra gasolina por ano e 2 anos. Pergunta antes.

### As contas

```
Parte 1   IPVA                     = valor do carro × 4%
          gasto por ano            = IPVA + seguro + manutenção + gasolina por ano
          média por mês            = gasto por ano ÷ 12
Parte 2   gastos no período        = gasto por ano × anos
          perda na desvalorização  = valor do carro × desvalorização acumulada
          total                    = gastos no período + perda na desvalorização
Resultado por mês, com a desvalorização = total ÷ (anos × 12)
          quanto o carro vale      = valor do carro − perda na desvalorização
```

A desvalorização é **acumulada**, como na tabela da aula: em 2 anos, o carro perde 35% ao todo (e não 25% + 35%).

O **IPVA de 4%** é a única conta que não está escrita no protótipo: é a alíquota de carro de passeio em São Paulo, Minas Gerais e Rio de Janeiro. Se a aula usar outra, troque `ALIQUOTA_IPVA` no `backend/js/carro.js`.

### Os números

- No dinheiro, os pontos de milhar aparecem sozinhos ("80000" vira "80.000") e, ao sair do campo, o número se completa ("80.000,00"). O teclado do celular é o numérico, e o "Próximo" dele leva pro campo seguinte (do valor do carro até a gasolina).
- O valor do carro não pode ser zero: a mensagem aparece quando o aluno sai do campo (enquanto ele escreve, o "0" ainda não é erro). O seguro, a manutenção e a gasolina podem ser zero (sem seguro, carro elétrico).

### Acessibilidade

- As cores das 2 partes (azul `#2A6FD6` e âmbar `#C2850E`; no escuro, `#3A7FE4` e `#C08A1E`) são as da Calculadora custo por uso, testadas pra daltonismo e contraste. Além da cor, cada pedaço da barra do resultado tem o nome e o valor na legenda, e as barras do valor do carro têm o ano e o valor escritos do lado.
- Os textos passam de 4,5:1 de contraste nos dois temas, e a borda dos campos passa de 3:1.
- Cada campo tem o rótulo e a ajuda ligados a ele pra quem usa leitor de tela, o erro fica ligado ao campo e os totais são anunciados quando mudam. As caixas verdes são `<output>`, com o nome da conta.
- A gasolina por ano / por mês e os anos da Parte 2 são botões de rádio de verdade: funcionam com as setas do teclado.
- Quem pede menos movimento no sistema operacional não vê animação nenhuma.

---

## O login e o banco

A página abre numa tela de **Entrar / Criar conta**, a mesma da Calculadora custo por uso, e com o **mesmo banco**: o projeto Supabase `xorqsuqjmvkyzgagdxfz`, em [`frontend/js/config.js`](frontend/js/config.js). O simulador só aparece depois que o aluno entra. No alto, ficam o nome dele e o botão **Sair**.

- **Criar conta** pede o nome completo, o e-mail e uma senha de pelo menos 6 caracteres. O nome vai pros dados do login e pra tabela `profiles` (a mesma dos outros sistemas).
- **Continuar com o Google** entra com a conta do Google, sem senha (o `google-auth.js` é a mesma cópia dos outros sistemas).
- **Esqueceu a senha?** manda um link pro e-mail, que volta pra esta página.

A tela de entrar tem dois lados. Num fica a **capa**, que é só deste sistema: o nome, um título, uma frase, dois celulares com telas de verdade e uma figura. No outro, o **cartão de entrar**, igual em todos os sistemas. O visual é o `frontend/css/login.css`, uma **cópia idêntica em todos**: o que mudar num, copie pros outros. Os textos ficam nos `data-*` do `<section id="view-auth">`, no `index.html`, e as imagens, em `frontend/img/login/`: `carro-…` (`-1` é o celular da frente, `-2` o de trás, cada um no claro e no escuro, e `-figura`). Os celulares são fotos das telas: se uma delas mudar muito, troque o arquivo por uma foto nova, com o mesmo nome e o mesmo tamanho.

No topo da página fica o botão **Acessar outros sistemas**, que leva para a página com todos os sistemas da Financial Experts (https://financialexperts.github.io/Todos-os-Sistemas/). Na tela estreita ele encurta para "Outros sistemas" e, depois de entrar, fica só o ícone. O visual dele é o `frontend/css/outros-sistemas.css`, também uma cópia idêntica em todos.

### Onde fica guardado

Na tabela **`worksheets`**, a mesma do Milionário em 3 passos e da Calculadora custo por uso (já criada: **não precisa criar nada no Supabase**): uma linha por aluno e por folha, separadas pela coluna `sheet`. Aqui, `sheet` é **`simulador-carro`**.

| Coluna | O que guarda |
| --- | --- |
| `user_id` | o aluno (a conta do login); com `sheet`, é a chave da linha |
| `sheet` | `simulador-carro` |
| `player_name` | o nome que o aluno cadastrou no login (pra achar no painel) |
| `data` | o que o aluno escreveu: `{ "id do campo": "texto" }` (os ids estão no `backend/js/carro.js`: `valor`, `seguro`, `manutencao`, `gasolina`, `gasolina_periodo` e `anos`). A gasolina só aparece quando é `"mes"`, e os anos, quando não são 2 (`"1"` ou `"3"`) |
| `updated_at` | quando mudou pela última vez |

Cada aluno só lê, grava e apaga a própria linha (RLS). Sem acesso à tabela (ou sem internet), o simulador funciona igual: fica guardado só naquele navegador, e o aviso no alto diz **Salvo só neste navegador**. Ao abrir, vale a versão mais nova (a do banco ou a do navegador), e a cada mudança ela vai pro banco um instante depois que o aluno para de digitar. As contas não ficam guardadas: saem de novo do que o aluno escreveu.

Pra os links do e-mail (trocar a senha, confirmar a conta) e o **Continuar com o Google** voltarem pra este sistema, o endereço dele tem que estar em **Authentication → URL Configuration → Redirect URLs**, no painel do Supabase (no GitHub Pages, algo como `https://financialexperts.github.io/<nome-do-repositório>/**`).

---

## Estrutura de arquivos

```
index.html                      o simulador: a abertura, as 2 partes e o resultado
frontend/
  css/styles.css                o visual da Financial Experts (o mesmo da Calculadora custo por
                                uso): cores, cartões, botões, ícones animados e o login
  css/carro.css                 o visual que é só desta página: as 2 partes, os campos, as caixas
                                verdes, os anos, o valor com o tempo e o resultado
  img/                          logos, favicon e o carro da abertura (carro.webp, o mesmo da capa do login)
  css/login.css                 a tela de entrar (a mesma em todos os sistemas)
  css/outros-sistemas.css       o botão Acessar outros sistemas (o mesmo em todos)
  img/login/                    as imagens da capa da tela de entrar
  img/link-*.jpg                a imagem da prévia do link (WhatsApp)
  js/config.js                  o projeto Supabase do login (o mesmo dos outros sistemas)
  js/supabaseClient.js          liga o cliente do Supabase (cópia idêntica)
  js/auth.js                    a tela de entrar / criar conta / esqueci a senha
  js/google-auth.js             o botão "Continuar com o Google" (cópia idêntica)
  js/session.js                 o login: qual tela aparece, quem entrou, o botão de sair
  js/ui.js                      tema claro/escuro, o brilho do vidro e as animações dos ícones
  js/format.js                  formatação do dinheiro e das porcentagens
  js/icons.js                   os desenhos dos ícones
  js/parse.js                   lê o número que o aluno digitou ("80.000,00", "500")
  js/mask.js                    a máscara do dinheiro: os pontos de milhar enquanto o aluno digita
  js/sheet.js                   o estado: o que o aluno escreveu e o guardar no navegador
  js/sync.js                    o guardar no banco (tabela worksheets)
  js/carro-view.js              as 2 partes, os campos, as contas na tela e o resultado
  js/carro-app.js               liga tudo: abrir e apagar
backend/
  js/carro.js                   os campos, o IPVA, a tabela de desvalorização e as contas
```

Os arquivos em `backend/js/` não tocam no DOM: são os dados e as contas. O `sheet.js`, o `sync.js`, o `parse.js`, o `mask.js` e o `format.js` também não.

---

## Onde mexer para mudar cada coisa

| Para mudar… | Edite |
| --- | --- |
| A alíquota do IPVA (4%) | `ALIQUOTA_IPVA`, em `backend/js/carro.js` |
| A tabela de desvalorização (os anos e as porcentagens) | `DESVALORIZACAO`, em `backend/js/carro.js` (os anos que o aluno pode escolher são os da tabela) |
| Os anos que já vêm escolhidos (2) | `ANOS_PADRAO`, em `backend/js/carro.js` |
| Os rótulos e as ajudas dos campos | `CAMPOS`, em `backend/js/carro.js` (o `id` não deve mudar: o que os alunos escreveram nele se perde) |
| As contas | `conta()`, em `backend/js/carro.js` |
| O veredito, os números do mês e a lição | `syncResult()` e `resultHTML()`, no `frontend/js/carro-view.js` |
| As cores das 2 partes | `--p1` e `--p2`, no começo do `frontend/css/carro.css` (teste o par pra daltonismo antes de trocar) |
| Os textos fixos (o título, o que fazer, o rodapé) | o `index.html` |
| O aviso de onde está guardado | `STATUS`, no `frontend/js/carro-view.js` |
| A tabela e o nome da folha no banco | `TABLE` e `SHEET`, no `frontend/js/sync.js` |
| **Login:** o projeto Supabase | `frontend/js/config.js` |
| Os textos da capa da tela de entrar | `data-tag`, `data-title` e `data-text`, no `<section id="view-auth">` do `index.html` |

---

## O que fica guardado

- **O carro do aluno**, no banco (tabela `worksheets`) e no navegador, na chave `simulador-carro:` + o id da conta. Num computador compartilhado, cada aluno vê só o dele.
- **O tema** claro ou escuro, na chave `tema` (a mesma dos outros sistemas). Quem nunca trocou o tema vê o claro.
- **A sessão do login**, guardada pelo próprio Supabase.
