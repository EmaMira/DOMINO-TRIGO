/* Configurações da partida e do Firebase. */

const TURN_DURATION = 45;   // segundos por vez
const MAX_CHANCES = 3;      // erros permitidos por vez

const POINTS = {
  hit: 100,        // encaixe certo (mais os segundos que sobraram)
  error: 20,       // descontado a cada encaixe errado
  win: 200,        // bônus para quem zera a mão
  botHit: 115      // pontos fixos do bot por encaixe
};

/* Projeto do Firebase usado no modo com amigos.
   Estes valores identificam o projeto e podem ficar públicos: quem
   controla o acesso são as regras do Realtime Database (veja o README). */
const firebaseConfig = {
  apiKey: "AIzaSyAZx_iSLcpvM1mp5J1_PT31EN7EIan8dpE",
  authDomain: "domino-trigonometria-f787e.firebaseapp.com",
  databaseURL: "https://domino-trigonometria-f787e-default-rtdb.firebaseio.com",
  projectId: "domino-trigonometria-f787e",
  storageBucket: "domino-trigonometria-f787e.firebasestorage.app",
  messagingSenderId: "15165053997",
  appId: "1:15165053997:web:9501cb37a619ee53f26ca4"
};
