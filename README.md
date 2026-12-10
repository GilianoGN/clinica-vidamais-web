# Clínica Vida+ — Sistema de Gestão Clínica e Atendimento

Aplicação web front-end desenvolvida em **Angular** (arquitetura *zoneless*) integrada a uma API REST em **FastAPI** com persistência em **PostgreSQL**, voltada ao gerenciamento de cadastros, agendamentos, fila de atendimento por ordem de chegada (**FIFO**) e registro clínico (evolução, exames e receitas)[cite: 1, 2, 17].

---

## Sumário

- [Visão Geral](#visão-geral)
- [Arquitetura e Tecnologias](#arquitetura-e-tecnologias)
- [Módulos e Funcionalidades](#módulos-e-funcionalidades)
- [Padrões de UI/UX e Engenharia Aplicados](#padrões-de-uiux-e-engenharia-aplicados)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Como Executar Localmente](#como-executar-localmente)
- [Autor](#autor)

---

## Visão Geral

O **Clínica Vida+** centraliza a rotina operacional de uma clínica médica em fluxos conectados: do cadastro de usuários, médicos e pacientes até o agendamento com triagem, controle da fila do dia, evolução clínica, solicitação/registro de exames e emissão de receituário formatado para impressão[cite: 5, 7, 15, 17, 22].

---

## Arquitetura e Tecnologias

- **Front-End:** Angular (*zoneless*), TypeScript, HTML5, CSS3 com variáveis globais e folhas de estilo modulares (`_variables.css`, `_component.css`, `_agendamento.css`, `_atendimento.css`) e estilo próprio para a barra superior (`topbar.css`)[cite: 4, 10, 14, 15].
- **Comunicação HTTP:** `HttpClient` com `HttpParams`, `finalize` para controle de estados de carregamento (`salvando`, `excluindo`, `imprimindo`) e `ChangeDetectorRef.detectChanges()` para atualização reativa sem dependência de `Zone.js`[cite: 6, 8, 16].
- **Back-End (API Consumida):** FastAPI (`REST API` em `https://clinica-vidamais-api.onrender.com`)[cite: 6, 8, 16].
- **Banco de Dados:** PostgreSQL[cite: 1].

---

## Módulos e Funcionalidades

### 1. Navegação e Controle de Acesso (`Topbar`)
- Barra superior com identidade **Clínica Vida+**, menus suspensos por domínio (**Cadastro**, **Agendamento**, **Fila**, **Atendimento**), exibição do perfil ativo (`ADMINISTRADOR`, `MEDICO`, `ATENDENTE`) e botão **Sair** para encerramento de sessão[cite: 1, 9, 10].
- Acesso ao cadastro de usuários restrito ao perfil `administrador`[cite: 10].

### 2. Cadastros (`Usuários`, `Médicos` e `Pacientes`)
- Operações completas de **CRUD** (`GET`, `POST`, `PATCH` com fallback para `PUT` quando aplicável e `DELETE`)[cite: 6, 8].
- Seleção interativa na tabela ao clicar no registro: preenche o formulário, altera o botão principal para modo de atualização e exibe os botões de exclusão e cancelamento de edição lado a lado abaixo do formulário[cite: 3].
- **Pacientes:** inclui painel de estatísticas (total de pacientes, média de idade, mais novo e mais velho) e indicadores visuais de documentação e pagamento[cite: 7, 8].
- **Médicos:** controle de CRM, especialidade e status de disponibilidade[cite: 5, 6].

### 3. Agendamento (`Novo Agendamento` e `Confirmar Agendamentos`)
- **Novo Agendamento:** seleção de data/hora (formatada sem sufixo `Z` no envio), paciente, médico, tipo de atendimento (`Normal` / `Emergencia`), status (`Agendada` / `Confirmada`), valor e pagamento, acompanhada de CRUD completo na tabela[cite: 15, 16].
- Durante a edição de um agendamento existente, os campos **Paciente**, **Médico** e **Tipo de Atendimento** são bloqueados para preservar a integridade das regras de triagem aplicadas na criação.
- **Confirmar Agendamentos:** listagem em cartão com ações diretas de **Confirmar** (`status: 'Confirmada'`, `pago: true`) e **Cancelar** por linha[cite: 13, 14].

### 4. Fila do Dia (`FIFO`)
- Exibe a fila ordenada por chegada com posição, dados do agendamento, mapeamento de nomes de pacientes e médicos e destaques visuais para status e emergências[cite: 17, 18].
- Permite **Chamar Próximo** (`POST /agendas/fila-fifo/chamar-proximo`), **Atualizar Fila**, abrir o atendimento na tela de evolução com `agendaId` via *query params* ou confirmar a chamada gerando diretamente o registro de atendimento (`POST /atendimentos/`)[cite: 17, 18].

### 5. Atendimento (`Evolução Clínica`, `Exames` e `Receitas`)
- **Registrar Evolução Clínica:** CRUD de atendimentos vinculados a uma agenda, com suporte a pré-preenchimento de `agendaId` via rota e botões contextuais (**Exames** e **Receitas**) ao selecionar um atendimento para navegar já com `atendimentoId` preenchido[cite: 19].
- **Solicitar / Registrar Exames:** CRUD de exames vinculados ao atendimento (`atendi_id`), com bloqueio do ID do atendimento durante a edição[cite: 20].
- **Emitir Receita:** criação e edição de receitas médicas e geração de documento formatado para impressão reunindo dados da receita, do médico e do paciente[cite: 21, 22].

---

## Padrões de UI/UX e Engenharia Aplicados

- **Layout em Cartões (*Card-Based*):** padronização de `.cadastro-container` e `.card-painel` com largura máxima, espaçamento, bordas e sombras consistentes entre módulos[cite: 4].
- **Ações Contextuais Centralizadas:** barras de ações dispostas horizontalmente abaixo dos formulários (`grid-column: 1 / -1`), evitando botões dispersos ou quebras indesejadas.
- **Tratamento Consistente de Erros:** extração centralizada de mensagens (`detail` da API ou fallback com status HTTP) para feedback claro ao usuário[cite: 6, 8, 16].

---

## Estrutura do Projeto

```text
src/
├── app/
│   ├── features/
│   │   ├── cadastro/        # Usuários, Médicos e Pacientes
│   │   ├── agendamento/     # Novo Agendamento e Confirmar Agendamentos
│   │   ├── fila/            # Fila do Dia (FIFO)
│   │   └── atendimento/     # Evolução Clínica, Exames e Receitas
│   └── shared/
│       └── components/
│           └── topbar/      # Barra superior de navegação e sessão
└── styles/
    ├── _variables.css       # Tokens de cores, raios e sombras
    ├── _component.css       # Estilos base de formulários, cards e tabelas
    ├── _agendamento.css     # Estilos específicos de agendamento
    └── _atendimento.css     # Estilos específicos de atendimento
```

---

## Como Executar Localmente

1. Clone o repositório:
   ```bash
   git clone [https://github.com/](https://github.com/)[seu-usuario]/[seu-repositorio].git
   cd [seu-repositorio]

## Como acessar a plataforma no ar

1. caminho:

        * acesse a pagina: https://clinica-vidamais-web.onrender.com

---


2. senha de acesso

        * __Usuário:__ Visitante

        * __Senha:__ visit123

## Autor
### Giliano G. Novais
Estudante de Análise e Desenvolvimento de Sistemas (Anhanguera Educacional) * Desenvolvedor em formação com foco em Back-End (Java / Spring Boot) e aplicações web FullStack.

* Portfólio: https://gilianogn.github.io/Portfolio/
* LinkedIn: https://linkedin.com/in/dev-giliano-gomes-novais/
* GitHub: https://githob.com/GilianoGN