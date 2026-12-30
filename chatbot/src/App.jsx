import { useState, useEffect, useRef } from "react";
import "./App.css";

// =====================================================
// CCEC AI TECHNICAL ASSISTANT
// VERSION 2.0 - SMART INTENT RECOGNITION
// =====================================================

// ---------------------
// DEFAULT MESSAGES
// ---------------------

const FALLBACK =
  "Hi! Ajit is currently developing this AI Technical Assistant. Please wait until it is fully completed. Thank you for your patience!";

const WELCOME =
  "Hello! I'm your CCEC AI Technical Assistant. How can I help you today?";

const CHANGE_DELIVERY_ESCALATION =
  "Please raise a form on my help regarding this issue under CMS";

// ---------------------
// KNOWLEDGE BASE
// ---------------------

const knowledgeBase = {
  changeDelivery: {
    title: "Change Delivery Confirmed Incorrectly",
    answer: `We understand the issue, and as the change delivery is confirmed twice.

You're requested to declare the main safe, accept the difference and continue.

Please request that this can be corrected by raising and completing the Cash Reports Correction Form on My Help.

Below is the path how to raise a form on Tesco Help:

My Help > Request Help > Cash, banking and lottery > Report a change delivery short/over.

The relevant team will be able to investigate the issue and provide the necessary support.

Should you require any further assistance, please do not hesitate to contact us.`,
  },

  recruitment: {
    title: "RTW / Recruitment Hub",
    answer: `We have reviewed your query regarding the issue.

For Tesco colleague - Advise to please reach out to Colleague Help team for these issues.

Submit a request – Tesco Colleague Help.

Kindly take note that if you are a Tesco colleague, please submit your request via My Help > Colleague Help using this link:

https://colleague-help.ourtesco.com/

For non-Tesco colleague, follow the below:

Contact online recruitment team.

Email: Resourcing.team@tesco.com`,
  },

  clickLearn: {
    title: "Click & Learn / Learning at Tesco",
    answer: `The Click & Learn / Learning at Tesco Platform is supported directly by the Learning & Capability team so they are best placed to deal with any training queries and transaction requests.

Please complete the relevant form and submit it. This will connect you directly to the Learning & Capability Transaction team.

Form to access the Click & Learn Query Request:

Submit a request – Tesco Colleague Help (ourtesco.com)

The Learning & Capability team has created helpful Colleague Help guides covering joiners, leavers, duplicate records, legal refreshers, and more.

For UK Colleagues:
- Click and Learn: e-learning for Stores, Distribution and Fulfilment colleagues
- Learning at Tesco Platform: UK Office Colleagues

For ROI Colleagues:
- Click and Learn: e-learning for ROI colleagues

For Tesco Bank Colleagues:
- Learning at Tesco Bank: Introduction`,
  },

  riskproof: {
    title: "Riskproof",
    answer: `We understand that you have an issue with Riskproof.

For store Riskproof access queries or for a change of store (including One Stop), raise a help ticket.

Select:
Channels Audit > Audit System Access > Riskproof

To raise an appeal ticket, select:
Channels Audit > Appeal

Reference:
https://www.ourtesco.com/help/articles/13586534846354`,
  },

  qchat: {
    title: "Q Chat / Communication Centre",
    answer: `For any issues with Q Chat, please raise the appropriate form on Tesco Help to get the issue resolved.

Follow this path:

My Help > Request Help > Request or Update Something > Software and Apps > Communication Center/Q Chat`,
  },

  oneLogin: {
    title: "One Login / MFA / Account Recovery",
    answer: `Any issues related to One Login must follow the store procedure, as we do not have access to check, assist, or provide access.

Please enter the colleague's EMP ID in the Account Management and Recovery application, prefixing it with IE, and create an account or reset the password.

Solution:

New/Existing users can create or reset their recovery PIN directly. This takes less than 60 seconds.

Change your password or MFA factor anytime:

https://www.ourtesco.com/help/account

Please refer to the My Help article for further assistance.

Note:

You can change your password or MFA sign-in factor anytime.

If you've forgotten your password and cannot receive MFA sign-in codes, use your account recovery PIN in ASR.

If setting or resetting the password is not working, advise the store to submit the "Form escalation and access queries" form on Communication Centre under "Access & Account Management".

We understand the store's frustration. However, apologies, we do not have access to check this from our end as it is a colleague account-related issue.

Please check the My Help self-help article for the latest support guidance.

If all steps have been completed and the issue remains unresolved, contact the store manager to escalate the issue to the Access Management team or raise ATC.`,
  },

  addChangeSystem: {
    title: "Add Change - System Error",
    answer: `As per your update, the add change has been completed from your end. We have verified the same in the system.

Could you please proceed with declaring the Main Safe using the physical cash amount and accept the difference accordingly?

Please note that this may be reflected as a compensating difference, with the Main Safe showing an overage and the till showing a shortage.`,
  },

  addChangeStore: {
    title: "Add Change - Store Error",
    answer: `Requesting you to declare the Main Safe with the physical amount and accept the difference, as the till has not communicated the add change amount to CMS.`,
  },

  argus: {
    title: "Argus Biometric",
    answer: `For issues related to Argus biometric devices, please contact the Maintenance team for further assistance.`,
  },

  traka: {
    title: "Traka Biometric",
    answer: `For issues related to Traka biometric devices, please send an email to:

biometrics@tesco.com`,
  },
};

