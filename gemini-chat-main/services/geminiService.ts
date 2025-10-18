import { GoogleGenAI, Chat } from "@google/genai";

const apiKey = process.env.API_KEY;
if (!apiKey) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey });

// We maintain a single chat instance to preserve conversation history
const chat: Chat = ai.chats.create({
  model: 'gemini-2.5-flash',
  config: {
    systemInstruction: 'You are a helpful and friendly AI assistant. Format your responses using markdown. Use headings, lists, bold, italics, and code blocks where appropriate.',
  },
});

export async function* streamChatResponse(message: string): AsyncGenerator<string> {
  try {
    const result = await chat.sendMessageStream({ message });
    for await (const chunk of result) {
      yield chunk.text;
    }
  } catch (error) {
    console.error("Error in streamChatResponse:", error);
    yield "An error occurred while communicating with the AI. Please check the console for details.";
  }
}