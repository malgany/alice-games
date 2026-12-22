# Macaco das Frutas

Joguinho infantil controlado pelo corpo, usando a câmera. Pegue as frutas, jogue para o macaco e pule para chover mais.

**Jogar:** https://malgany.github.io/macaco-das-frutas/

- Funciona no navegador e pode ser instalado no celular (PWA).
- A leitura do corpo é feita no próprio aparelho. A imagem da câmera não é enviada para lugar nenhum.
- **Jogar na TV:** o botão de transmitir abre o jogo na TV pelo Google Cast, usando o receptor público DashCast. O celular vira a câmera e manda só os pontos do corpo, por WebRTC. O servidor público do PeerJS é usado para os dois aparelhos se encontrarem.
- `lib/` contém o PeerJS 1.5.5 (licença MIT) e o MediaPipe Tasks Vision 0.10.14 e o modelo Pose Landmarker Lite, do Google (licença Apache 2.0).
