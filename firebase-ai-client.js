import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { initializeAppCheck, ReCaptchaV3Provider } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app-check.js";
import { getAI, getGenerativeModel, GoogleAIBackend, ResponseModality } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-ai.js";

const firebaseConfig = {
  projectId: "resizer-omega",
  appId: "1:124084997095:web:0cc810d2bc3ba9f2ce8b42",
  storageBucket: "resizer-omega.firebasestorage.app",
  apiKey: "AIzaSyCqxsAXu1DxoOucQG_DIU3oYiBp_7bqxkY",
  authDomain: "resizer-omega.firebaseapp.com",
  messagingSenderId: "124084997095"
};

// Optional: paste your reCAPTCHA v3 site key here once App Check is enabled in Firebase Console
const RECAPTCHA_SITE_KEY = "";
const AI_LOGIC_CONSOLE_URL = "https://console.firebase.google.com/project/resizer-omega/ailogic";
const IMAGE_MODELS = ["gemini-3.1-flash-image", "gemini-3.1-flash-lite-image"];

const app = initializeApp(firebaseConfig);

if (RECAPTCHA_SITE_KEY) {
  initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider(RECAPTCHA_SITE_KEY),
    isTokenAutoRefreshEnabled: true
  });
}

const ai = getAI(app, { backend: new GoogleAIBackend() });

export async function analyzeImageWithGemini({ base64, mimeType, lang = "fr" }) {
  const prompt = lang === "en"
    ? "Describe this image concisely in 2 short sentences, identify the main subject, and list 5 useful keywords separated by commas."
    : "Decris cette image de facon concise en 2 phrases courtes, identifie le sujet principal et liste 5 mots-cles utiles separes par des virgules.";

  const model = getGenerativeModel(ai, { model: "gemini-2.5-flash" });
  const result = await model.generateContent([
    { inlineData: { data: base64, mimeType: mimeType || "image/png" } },
    { text: prompt }
  ]);
  return result.response.text();
}

export async function editImageWithGemini({ base64, mimeType, prompt }) {
  let lastError = null;
  for (const modelName of IMAGE_MODELS) {
    try {
      const model = getGenerativeModel(ai, {
        model: modelName,
        generationConfig: {
          responseModalities: [ResponseModality.TEXT, ResponseModality.IMAGE]
        }
      });

      const result = await model.generateContent([
        { inlineData: { data: base64, mimeType: mimeType || "image/png" } },
        { text: prompt }
      ]);

      const parts = typeof result.response.inlineDataParts === "function"
        ? result.response.inlineDataParts()
        : [];

      if (parts && parts.length > 0) {
        const part = parts[0];
        const data = part.inlineData ? part.inlineData.data : part.data;
        const outMime = (part.inlineData ? part.inlineData.mimeType : part.mimeType) || "image/png";
        if (data) {
          return { data, mimeType: outMime, modelUsed: modelName };
        }
      }

      const fallbackText = typeof result.response.text === "function" ? result.response.text() : "";
      lastError = new Error(fallbackText || "No image returned by Gemini model.");
    } catch (err) {
      lastError = err;
      const msg = String((err && err.message) || err).toLowerCase();
      // Do not retry other models for auth/API/billing errors
      if (
        msg.includes("not enabled") ||
        msg.includes("billing") ||
        msg.includes("blaze") ||
        msg.includes("permission") ||
        msg.includes("app check") ||
        msg.includes("403")
      ) {
        throw err;
      }
    }
  }
  throw lastError || new Error("Gemini image generation failed.");
}

export function formatFirebaseAiError(err, lang = "fr") {
  const raw = String((err && err.message) || err || "");
  const low = raw.toLowerCase();
  const isEn = lang === "en";

  if (low.includes("api has not been used") || low.includes("not enabled") || low.includes("service_disabled") || low.includes("firebasevertexai") || low.includes("firebaseai")) {
    return {
      message: isEn
        ? "Firebase AI Logic is not enabled yet on project resizer-omega. Open the Firebase Console, enable Gemini Developer API, then retry."
        : "Firebase AI Logic n'est pas encore active sur le projet resizer-omega. Ouvrez la console Firebase, activez Gemini Developer API, puis reessayez.",
      consoleUrl: AI_LOGIC_CONSOLE_URL
    };
  }
  if (low.includes("billing") || low.includes("blaze") || low.includes("upgrade") || low.includes("plan")) {
    return {
      message: isEn
        ? "Gemini image generation requires the Firebase Blaze plan. Free text/image analysis still works on the Spark plan."
        : "La generation/retouche d'image Gemini necessite le plan Firebase Blaze. L'analyse d'image reste disponible sur le plan gratuit Spark.",
      consoleUrl: AI_LOGIC_CONSOLE_URL
    };
  }
  if (low.includes("app check") || low.includes("attestation")) {
    return {
      message: isEn
        ? "App Check rejected this request. Add your reCAPTCHA v3 site key in firebase-ai-client.js or allow this domain in Firebase App Check."
        : "App Check a bloque cette requete. Ajoutez votre cle reCAPTCHA v3 dans firebase-ai-client.js ou autorisez ce domaine dans Firebase App Check.",
      consoleUrl: "https://console.firebase.google.com/project/resizer-omega/appcheck"
    };
  }
  if (low.includes("429") || low.includes("quota") || low.includes("resource_exhausted")) {
    return {
      message: isEn
        ? "Gemini quota or rate limit reached. Wait a moment and try again."
        : "Quota ou limite de requetes Gemini atteinte. Patientez un instant puis reessayez.",
      consoleUrl: AI_LOGIC_CONSOLE_URL
    };
  }
  if (low.includes("403") || low.includes("permission") || low.includes("forbidden")) {
    return {
      message: isEn
        ? "Access denied by Firebase AI Logic. Verify that AI Logic (Gemini Developer API) is enabled for resizer-omega."
        : "Acces refuse par Firebase AI Logic. Verifiez que AI Logic (Gemini Developer API) est active sur resizer-omega.",
      consoleUrl: AI_LOGIC_CONSOLE_URL
    };
  }

  return {
    message: raw || (isEn ? "Unexpected Gemini error." : "Erreur Gemini inattendue."),
    consoleUrl: AI_LOGIC_CONSOLE_URL
  };
}

window.FirebaseAIStudio = {
  projectId: firebaseConfig.projectId,
  consoleUrl: AI_LOGIC_CONSOLE_URL,
  analyzeImageWithGemini,
  editImageWithGemini,
  formatFirebaseAiError
};
