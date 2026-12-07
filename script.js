
const API_URL =
"https://chatfriend-backend.onrender.com/api/chat";

const micButton = document.getElementById("micButton");
const stopButton = document.getElementById("stopButton");
const statusText = document.getElementById("status");
const messages = document.getElementById("messages");

const SpeechRecognition =
window.SpeechRecognition ||
window.webkitSpeechRecognition;

let recognition;
let listening = false;

function addMessage(text, type) {
  const message = document.createElement("div");
  message.className = "message " + type;
  message.textContent = text;
  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    statusText.textContent =
      "La synthèse vocale n'est pas disponible.";
    return;
  }

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "fr-FR";
  speech.rate = 1;

  speech.onstart = () => {
    statusText.textContent = "ChatFriend IA parle...";
  };

  speech.onend = () => {
    statusText.textContent = "ChatFriend IA est prêt !";
  };

  window.speechSynthesis.speak(speech);
}

async function askAI(text) {
  addMessage(text, "user");

  statusText.textContent = "ChatFriend IA réfléchit...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Erreur du serveur");
    }

    const reply =
      data.reply || "Je n'ai pas reçu de réponse.";

    addMessage(reply, "ai");
    speak(reply);

  } catch (error) {
    console.error(error);

    const errorMessage =
      "Je n'arrive pas à contacter le serveur. Réessaie plus tard.";

    addMessage(errorMessage, "ai");
    statusText.textContent = "Problème de connexion.";
  }
}

if (SpeechRecognition) {

  recognition = new SpeechRecognition();

  recognition.lang = "fr-FR";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    listening = true;
    micButton.classList.add("listening");
    micButton.textContent = "🔴 Écoute...";
    statusText.textContent = "Je t'écoute...";
  };

  recognition.onresult = (event) => {
    const transcript =
      event.results[0][0].transcript;

    askAI(transcript);
  };

  recognition.onerror = (event) => {
    statusText.textContent =
      "Erreur microphone : " + event.error;
  };

  recognition.onend = () => {
    listening = false;
    micButton.classList.remove("listening");
    micButton.textContent = "🎤 Parler";
  };

  micButton.addEventListener("click", () => {
    window.speechSynthesis.cancel();

    try {
      recognition.start();
    } catch (error) {
      statusText.textContent =
        "Le microphone est déjà actif.";
    }
  });

  stopButton.addEventListener("click", () => {
    recognition.stop();
    window.speechSynthesis.cancel();
    statusText.textContent = "Conversation arrêtée.";
  });

} else {

  micButton.disabled = true;
  micButton.textContent = "Microphone indisponible";

  statusText.textContent =
    "Utilise un navigateur compatible avec la reconnaissance vocale.";
}
