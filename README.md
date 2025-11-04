# 🔧 Conserta Fácil - Plataforma de Consertos

Plataforma web completa para gestão de consertos de celulares, desenvolvida com HTML, CSS e JavaScript, utilizando localStorage para persistência de dados.

## 🚀 Funcionalidades

### Para Clientes
- ✅ Criar novos pedidos de conserto
- ✅ Acompanhar o status do pedido em tempo real
- ✅ Visualizar linha do tempo do serviço
- ✅ Aprovar ou rejeitar orçamentos
- ✅ Realizar pagamentos online

### Para Técnicos
- ✅ Visualizar pedidos pendentes, em andamento e concluídos
- ✅ Realizar diagnóstico de problemas
- ✅ Criar orçamentos detalhados
- ✅ Gerenciar o processo de conserto
- ✅ Atualizar status do pedido

### Para Gestores
- ✅ Dashboard completo com estatísticas
- ✅ Monitoramento de todos os pedidos
- ✅ Visualização de métricas em tempo real
- ✅ Acompanhamento do fluxo de trabalho

## 📋 Como Usar

### Acesso Inicial

A plataforma vem com 3 usuários padrão para teste:

**Cliente:**
- Email: `cliente@teste.com`
- Senha: `123456`

**Técnico:**
- Email: `tecnico@teste.com`
- Senha: `123456`

**Gestor:**
- Email: `gestor@teste.com`
- Senha: `123456`

### Fluxo de Trabalho

1. **Cliente cria um pedido**
   - Informa modelo do aparelho e problema
   - Pedido fica com status "Pendente"

2. **Técnico inicia diagnóstico**
   - Visualiza pedidos pendentes
   - Realiza diagnóstico e registra no sistema

3. **Técnico cria orçamento**
   - Define valor, prazo e descrição
   - Cliente é notificado

4. **Cliente aprova orçamento**
   - Pode aprovar ou rejeitar
   - Se aprovado, técnico pode iniciar conserto

5. **Técnico realiza conserto**
   - Atualiza status conforme progresso
   - Marca como pronto quando finalizado

6. **Cliente realiza pagamento**
   - Após conserto finalizado
   - Pedido é concluído

## 🎨 Design Responsivo

A plataforma é totalmente responsiva e funciona perfeitamente em:
- 💻 Desktops
- 📱 Tablets
- 📱 Smartphones

## 💾 Armazenamento

Todos os dados são salvos no **localStorage** do navegador, incluindo:
- Usuários cadastrados
- Pedidos de conserto
- Histórico e timeline
- Status e atualizações

## 🔐 Segurança

⚠️ **Nota importante:** Esta é uma aplicação de demonstração. Em produção, implemente:
- Autenticação segura com tokens
- Backend com banco de dados
- Criptografia de senhas
- Validação de dados no servidor

## 📁 Estrutura do Projeto

```
prova/
├── index.html      # Estrutura HTML principal
├── styles.css      # Estilos CSS responsivos
├── app.js          # Lógica JavaScript completa
└── README.md       # Este arquivo
```

## 🛠️ Tecnologias Utilizadas

- HTML5
- CSS3 (Grid, Flexbox, Media Queries)
- JavaScript (ES6+)
- LocalStorage API

## 📝 Notas de Desenvolvimento

- Sistema de notificações em tempo real
- Interface moderna e intuitiva
- Código organizado e comentado
- Suporte a múltiplos tipos de usuário
- Sistema de timeline para rastreamento

## 🎯 Próximos Passos (Melhorias Futuras)

- [ ] Sistema de notificações push
- [ ] Upload de fotos do aparelho
- [ ] Chat entre cliente e técnico
- [ ] Relatórios e analytics avançados
- [ ] Integração com gateway de pagamento real
- [ ] Sistema de avaliações e feedback

---

Desenvolvido com ❤️ para revolucionar o mercado de consertos!