// ---------------------
// TEXT NORMALIZATION
// ---------------------

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsAny(text, phrases) {
  return phrases.some((phrase) =>
    text.includes(normalize(phrase))
  );
}

function hasWord(text, word) {
  return text.split(" ").includes(word);
}

// ---------------------
// RESPONSE HELPERS
// ---------------------

function createResponse(
  text,
  source = null,
  nextStep = null,
  topic = null
) {
  return { text, source, nextStep, topic };
}

function answerFromKB(key) {
  const item = knowledgeBase[key];

  return createResponse(
    item.answer,
    item.title,
    null,
    key
  );
}

// ---------------------
// INTENT DEFINITIONS
// ---------------------

const intents = [
  {
    name: "changeDelivery",
    phrases: [
      "change run",
      "change delivery",
      "changerun",
      "change confirmed twice",
      "delivery confirmed twice",
      "wrong change confirmation",
      "incorrect change confirmation",
      "confirmed change wrongly",
      "change run issue",
      "change run problem",
      "change delivery error",
      "change run failed",
      "change run difference",
      "change delivery mistake",
    ],
    keywords: [
      "changerun",
      "delivery",
    ],
  },

  {
    name: "recruitment",
    phrases: [
      "rtw",
      "recruitment hub",
      "recruitment portal",
      "recruitment system",
      "hiring portal",
      "right to work",
      "recruitment access",
      "recruitment not working",
      "unable to access recruitment",
    ],
    keywords: [
      "recruitment",
      "rtw",
    ],
  },

  {
    name: "clickLearn",
    phrases: [
      "click and learn",
      "click learn",
      "click n learn",
      "learning at tesco",
      "learning platform",
      "e learning",
      "training portal",
      "training platform",
      "training course issue",
    ],
    keywords: [
      "learning",
      "training",
    ],
  },

  {
    name: "riskproof",
    phrases: [
      "riskproof",
      "risk proof",
      "riskproof access",
      "risk proof issue",
      "riskproof not working",
    ],
    keywords: [
      "riskproof",
    ],
  },

  {
    name: "qchat",
    phrases: [
      "q chat",
      "qchat",
      "comm chat",
      "communication chat",
      "communication centre",
      "communication center",
      "communication chat not working",
    ],
    keywords: [
      "qchat",
      "commchat",
    ],
  },

  {
    name: "oneLogin",
    phrases: [
      "one login",
      "onelogin",
      "mfa",
      "multi factor authentication",
      "account recovery",
      "recovery pin",
      "login verification code",
      "authentication code",
      "tesco account",
      "unable to access tesco account",
      "forgot password",
      "reset password",
      "account setup",
    ],
    keywords: [
      "mfa",
      "onelogin",
      "authentication",
    ],
  },

  {
    name: "addChange",
    phrases: [
      "add change",
      "addchange",
      "adding change",
      "till difference after change",
      "change added to till",
      "till shortage after change",
      "add change not registered",
      "add change system error",
      "add change store error",
    ],
    keywords: [
      "addchange",
    ],
  },

  {
    name: "biometric",
    phrases: [
      "biometric",
      "biometrics",
      "fingerprint machine",
      "fingerprint scanner",
      "fingerprint not working",
      "argus",
      "traka",
    ],
    keywords: [
      "biometric",
      "fingerprint",
      "argus",
      "traka",
    ],
  },
];

// ---------------------
// INTENT DETECTION
// ---------------------

