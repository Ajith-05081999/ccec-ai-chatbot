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

New or existing users can create or reset their recovery PIN directly. This takes less than 60 seconds.

Change your password or MFA factor anytime:

https://www.ourtesco.com/help/account

If you've forgotten your password and cannot receive MFA sign-in codes, use your account recovery PIN in ASR.

If setting or resetting the password is not working, advise the store to submit the "Form escalation and access queries" form on Communication Centre under "Access & Account Management".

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
    answer:
      "Requesting you to declare the Main Safe with the physical amount and accept the difference, as the till has not communicated the add change amount to CMS.",
  },
  argus: {
    title: "Argus Biometric",
    answer:
      "For issues related to Argus biometric devices, please contact the Maintenance team for further assistance.",
  },
  traka: {
    title: "Traka Biometric",
    answer: `For issues related to Traka biometric devices, please send an email to:

biometrics@tesco.com`,
  },
};

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsAny(text, phrases) {
  return phrases.some((phrase) => text.includes(normalize(phrase)));
}

function createResponse(text, source = null, nextStep = null, topic = null) {
  return { text, source, nextStep, topic };
}

function answerFromKB(key) {
  const item = knowledgeBase[key];
  return createResponse(item.answer, item.title, null, key);
}

function getAnswer(question, context) {
  const query = normalize(question);
  const { pending, topic } = context;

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
    if (containsAny(query, ["no", "different issue", "not confirmed"])) {
      return createResponse(FALLBACK);
    }
    return createResponse(
      "Could you please confirm whether the change delivery was confirmed incorrectly or twice?",
      null,
      "changeDelivery",
      "changeDelivery",
    );
  }

  if (
    containsAny(query, [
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
    ]) &&
    topic
  ) {
    return topic === "changeDelivery"
      ? createResponse(CHANGE_DELIVERY_ESCALATION, null, null, topic)
      : createResponse(FALLBACK);
  }

  if (pending === "addChange") {
    if (containsAny(query, ["system error", "system issue", "technical error", "system"])) {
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
      "addChange",
    );
  }

  if (pending === "biometric") {
    if (query.includes("argus")) return answerFromKB("argus");
    if (query.includes("traka")) return answerFromKB("traka");
    return createResponse(
      "Could you please confirm which biometric system you're experiencing issues with: Argus or Traka?",
      null,
      "biometric",
      "biometric",
    );
  }

  if (containsAny(query, ["change run", "change delivery", "changerun"])) {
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
      "changeDelivery",
    );
  }

  if (containsAny(query, ["add change", "addchange", "adding change"])) {
    return createResponse(
      "Could you please confirm whether the Add Change issue is due to a System Error or Store Error?",
      null,
      "addChange",
      "addChange",
    );
  }

  if (containsAny(query, ["biometric", "fingerprint", "argus", "traka"])) {
    return createResponse(
      "Could you please confirm which biometric system you're experiencing issues with: Argus or Traka?",
      null,
      "biometric",
      "biometric",
    );
  }

  if (containsAny(query, ["recruitment", "rtw", "right to work", "hiring portal"])) {
    return answerFromKB("recruitment");
  }
  if (containsAny(query, ["click and learn", "click learn", "learning", "training"])) {
    return answerFromKB("clickLearn");
  }
  if (containsAny(query, ["riskproof", "risk proof"])) {
    return answerFromKB("riskproof");
  }
  if (containsAny(query, ["q chat", "qchat", "communication centre", "communication center"])) {
    return answerFromKB("qchat");
  }
  if (containsAny(query, ["one login", "onelogin", "mfa", "account recovery", "password"])) {
    return answerFromKB("oneLogin");
  }

  return createResponse(FALLBACK);
}

const welcomeMessage = {
  role: "assistant",
  text: WELCOME,
  source: null,
};

const suggestions = [
  "I'm having a Change Run issue",
  "Recruitment Hub isn't working",
  "I'm facing an MFA issue",
  "My biometric device isn't working",
];

