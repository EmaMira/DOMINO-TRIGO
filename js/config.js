/* Configurações da partida e do Firebase. */

const TURN_DURATION = 45;   // segundos por vez
const MAX_CHANCES = 3;      // erros permitidos por vez

const POINTS = {
  hit: 100,        // encaixe certo (mais os segundos que sobraram)
  error: 20,       // descontado a cada encaixe errado
  win: 200,        // bônus para quem zera a mão
  botHit: 115      // pontos fixos do bot por encaixe
};

const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "domino-trigonometria.firebaseapp.com",
  databaseURL: "https://domino-trigonometria-default-rtdb.firebaseio.com",
  projectId: "domino-trigonometria",
  storageBucket: "domino-trigonometria.firebasestorage.app",
  messagingSenderId: "SEU_SENDER_ID",
  appId: "SEU_APP_ID"
};
