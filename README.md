# Sistema de Autenticação com Verificação por Email

**Desenvolvido por:** Brayan Pereira da Silva  
**RA:** 2023100832  
**Data:** Abril de 2026

---

## 📋 Descrição do Projeto

Sistema web de autenticação e controle de acesso baseado em papéis (RBAC), com suporte para login via Google e registro local com verificação por código de email.

### Tecnologias
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Armazenamento:** localStorage (browser)
- **Autenticação:** Google Identity Services
- **API de Validação:** isitarealemail.com (validação de emails reais)

---

## 🎯 Funcionalidades Implementadas

### ✅ Etapa 1: Estrutura Base
- Separação de HTML, CSS e JavaScript
- Design responsivo e minimalista
- Paleta de cores profissional (azul #4285f4, cinza #f5f5f5)

### ✅ Etapa 2: Autenticação com Google
- Integração com Google Identity Services
- Renderização do botão oficial do Google
- Decodificação JWT de credenciais Google
- Validação de email registrado no sistema

### ✅ Etapa 3: Login Local
- Formulário de login com email e senha
- Armazenamento seguro em localStorage
- Normalização de emails (trim + lowercase)
- Feedback visual de sucesso/erro em tempo real

### ✅ Etapa 4: Controle de Papéis (RBAC)
- Dois papéis: `admin` e `user`
- Área do Usuário: acesso básico
- Área Admin: gerenciamento de usuários e visualização de logs
- Sistema de "Acesso Negado" para permissões insuficientes

### ✅ Etapa 5: Registro de Usuários
- Formulário de cadastro com confirmação de senha
- Validação de formato de email (regex)
- Validação de email real via API externa
- Armazenamento de novos usuários em localStorage
- Feedback inline (sem alert)

### ✅ Etapa 6: Verificação por Código de Email
- Geração de código de 6 dígitos aleatório
- Tela de verificação dedicada
- Expiração de código (15 minutos)
- Reenvio de código com novo token
- Armazenamento temporário em localStorage (`pendingVerifications`)

### ✅ Etapa 7: Sistema de Logs
- Registro automático de todas as ações:
  - Login local/Google
  - Tentativas falhadas
  - Cadastro e verificação
  - Alterações de papel
  - Remoção de usuários
  - Logout
- Timestamp automático (data/hora local)
- Visualização formatada em tela dedicada

### ✅ Etapa 8: Gerenciamento de Usuários (Admin)
- Tabela dinâmica de usuários
- Ações:
  - Alterar papel (admin ↔ user)
  - Remover usuário
- Atualização em tempo real com logs automáticos

### ✅ Etapa 9: Mensagens de Status
- Remoção completa de `alert()` para fluxo principal
- Sistema de mensagens inline com cores:
  - Verde (#e6f4ea) para sucesso
  - Vermelho (#fce8e6) para erro
- Limpeza automática de mensagens ao trocar de tela

### ✅ Etapa 10: Refinamentos UI/UX
- Identificação do desenvolvedor fixada na tela de login
- Links entre telas funcionando perfeitamente
- Botão de logout funcionando em todas as áreas
- Persistência de sessão (recarregar página mantém login)
- Código de verificação exibido no status (ambiente local)

---

## 📁 Estrutura de Arquivos

```
Nova pasta/
├── index.html          # Estrutura HTML (6 telas)
├── styles.css          # Estilos CSS (minimalista + responsivo)
├── script.js           # Lógica JavaScript (funções de autenticação)
└── README.md           # Este arquivo
```

---

## 🔐 Fluxo de Autenticação

### 1. **Login Local**
```
Email + Senha → Normalização → Busca em usersDB → Validação → showUserArea()
```

### 2. **Login Google**
```
Clique no botão Google → JWT decodificado → Busca em usersDB → showUserArea() ou showDenied()
```

### 3. **Registro**
```
Email + Senha + Confirmação
  ↓
Validação (formato, duplicata, real)
  ↓
Gera código 6 dígitos
  ↓
Salva em pendingVerifications (15 min)
  ↓
Tela de verificação
  ↓
Código inserido → Valida → Cria usersDB[email]
```

### 4. **Acesso Admin**
```
usuário.role === 'admin' → showAdmin() com tabela
```

---

## 🗄️ Estrutura de Dados em localStorage

### `usersDB`
```json
{
  "bp410794@gmail.com": { "password": "admin123", "role": "admin" },
  "user@gmail.com": { "password": "user123", "role": "user" },
  "novo@email.com": { "password": "senha123", "role": "user" }
}
```

### `currentUser`
```json
{
  "email": "usuario@email.com",
  "role": "admin"
}
```

### `pendingVerifications`
```json
{
  "novo@email.com": {
    "password": "senha123",
    "role": "user",
    "code": "654321",
    "createdAt": 1712072400000
  }
}
```

### `logs`
```json
[
  {
    "timestamp": "01/04/2026 14:30:45",
    "action": "Login Local",
    "details": "Usuário: bp410794@gmail.com"
  },
  {
    "timestamp": "01/04/2026 14:31:20",
    "action": "Cadastro",
    "details": "Novo usuário: new@email.com"
  }
]
```

---

## 👤 Usuários Padrão

| Email | Senha | Papel |
|-------|-------|-------|
| `bp410794@gmail.com` | `admin123` | admin |
| `user@gmail.com` | `user123` | user |

---

## 🎮 Como Usar

1. **Abrir arquivo:**
   ```bash
   # Via Live Server no VS Code ou
   python -m http.server 8000
   ```
   Acessar: `http://localhost:8000`

2. **Cadastrar novo usuário:**
   - Clique em "Cadastrar"
   - Preencha email (válido), senha e confirmação
   - Código aparecerá no status da página
   - Copie e cole no campo de verificação
   - Confirme para finalizar

3. **Fazer login:**
   - Email: `nuevo@email.com` (por ex., do cadastro)
   - Senha: a mesma do cadastro
   - Clique "Entrar"

4. **Acessar Admin (como bp410794@gmail.com):**
   - Fazer login com `bp410794@gmail.com` / `admin123`
   - Clique em "Acessar Área Admin"
   - Gerenciar usuários, alterar papéis, remover usuários
   - Visualizar Logs

5. **Logout:**
   - Clique "Sair" em qualquer tela de usuário/admin
   - Volta ao login

---

## 🧪 Testes Realizados

✅ Login local com validação  
✅ Login Google (integrado)  
✅ Registro com código de verificação  
✅ Expiração de código (15 min)  
✅ Reenvio de código  
✅ Alteração de papel (admin)  
✅ Remoção de usuário (admin)  
✅ Acesso negado (usuário comum → admin)  
✅ Logs de auditoria  
✅ Persistência de sessão  
✅ Mensagens de status inline  
✅ Normalização de emails  

---

## 📝 Notas Técnicas

### Segurança
- **Em Produção:**
  - Usar HTTPS
  - Hash de senhas (bcrypt/argon2)
  - Backend seguro com sessões/JWT
  - SMTP real para envio de código por email
  - Rate limiting
  - CSRF protection

- **Atual (Protótipo):**
  - Senhas em plaintext (localStorage)
  - Armazenamento local apenas (browser)
  - Validação de email via API externa
  - Código exibido na UI (para testes)

### Performance
- Sem dependências externas (exceto Google GSI)
- localStorage é rápido e instantâneo
- Renderização dinâmica com vanilla JS
- Sem framework overhead

### Compatibilidade
- Chrome/Edge/Firefox/Safari (ES6+)
- Responsivo em mobile/tablet/desktop
- Testado em navegadores modernos

---

## 🚀 Próximos Passos (Opcional)

1. Implementar backend (Node.js/Express, Django, etc.)
2. Banco de dados real (PostgreSQL, MongoDB)
3. Envio real de email (SMTP)
4. Hash de senhas + JWT
5. Two-Factor Authentication (2FA)
6. Social login adicional (GitHub, Facebook)
7. Testes automatizados (Jest/Cypress)
8. Build bundle (Webpack/Vite)
9. Containerização (Docker)
10. Deployment (Heroku, AWS, Vercel)

---

## 📞 Contato / Suporte

**Desenvolvedor:** Brayan Pereira da Silva  
**RA:** 2023100832  
**Email:** bp410794@gmail.com

---

**Last Updated:** Abril 2026  
**Status:** ✅ Completo e Funcional