export default function App() {
  const [messages, setMessages] = useState([welcomeMessage]);
  const [input, setInput] = useState("");

  const [context, setContext] = useState({
    pending: null,
    topic: null,
  });

  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem("ccec-theme") !== "light";
    } catch {
      return true;
    }
  });

  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const responseTimer = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        "ccec-theme",
        darkMode ? "dark" : "light"
      );
    } catch {
      // Continue without saved theme preference.
    }
  }, [darkMode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => clearTimeout(responseTimer.current);
  }, []);

  function sendMessage(event, suggestedQuestion = null) {
    if (event) event.preventDefault();

    if (isTyping) return;

    const question = (suggestedQuestion || input).trim();

    if (!question) return;

    const response = getAnswer(question, context);

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        text: question,
      },
    ]);

    setInput("");
    setIsTyping(true);

    responseTimer.current = setTimeout(() => {
      setMessages((previous) => [
        ...previous,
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

      setIsTyping(false);
    }, 650);
  }

  function newChat() {
    clearTimeout(responseTimer.current);

    setMessages([welcomeMessage]);
    setInput("");
    setIsTyping(false);
    setSidebarOpen(false);

    setContext({
      pending: null,
      topic: null,
    });
  }

  const isWelcome = messages.length === 1;

  return (
    <div className={`app ${darkMode ? "dark" : "light"}`}>

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>

        <div className="brand">
          <div className="brand-icon">C</div>

          <div>
            <h2>CCEC AI</h2>
            <span>Technical Assistant</span>
          </div>
        </div>

        <button
          className="new-chat-btn"
          type="button"
          onClick={newChat}
        >
          <span>＋</span>
          New Conversation
        </button>

        <div className="sidebar-section">
          <span className="sidebar-label">WORKSPACE</span>

          <div className="sidebar-item active">
            <span>◉</span>
            Technical Support
          </div>

          <div className="sidebar-item">
            <span>▤</span>
            Knowledge Assistant
          </div>
        </div>

        <div className="sidebar-bottom">

          <div className="status-card">
            <span className="status-dot"></span>

            <div>
              <strong>Prototype Active</strong>
              <small>Knowledge Base V3.0</small>
            </div>
          </div>

          <div className="developer">
            <div className="avatar">A</div>

            <div>
              <strong>Ajit</strong>
              <small>Developer</small>
            </div>
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main">

        {/* HEADER */}
        <header className="topbar">

          <div className="header-left">

            <button
              className="mobile-menu"
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              ☰
            </button>

            <div>
              <h2>CCEC AI Assistant</h2>
              <span>
                Your intelligent technical support companion
              </span>
            </div>

          </div>

          <div className="header-actions">

            <span className="demo-badge">
              ● Demo Mode
            </span>

            <button
              className="theme-toggle"
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={
                darkMode
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                darkMode
                  ? "Switch to Light Mode"
                  : "Switch to Dark Mode"
              }
            >
              {darkMode ? "☀" : "☾"}
            </button>

          </div>
        </header>

        {/* CHAT AREA */}
        <div className="chat-container">

          {isWelcome && (
            <div className="welcome-screen">

              <div className="welcome-logo">✦</div>

              <h1>
                How can I help you
                <br />
                <span>today?</span>
              </h1>

              <p>
                Your technical support companion.
                Ask a question and get guidance
                from our demo knowledge base.
              </p>

              <div className="suggestions">
                {suggestions.map((suggestion, index) => (
                  <button
                    type="button"
                    className="suggestion-card"
                    key={index}
                    onClick={() =>
                      sendMessage(null, suggestion)
                    }
                  >
                    <span className="suggestion-icon">
                      {["↗", "▣", "🔐", "◈"][index]}
                    </span>

                    <span>{suggestion}</span>

                    <span className="suggestion-arrow">→</span>
                  </button>
                ))}
              </div>

            </div>
          )}

          <div className="messages" aria-live="polite">

            {!isWelcome &&
              messages.map((message, index) => (
                <div
                  key={index}
                  className={`message ${message.role}`}
                >

                  {message.role === "assistant" && (
                    <div className="message-avatar">
                      ✦
                    </div>
                  )}

                  <div className="message-content">

                    <div className="message-name">
                      {message.role === "assistant"
                        ? "CCEC AI"
                        : "You"}
                    </div>

                    <div className="bubble">
                      <p>{message.text}</p>

                      {message.source && (
                        <div className="source">
                          <span>▤</span>
                          Knowledge Base: {message.source}
                        </div>
                      )}
                    </div>

                  </div>

                </div>
              ))}

            {isTyping && (
              <div className="message assistant">

                <div className="message-avatar">✦</div>

                <div className="message-content">
                  <div className="message-name">
                    CCEC AI
                  </div>

                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>

              </div>
            )}

            <div ref={messagesEndRef} />

          </div>
        </div>

        {/* INPUT SECTION */}
        <div className="composer-wrapper">

          <form
            className="input-area"
            onSubmit={sendMessage}
          >

            <input
              type="text"
              placeholder="Ask anything about technical support..."
              value={input}
              onChange={(event) =>
                setInput(event.target.value)
              }
              disabled={isTyping}
              aria-label="Technical support question"
            />

            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
            >
              ➤
            </button>

          </form>

          <p className="footer-note">
            CCEC AI is under development.
            Responses are based on a prototype knowledge base.
          </p>

        </div>

      </main>
    </div>
  );
}
