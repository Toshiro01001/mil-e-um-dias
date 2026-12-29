# Mil e Um Dias

Meu painel pessoal, num lugar só: agenda, hábitos, treino, metas do ano, mapas mentais e notas.

**Abrir o painel:** https://toshiro01001.github.io/mil-e-um-dias/

![Tela Hoje](docs/hoje.jpg)

| Agenda | Treino | No celular |
|---|---|---|
| ![Agenda do mês](docs/agenda.jpg) | ![Treino do dia](docs/treino.jpg) | ![Treino no celular](docs/celular.jpg) |

## Como usar

1. Abra o endereço acima. O painel começa com dados de exemplo, para mexer à vontade.
2. Toque em **Começar o meu**. A partir daí, o que você escreve fica guardado.
3. Escreva do seu jeito, como "dentista terça 16h" ou "lembrar de pagar a luz dia 5". O painel coloca no dia certo.
4. No computador, toque em **Ligar os avisos** e deixe a aba aberta. Ele avisa na hora.

## Instalar no Windows

1. Abra o painel no Edge ou no Chrome.
2. Vá na tela **Eu** e toque em **Instalar o aplicativo**.
3. Ele aparece no Menu Iniciar, com janela própria, e abre até sem internet. Para receber os avisos, deixe a janela aberta ou minimizada.

## Onde ficam os dados

Só no navegador de quem usa. Não existe servidor nem conta, e nada do que a pessoa escreve vem para este repositório.

- O computador e o celular não se juntam sozinhos. Para levar de um para o outro: tela **Eu**, **Baixar uma cópia**, e no outro aparelho **Carregar uma cópia**.
- **Senha (opcional):** na tela **Eu**, em **Criar uma senha**. Com ela, os dados ficam criptografados e o painel pede a senha ao abrir. O olho ao lado do campo mostra e esconde o que foi digitado. A cópia baixada também sai trancada.
- Se esquecer a senha, não existe como recuperar.
- Limpar os dados do navegador apaga o painel. Baixe uma cópia de vez em quando.

## Para quem programa

- HTML, CSS e JavaScript puros, em módulos. Não precisa compilar nada.
- `base.js` guarda os dados, `agenda.js` e `lembretes.js` cuidam do calendário e dos avisos, `conferir.js` confere cada item de uma cópia antes de aceitar, `cripto.js` e `cofre.js` cuidam da senha, `treino.js` e `treino-dados.js` cuidam do treino e das receitas.
- Criptografia do próprio navegador (Web Crypto): PBKDF2 com SHA-256 e 600 mil voltas, AES-GCM de 256 bits. A senha não é guardada em lugar nenhum.
- A página tem política de segurança de conteúdo (CSP) e só carrega arquivos do próprio site.
- Para testar no computador, sirva a pasta com qualquer servidor local, como `python3 -m http.server`.

## Aviso

Os treinos, as receitas e a calculadora são o meu plano. Não substituem nutricionista, médico nem profissional de educação física.

## Créditos

Usei IA (Claude) como ferramenta durante o desenvolvimento. O metal líquido usa [Paper Shaders](https://shaders.paper.design) (Apache 2.0). As fontes são Anton, Bricolage Grotesque, Fraunces e JetBrains Mono (SIL OFL). As licenças estão na pasta `licencas/`.

Feito por Rodrigo Terroso Junior · [M1L! | RTJ](https://mileumalinhas.com.br)
