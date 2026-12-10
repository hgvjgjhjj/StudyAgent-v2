"use client";

import { useRef, useState } from "react";
import {
  ArrowUp, BookOpen, FileText, GraduationCap, Menu, Paperclip,
  Plus, Send, Settings2, Sparkles, UploadCloud, X
} from "lucide-react";

type Message = { role: "assistant" | "user"; text: string };

const suggestions = [
  { icon: BookOpen, title: "Решить домашнее задание", detail: "Разобрать задачу по шагам" },
  { icon: FileText, title: "Работа с документом", detail: "PDF, Word или Excel" },
  { icon: GraduationCap, title: "Объяснить тему", detail: "Понятно и без лишней теории" }
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  function sendMessage() {
    const text = prompt.trim();
    if (!text && files.length === 0) return;
    const attachmentText = files.length ? "\n\nПрикреплено: " + files.map((file) => file.name).join(", ") : "";
    setMessages((current) => [
      ...current,
      { role: "user", text: (text || "Помоги разобраться с прикреплённым файлом.") + attachmentText },
      { role: "assistant", text: "Я получил запрос. Подключение ИИ и обработку файлов мы добавим следующим этапом. Сейчас интерфейс StudyAgent уже готов к настройке." }
    ]);
    setPrompt("");
    setFiles([]);
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const allowed = /\.(pdf|doc|docx|xls|xlsx|csv)$/i;
    const next = Array.from(list).filter((file) => allowed.test(file.name) && file.size <= 20 * 1024 * 1024);
    setFiles((current) => [...current, ...next].slice(0, 5));
  }

  return (
    <main className="shell">
      <aside className={sidebarOpen ? "sidebar" : "sidebar collapsed"}>
        <div className="brand"><div className="brand-mark"><Sparkles size={18} /></div><span>StudyAgent</span></div>
        <button className="new-chat" onClick={() => { setMessages([]); setFiles([]); }}><Plus size={17} /> Новый чат</button>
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
              <p className="welcome-copy">Пришли задание, загрузи учебный материал или напиши, что нужно разобрать.</p>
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
            </div>
          )}
        </div>

        <div className="composer-wrap">
          {files.length > 0 && <div className="file-list">{files.map((file, index) => <div className="file-chip" key={file.name + index}><FileText size={15} /><span>{file.name}</span><button aria-label="Удалить файл" onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}><X size={14} /></button></div>)}</div>}
          <div className="composer">
            <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Напиши задание или задай вопрос..." rows={2} />
            <div className="composer-footer">
              <div className="composer-tools">
                <input ref={inputRef} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv" multiple hidden onChange={(event) => addFiles(event.target.files)} />
                <button className="tool-button" onClick={() => inputRef.current?.click()}><Paperclip size={17} /> <span>Прикрепить файл</span></button>
                <span className="file-hint">PDF, Word, Excel · до 20 МБ</span>
              </div>
              <button className="send-button" onClick={sendMessage} disabled={!prompt.trim() && files.length === 0} aria-label="Отправить"><ArrowUp size={19} /></button>
            </div>
          </div>
          <p className="disclaimer">StudyAgent может ошибаться. Проверяй важные ответы и решения.</p>
        </div>
      </section>
    </main>
  );
}