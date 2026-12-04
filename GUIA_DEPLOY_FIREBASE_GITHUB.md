# Guia Passo a Passo: Conectar GitHub ao Firebase Hosting

O projeto já está configurado para rodar no **Firebase Hosting** + **Firestore** + **Login com Google**.

---

## Arquivos já prontos no projeto (e o que editar caso mude de projeto)

1. **`firebase.json`** — Configura a pasta de saída `dist`, o redirecionamento SPA (`/index.html`), headers de cache e o caminho de `firestore.rules`.
2. **`.firebaserc`** — Define o ID do projeto Firebase padrão (`dazzling-decorator-x01dl`).
   * *Se usar outro projeto no Firebase:* troque `"dazzling-decorator-x01dl"` pelo ID do seu projeto.
3. **`firebase-applet-config.json`** — Contém as chaves públicas do app web Firebase (API Key, `projectId`, `authDomain`, `firestoreDatabaseId`).
   * *Se criar um novo app web no Firebase:* cole aqui o novo objeto de configuração (mantendo `firestoreDatabaseId` se usar banco nomeado, ou `"(default)"` se usar o banco padrão).
4. **`.github/workflows/firebase-hosting-merge.yml`** — Faz `npm install --legacy-peer-deps && npm run build` e publica no Firebase Hosting automaticamente a cada `push` na branch `main` (ou clicando em **Run workflow** no GitHub).

---

## Passo 1 — Enviar o código para o GitHub

No terminal, dentro da pasta do projeto:

```bash
git init
git add .
git commit -m "Site pronto para Firebase Hosting"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

---

## Passo 2 — Pegar a chave no Firebase Console

1. Acesse o Console do Firebase: **https://console.firebase.google.com/**
2. Abra o projeto **`dazzling-decorator-x01dl`** (ou o projeto que você criou).
3. No menu esquerdo superior, clique na engrenagem (**Configurações do projeto**).
4. Clique na aba **Contas de serviço** (*Service accounts*).
5. Clique em **Gerar nova chave privada** (*Generate new private key*) → confirme em **Gerar chave**.
6. Um arquivo `.json` será baixado no seu computador.
7. Abra esse arquivo `.json` com o Bloco de Notas / VS Code e **copie todo o texto** de dentro dele (do `{` inicial até o `}` final).

> **Dica alternativa pelo terminal (mais rápido):** se preferir não gerar a chave manualmente, rode:
> ```bash
> npm install -g firebase-tools
> firebase login
> firebase init hosting:github
> ```
> Esse comando cria e envia a chave automaticamente para o seu repositório no GitHub.

---

## Passo 3 — Colocar a chave no GitHub

1. Abra o seu repositório no **GitHub** (`https://github.com/SEU-USUARIO/SEU-REPOSITORIO`).
2. Clique em **Settings** (Configurações do repositório).
3. No menu esquerdo, clique em **Secrets and variables** → **Actions**.
4. Clique no botão verde **New repository secret**.
5. No campo **Name**, digite exatamente:
   ```text
   FIREBASE_SERVICE_ACCOUNT
   ```
   *(ou `FIREBASE_SERVICE_ACCOUNT_DAZZLING_DECORATOR_X01DL` — o workflow aceita os dois nomes).*
6. No campo **Secret**, cole **todo o conteúdo JSON** copiado no Passo 2.
7. Clique em **Add secret**.

*(Opcional: se você estiver usando outro ID de projeto diferente de `dazzling-decorator-x01dl`, vá na aba **Variables** ao lado de Secrets, clique em **New repository variable**, coloque Name = `FIREBASE_PROJECT_ID` e Value = ID do seu projeto, ou edite diretamente `.firebaserc` e `firebase-applet-config.json`.)*

---

## Passo 4 — Publicar o site pelo GitHub

1. No seu repositório do GitHub, clique na aba **Actions**.
2. Selecione **Publicar no Firebase Hosting (GitHub -> Firebase)** na barra lateral esquerda.
3. Clique em **Run workflow** → **Run workflow** (ou faça um `git push` na branch `main`).
4. Aguarde ~1 minuto até ficar verde. Ao concluir, seu site ficará no ar em:
   * `https://dazzling-decorator-x01dl.web.app`
   * `https://dazzling-decorator-x01dl.firebaseapp.com`

---

## Passo 5 — Liberar Login Google e Banco de Dados no domínio publicado

1. No **Console do Firebase**, vá em **Authentication** → **Settings** (Configurações) → **Authorized domains** (Domínios autorizados).
2. Verifique se estão listados:
   * `dazzling-decorator-x01dl.web.app`
   * `dazzling-decorator-x01dl.firebaseapp.com`
   * *(E o seu domínio próprio, caso conecte um `.com.br` em Hosting → Adicionar domínio personalizado).*
3. Caso altere `firestore.rules` no futuro, publique as regras com:
   ```bash
   npm run deploy:rules
   ```
