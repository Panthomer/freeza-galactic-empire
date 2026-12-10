# Freeza's Galactic Empire — v13.0 (Multiplayer Online Persistente & PvP Galáctico)

## Novidades da Versão 13.0
- **Login Simples Multiplayer:** entre apenas com **Nome do Líder Supremo + Senha** (sem exigir e-mail). Cada comandante recebe automaticamente uma órbita livre no Universo 1 e salva seu progresso individualmente.
- **Conexão Online Persistente (Firebase Realtime Database):**
  - Clique em **⚙️ Configurar Servidor Online** na tela de login e cole a URL do seu **Firebase Realtime Database** gratuito (ex.: `https://seu-projeto-default-rtdb.firebaseio.com`).
  - Se quiser deixar fixo para todos os jogadores sem precisarem colar a URL, basta preencher `DEFAULT_FIREBASE_DB_URL` na linha 12 do arquivo `js/multiplayer.js` e hospedar gratuitamente no GitHub Pages, Vercel ou Netlify.
- **Interações PvP na Galáxia (Posições 1 a 15):**
  - **🕵️ Espionar Jogadores:** sonda recursos, tropas e nível de defesas da Nave-Mãe ou Colônias de outros comandantes, enviando alerta ao alvo caso seja detectado.
  - **⚔️ Atacar & Saquear (PvP):** envia tropas embarcadas nas **Arcas Imperiais** contra outros comandantes para saquear até 50% dos recursos armazenados e ganhar Reputação.
  - **🏆 Ranking Galáctico Online & 📨 Mensagens Diretas:** acompanhe a pontuação dos comandantes em tempo real, localize suas coordenadas na Galáxia e envie mensagens imperiais.
