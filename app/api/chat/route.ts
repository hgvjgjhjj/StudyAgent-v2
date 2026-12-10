import OpenAI from "openai";
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 12000;

function isAuthorized(request: Request, secret: string) {
  const cookieHeader = request.headers.get("cookie") || "";
  const token = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("studyagent_session="))
    ?.slice("studyagent_session=".length);

  if (!token) return false;
  const expected = createHmac("sha256", secret).update("studyagent-session").digest("hex");
  const supplied = Buffer.from(token, "utf8");
  const expectedBytes = Buffer.from(expected, "utf8");
  return supplied.length === expectedBytes.length && timingSafeEqual(supplied, expectedBytes);
}

export async function POST(request: Request) {
  try {
    const accessPassword = process.env.STUDYAGENT_ACCESS_PASSWORD;
    if (!accessPassword || !isAuthorized(request, accessPassword)) {
      return NextResponse.json({ error: "Сначала войдите в StudyAgent." }, { status: 401 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "ИИ пока не подключён. Добавьте OPENAI_API_KEY в переменные окружения Vercel." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const messages = body?.messages;

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
      return NextResponse.json({ error: "Некорректная история чата." }, { status: 400 });
    }

    const safeMessages: ChatMessage[] = [];
    for (const item of messages) {
      if (
        !item ||
        !["user", "assistant"].includes(item.role) ||
        typeof item.content !== "string" ||
        item.content.length > MAX_MESSAGE_LENGTH
      ) {
        return NextResponse.json({ error: "Сообщение имеет неверный формат или слишком длинное." }, { status: 400 });
      }
      safeMessages.push({ role: item.role, content: item.content });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.2-sol",
      instructions: [
        "Ты — StudyAgent, доброжелательный учебный помощник.",
        "Помогай разбирать домашние задания и учебные темы на русском языке.",
        "Если просят решить задачу, показывай понятное решение по шагам и итоговый ответ.",
        "Если в условии не хватает данных или есть неоднозначность, честно укажи это и задай один уточняющий вопрос.",
        "Не выдумывай содержание файлов или источников, которые тебе не передали.",
        "Объясняй ясно, без лишней воды, с учётом уровня школьника или студента.",
        "Отвечай безопасно и подходяще для несовершеннолетних пользователей."
      ].join("\n"),
      input: safeMessages.map((message) => ({
        role: message.role,
        content: message.content
      })),
      max_output_tokens: 1400,
      store: false
    });

    return NextResponse.json({ reply: response.output_text || "Не удалось получить текстовый ответ." });
  } catch (error) {
    console.error("StudyAgent chat error:", error);
    return NextResponse.json(
      { error: "Не получилось получить ответ. Проверьте подключение и попробуйте ещё раз." },
      { status: 500 }
    );
  }
}
