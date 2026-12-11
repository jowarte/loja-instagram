# 💅 Guia de Deploy Independente na Vercel (Sistema de Fidelidade)

Este diretório contém toda a regra de negócio, tipos de dados e componentes visuais do **Sistema de Fidelidade (Carimbos, Cashback e Pontos)** isolados do restante do projeto admin.

Se no futuro você quiser hospedar o Fidelidade em um **aplicativo Next.js separado na Vercel**, siga este passo a passo simples:

---

## 🚀 Passo a Passo para o Deploy Isolado

### 1. Criar um novo projeto Next.js
No terminal, crie uma nova aplicação Next.js limpa:
```bash
npx create-next-app@latest meu-fidelidade-standalone
```
*(Selecione para usar a pasta `src/`, App Router e TypeScript).*

### 2. Copiar a pasta `fidelidade`
Copie esta pasta inteira (`src/fidelidade`) para dentro da pasta `src/` do seu novo projeto:
```
meu-fidelidade-standalone/
└── src/
    └── fidelidade/      <-- Cole esta pasta inteira aqui
```

### 3. Copiar a estrutura do Prisma (Banco de Dados)
Como as Server Actions de fidelidade gravam e leem dados das tabelas `BioLoyaltyProgram`, `BioLoyaltyCustomer` e `BioLoyaltyTransaction`, você precisará inicializar o Prisma no novo projeto:
1. No novo projeto, rode:
   ```bash
   npm install prisma @prisma/client
   npx prisma init
   ```
2. Copie os modelos de fidelidade do seu `schema.prisma` original para o `schema.prisma` do novo projeto.
3. Copie o arquivo client do Prisma (`src/lib/prisma.ts`) para o novo projeto na mesma pasta, ou ajuste o import `import prisma from "@/lib/prisma"` no topo de `actions.ts`.

### 4. Criar as Rotas de Exibição
No novo projeto Next.js standalone, crie as rotas na pasta `src/app/` importando os componentes prontos da pasta isolada:

- **Para o Cliente (`/fidelidade/page.tsx`):**
  ```typescript
  import { getFidelityProgramPublicAction } from "@/fidelidade/actions";
  import FidelidadeClient from "@/fidelidade/components/FidelidadeClient";

  export default async function Page() {
    // Busca as regras do programa. No standalone, você pode fixar o ID ou passar por parâmetro
    const res = await getFidelityProgramPublicAction("SEU_SITE_SLUG_OU_ID");
    return <FidelidadeClient program={res.program} />;
  }
  ```

- **Para a Manicure/Scanner (`/scanner/page.tsx`):**
  ```typescript
  import { getFidelityProgramPublicAction } from "@/fidelidade/actions";
  import ProfessionalScanner from "@/fidelidade/components/ProfessionalScanner";

  export default async function Page() {
    const res = await getFidelityProgramPublicAction("SEU_SITE_SLUG_OU_ID");
    return <ProfessionalScanner program={res.program} />;
  }
  ```

### 5. Configurar Variáveis de Ambiente na Vercel
Ao subir na Vercel, configure a variável de ambiente:
- `DATABASE_URL`: URL de conexão com o banco de dados de produção (PostgreSQL, Supabase, Neon, etc.) para que ambos os aplicativos gravem e leem os mesmos dados de fidelidade.
