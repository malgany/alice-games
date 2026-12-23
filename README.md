# Alice Games

Joguinhos infantis controlados pelo corpo, usando a câmera.

**Abrir:** https://malgany.github.io/alice-games/

- Funciona no navegador e pode ser instalado no celular (PWA).
- A leitura do corpo é feita no próprio aparelho. A imagem da câmera não é enviada para lugar nenhum.
- **Transmitir:** o jogo roda no celular e vai para a TV como vídeo com som (WebRTC), pelo botão do Google Cast. O receptor é o DashCast, público, que abre `tv.html` na TV. O servidor público do PeerJS é usado para os dois aparelhos se encontrarem.

## Pastas

- `comum/`: o que todos os jogos usam (tela, som, câmera, TV) e a personagem da tela inicial, em `comum/alice/`.
- `jogos/`: um jogo por pasta. Para criar outro, faça uma pasta com `jogo.js` e `icone.webp` e acrescente uma linha em `jogos/lista.js`. O jogo só é baixado quando é aberto.
- `lib/`: bibliotecas de terceiros: three.js e PeerJS (MIT), MediaPipe Tasks Vision e Pose Landmarker Lite, do Google (Apache 2.0), fonte Baloo 2 (OFL).
