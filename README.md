# Convite 50 anos do Rigoberto

Direção visual: editorial, preto e dourado, inspirada em convitedeaniversariokawan.vercel.app (faixas, medalha, títulos pesados, lista numerada).
Cena de uso: convidado abre o link pelo WhatsApp, no celular.

## Ajustes
- Horário e prazo de confirmação: topo de `public/app.js`.

Área da família: link "Área da família" no rodapé do convite.

## Ligar o Firebase
1. Em console.firebase.google.com, crie um projeto (plano gratuito).
2. Crie o **Firestore Database** (modo produção, região southamerica-east1).
3. Em Authentication > Método de login, ative **E-mail/senha** e crie o usuário em Users > Add user.
4. Em Configurações do projeto, adicione um app Web e cole o config em `public/firebase-config.js`.
5. Em `firestore.rules`, troque `COLE-O-UID-AQUI` pelo UID desse usuário.
6. Publique:

       npm i -g firebase-tools
       firebase login
       firebase use --add
       firebase deploy

Convite: `https://SEU-PROJETO.web.app` · Lista de presença: `.../lista`

## Testar no computador
    cd public && python -m http.server 8000
