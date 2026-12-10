"use client";

import { useState } from "react";
import {
  ArrowUp, BookOpen, FileText, GraduationCap, Menu, Plus,
  Settings2, Sparkles
} from "lucide-react";

type Message = { role: "assistant" | "user"; text: string };

const suggestions = [
  { icon: BookOpen, title: "Решить домашнее задание", detail: "Разобрать задачу по шагам" },
  { icon: FileText, title: "Работа с документом", detail: "Загрузка документов — следующий этап" },
  { icon: GraduationCap, title: "Объяснить тему", detail: "Понятно и без лишней теории" }
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage() {
    const text = prompt.trim();
    if (!text || loading) return;

    const history: Message[] = [...messages, { role: "user", text }];
    setMessages(history);
    setPrompt("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((message) => ({
            role: message.role,
            content: message.text
          }))
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Не удалось получить ответ.");
      }

      setMessages([...history, { role: "assistant", text: data.reply }]);
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Произошла ошибка.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <aside className={sidebarOpen ? "sidebar" : "sidebar collapsed"}>
        <div className="brand"><div className="brand-mark"><Sparkles size={18} /></div><span>StudyAgent</span></div>
        <button className="new-chat" onClick={() => { setMessages([]); setError(""); setPrompt(""); }}><Plus size={17} /> Новый чат</button>
        <div className="side-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <button className="side-link active"><BookOpen size={17} /> Домашние задания</button>
        <button className="side-link"><FileText size={17} /> Мои документы</button>
        <div className="side-bottom">
          <div className="profile"><div className="avatar">S</div><div><strong>Мой аккаунт</strong><small>Учебный профиль</small></div><Settings2 size={17} /></div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Открыть меню" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={19} /></button>
          <div className="crumb">StudyAgent <span>/</span> Новый чат</div>
          <div className="status"><span className="status-dot" /> Учебный помощник</div>
        </header>

        <div className="conversation">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon"><Sparkles size={25} /></div>
              <p className="eyebrow">ТВОЙ УЧЕБНЫЙ ПОМОЩНИК</p>
              <h1>С чего начнём?</h1>
              <p className="welcome-copy">Пришли задание или напиши, что нужно разобрать. StudyAgent поможет решить и объяснить.</p>
              <div className="suggestion-grid">
                {suggestions.map((item) => {
                  const Icon = item.icon;
                  return <button className="suggestion" key={item.title} onClick={() => setPrompt(item.title + ". ")}>
                    <span className="suggestion-icon"><Icon size={19} /></span>
                    <span><strong>{item.title}</strong><small>{item.detail}</small></span>
                  </button>;
                })}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message, index) => <div className={"message " + message.role} key={index}>
                <div className="message-avatar">{message.role === "assistant" ? <Sparkles size={16} /> : "S"}</div>
                <div className="message-body"><span className="message-author">{message.role === "assistant" ? "StudyAgent" : "Вы"}</span><p>{message.text}</p></div>
              </div>)}
              {loading && <div className="message assistant"><div className="message-avatar"><Sparkles size={16} /></div><div className="message-body"><span className="message-author">StudyAgent</span><p>Думаю над ответом…</p></div></div>}
              <div aria-live="polite" />
            </div>
          )}
        </div>

        <div className="composer-wrap">
          {error && <p role="alert" style={{ color: "#b42318", fontSize: 12, margin: "0 0 10px" }}>{error}</p>}
          <div className="composer">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendMessage(); } }}
              placeholder="Напиши задание или задай вопрос..."
              rows={2}
              disabled={loading}
            />
            <div className="composer-footer">
              <div className="composer-tools">
                <span className="file-hint">Прикрепление PDF, Word и Excel добавим следующим этапом</span>
              </div>
              <button className="send-button" onClick={() => void sendMessage()} disabled={!prompt.trim() || loading} aria-label="Отправить"><ArrowUp size={19} /></button>
            </div>
          </div>
          <p className="disclaimer">StudyAgent может ошибаться. Проверяй важные ответы и решения.</p>
        </div>
      </section>
    </main>
  );
}
