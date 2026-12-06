#  PelApp — Protótipo Interativo

Protótipo funcional desenvolvido para a disciplina de **Interação Humano-Computador** da **Universidade Federal de Ouro Preto (UFOP)**. 

O **PelApp** é uma plataforma voltada para facilitar a organização de partidas esportivas amadoras.

🔗 **Acesse o protótipo online:** [PelApp — GitHub Pages](https://sxbrinz.github.io/PelApp---Prototype/)

---

##  Sobre o Projeto

A partir de entrevistas e questionários aplicados com estudantes universitários, identificamos que a organização de jogos amadores costuma depender de grupos informais, gerando problemas recorrentes como desistências de última hora, informações desencontradas de horário/local e desequilíbrio entre o nível dos jogadores. 

O **PelApp** nasceu para resolver essas dores por meio de uma interface prática que centraliza toda a jornada esportiva: o usuário pode explorar partidas e arenas livremente como visitante ou fazer login para criar jogos em etapas, definir regras de aprovação, gerenciar listas de suplentes com ofertas temporizadas (15 minutos), reservar quadras via lista ou mapa interativo com filtros específicos, simular pagamentos via PIX e coordenar detalhes finais no chat integrado da partida. 

Por se tratar de um protótipo de validação de UX/UI, todos os dados são persistidos localmente no navegador (`localStorage`) sem sincronização entre dispositivos, e os fluxos de pagamento (PIX e Cartão) e notificações são estritamente demonstrativos.

---

##  Avaliação de Usabilidade (SUS)

Após a avaliação heurística (Relatório 1), o plano de mudanças (Relatório 2) foi aplicado ao protótipo. Para validar o resultado com usuários:

* 📝 **Questionário SUS (participante):** [Google Forms — Aplicação SUS - Pelapp](https://forms.gle/u7GhrS7nTXeahon16)
* ⏱️ **Ficha de observação das tarefas (pesquisador):** [`avaliacao/observacao.html`](https://sxbrinz.github.io/PelApp---Prototype/avaliacao/observacao.html)
* 📊 **Painel de resultados:** [`avaliacao/resultados.html`](https://sxbrinz.github.io/PelApp---Prototype/avaliacao/resultados.html)

Para consolidar: baixe as respostas do Google Forms em CSV (Respostas › ⋮ › Baixar respostas) e importe no painel — a 1ª resposta vira P01, a 2ª P02, na ordem de envio, o mesmo código da ficha de observação. As fichas ficam no navegador do aparelho usado; exporte o JSON de cada aparelho e importe no painel também.

---

##  Tecnologias Utilizadas

* **HTML5, Tailwind CSS e JavaScript puro** (arquivo único, sem build — hospedagem estática)
* **Leaflet** (visualização interativa de mapas para partidas e arenas)
* **GitHub Pages** (hospedagem e deploy contínuo)

---

## 👥 Equipe de Desenvolvimento

Projeto desenvolvido por:
* **Arian Selene Daza Ochoa**
* **Arthur Padilha de Oliveira**
* **Clóvis Loyola Soares**
* **Eduardo Caldas Veras**
* **Miguel Marques Silva Gomes**
* **Sabrina Teixeira da Silva** (`@sxbrinz`)

---

*Disciplina: BCC324 — Interação Humano-Computador | UFOP (nov - 2026)*
