# Atualização do servidor de produção

Processo usado para publicar uma nova versão do LogFlow. Para instalar um
servidor do zero, veja `DEPLOY_WINDOWS_SERVER_2019.md`.

O push no GitHub **não** atualiza o servidor sozinho: é preciso executar os
passos abaixo no servidor.

| Item    | Valor                                                |
| ------- | ---------------------------------------------------- |
| Acesso  | RDP e, em seguida, terminal `logflow@logflow-docker` |
| Pasta   | `~/antigravity` (clone do GitHub, branch `master`)   |
| Sistema | `https://10.90.10.245`                               |

## 1. Na máquina de desenvolvimento

1. Atualize `APP_VERSION` e o histórico em `frontend/src/lib/changelog.ts`.
2. Confira o build (`npm run build`) em `frontend` e/ou `backend`.
3. Faça o commit (Conventional Commits) e envie:

```bash
git push origin master
```

## 2. No servidor: baixar o código

Anote o commit atual (será usado se for preciso voltar) e atualize:

```bash
cd ~/antigravity
git log --oneline -1
git pull --ff-only origin master
```

Se o `git pull` falhar, pare e verifique `git status` antes de continuar.

## 3. No servidor: reconstruir

Prefira um horário de pouco uso: o backend pode reiniciar mesmo quando só o
frontend é atualizado.

**Só frontend:**

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build frontend
```

**Só backend:**

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build backend
```

**Frontend e backend:**

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build backend frontend
```

Se houver pasta nova em `backend/prisma/migrations`, faça backup do banco
**antes** de reconstruir o backend. A migration é aplicada automaticamente
quando o backend inicia (`prisma migrate deploy`).

## 4. Conferir

```bash
git log --oneline -1
docker compose -f docker-compose.prod.yml --env-file .env.production ps
docker compose -f docker-compose.prod.yml --env-file .env.production logs backend --tail 50
```

Abra o sistema, pressione Ctrl+F5 e confira o número da versão.

## 5. Voltar à versão anterior

Para uma atualização só de frontend, use o commit anotado no passo 2:

```bash
git checkout <commit-anterior> -- frontend
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build frontend
```

Antes do próximo `git pull`, desfaça a modificação local:

```bash
git checkout HEAD -- frontend
```

Se a atualização incluiu migration, não volte o backend sem avaliar o banco:
voltar o código não desfaz a migration.