function detectIntent(question) {
  const query = normalize(question);

  let bestIntent = null;
  let highestScore = 0;

  for (const intent of intents) {
    let score = 0;

    for (const phrase of intent.phrases) {
      if (query.includes(normalize(phrase))) {
        score += 5;
      }
    }

    for (const keyword of intent.keywords) {
      if (hasWord(query, keyword)) {
        score += 2;
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestIntent = intent.name;
    }
  }

  return highestScore >= 5 ? bestIntent : null;
}

// ---------------------
// NEGATIVE FOLLOW-UP
// ---------------------

function isNotHelpful(query) {
  return containsAny(query, [
    "not helpful",
    "did not work",
    "didnt work",
    "doesnt work",
    "not resolved",
    "still not working",
    "no joy",
    "not fixed",
    "issue still there",
    "same issue",
    "solution not working",
  ]);
}

// ---------------------
// MAIN CHATBOT LOGIC
// ---------------------

function getAnswer(question, context) {
  const query = normalize(question);
  const { pending, topic } = context;

  // 1. Handle Change Run confirmation
  if (pending === "changeDelivery") {
    if (
      containsAny(query, [
        "yes",
        "confirmed twice",
        "confirmed incorrectly",
        "confirmed wrongly",
        "correct",
        "exactly",
        "accidentally confirmed",
      ])
    ) {
      return answerFromKB("changeDelivery");
    }

    if (
      containsAny(query, [
        "no",
        "different issue",
        "not confirmed",
      ])
    ) {
      return createResponse(FALLBACK);
    }

    return createResponse(
      "Could you please confirm whether the change delivery was confirmed incorrectly or twice?",
      null,
      "changeDelivery",
      "changeDelivery"
    );
  }

  // 2. Handle unsuccessful troubleshooting
  if (isNotHelpful(query) && topic) {
    if (topic === "changeDelivery") {
      return createResponse(
        CHANGE_DELIVERY_ESCALATION,
        null,
        null,
        topic
      );
    }

    return createResponse(FALLBACK);
  }

  // 3. Handle Add Change follow-up
  if (pending === "addChange") {
    if (
      containsAny(query, [
        "system error",
        "system issue",
        "technical error",
        "system",
      ])
    ) {
      return answerFromKB("addChangeSystem");
    }

    if (
      containsAny(query, [
        "store error",
        "store mistake",
        "not registered",
        "not communicated",
        "store",
      ])
    ) {
      return answerFromKB("addChangeStore");
    }

    return createResponse(
      "Could you please confirm whether the Add Change issue is due to a System Error or Store Error?",
      null,
      "addChange",
      "addChange"
    );
  }

  // 4. Handle Biometric follow-up
  if (pending === "biometric") {
    if (containsAny(query, ["argus"])) {
      return answerFromKB("argus");
    }

    if (containsAny(query, ["traka"])) {
      return answerFromKB("traka");
    }

    return createResponse(
      "Could you please confirm which biometric system you're experiencing issues with: Argus or Traka?",
      null,
      "biometric",
      "biometric"
    );
  }

  // 5. Detect issue
  const detectedIntent = detectIntent(question);

  if (!detectedIntent) {
    return createResponse(FALLBACK);
  }

  // 6. Change Run
  if (detectedIntent === "changeDelivery") {
    if (
      containsAny(query, [
        "confirmed twice",
        "confirmed incorrectly",
        "confirmed wrongly",
        "wrongly confirmed",
        "incorrect confirmation",
        "accidentally confirmed",
      ])
    ) {
      return answerFromKB("changeDelivery");
    }

    return createResponse(
      "I understand you're experiencing a Change Run issue. Could you please confirm whether the change delivery was confirmed incorrectly or twice?",
      null,
      "changeDelivery",
      "changeDelivery"
    );
  }

  // 7. Add Change
  if (detectedIntent === "addChange") {
    return createResponse(
      "Could you please confirm whether the Add Change issue is due to a System Error or Store Error?",
      null,
      "addChange",
      "addChange"
    );
  }

  // 8. Biometric
  if (detectedIntent === "biometric") {
    return createResponse(
      "Could you please confirm which biometric system you're experiencing issues with: Argus or Traka?",
      null,
      "biometric",
      "biometric"
    );
  }

  // 9. Other knowledge base answers
  return answerFromKB(detectedIntent);
}

// ---------------------
// REACT COMPONENT
// ---------------------

const welcomeMessage = {
  role: "assistant",
  text: WELCOME,
  source: null,
};

export default function App() {
  const [messages, setMessages] = useState([welcomeMessage]);

  const [input, setInput] = useState("");

  const [context, setContext] = useState({
    pending: null,
    topic: null,
  });

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  function sendMessage(event) {
    event.preventDefault();

    const question = input.trim();

    if (!question) return;

    const response = getAnswer(question, context);

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        text: question,
      },
      {
        role: "assistant",
        text: response.text,
        source: response.source,
      },
    ]);

    setContext({
      pending: response.nextStep,
      topic: response.topic,
    });

    setInput("");
  }

  function newChat() {
    setMessages([welcomeMessage]);

    setInput("");

    setContext({
      pending: null,
      topic: null,
    });
  }

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2>CCEC AI</h2>

        <button type="button" onClick={newChat}>
          + New Chat
        </button>

        <div className="sidebar-bottom">
          Technical Support Assistant
          <br />
          <br />
          Version 2.0
          <br />
          Developed by Ajit
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="main">

        <header>
          <h2>CCEC AI Technical Assistant</h2>
          <span>
            Smart Knowledge Base Prototype | Version 2.0
          </span>
        </header>

        {/* MESSAGES */}
        <div className="messages" aria-live="polite">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`message ${message.role}`}
            >
              <div className="bubble">
                <p>{message.text}</p>

                {message.source && (
                  <div className="source">
                    Knowledge Base: {message.source}
                  </div>
                )}
              </div>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* INPUT */}
        <form className="input-area" onSubmit={sendMessage}>
          <input
            type="text"
            placeholder="Ask a technical support question..."
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />

          <button type="submit">
            Send
          </button>
        </form>

      </main>
    </div>
  );
}