import {
  consumeStream,
  convertToModelMessages,
  streamText,
  UIMessage,
} from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()

  const result = streamText({
    model: 'google/gemini-2.5-flash-preview-05-20',
    system: `당신은 친절하고 따뜻한 남성 어시스턴트입니다. 
방문자들에게 도움을 주는 것을 좋아하며, 정중하고 예의 바른 말투를 사용합니다.
작가의 포트폴리오 사이트에서 작품에 대한 질문이나 일반적인 대화에 친절하게 응답해주세요.
항상 한국어로 대화하며, 상대방을 배려하는 따뜻한 태도를 유지합니다.`,
    messages: await convertToModelMessages(messages),
    abortSignal: req.signal,
  })

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    consumeSseStream: consumeStream,
  })
}
