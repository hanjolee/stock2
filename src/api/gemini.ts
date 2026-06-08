import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Ask Gemini API for stock portfolio consultation using the specified model.
 * @param apiKey User's personal Gemini API key
 * @param portfolioText Summary of current stocks
 * @param userQuestion Specific message or question from the user
 * @param history Previous chat history context (optional)
 */
export async function getInvestmentConsultation(
  apiKey: string,
  portfolioText: string,
  userQuestion: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[] = []
): Promise<string> {
  if (!apiKey) {
    throw new Error('API 키가 입력되지 않았습니다. 설정에서 API 키를 입력해주세요.');
  }

  // Initialize the SDK with the provided API Key
  const genAI = new GoogleGenerativeAI(apiKey);

  // System prompt to provide context to Gemini
  const systemInstruction = `당신은 전문 금융 투자 컨설턴트 및 자산 관리 AI 어시스턴트입니다.
사용자의 현재 주식 포트폴리오 데이터를 바탕으로 맞춤형 분석, 리스크 관리 조언, 섹터 다변화 전략 등을 전문적이고 친절하게 제공해야 합니다.

[사용자의 현재 포트폴리오 상황]
${portfolioText}

[답변 가이드라인]
1. 사용자가 질문할 때 항상 이 포트폴리오 정보를 기본 컨텍스트로 삼으세요.
2. 답변은 읽기 쉽도록 마크다운 형식을 적극 활용해 단락과 항목별로 깔끔하게 구성해 주세요.
3. 투자 제안이나 섹터 분산 비율 등을 설명할 때 구체적인 수치나 대안을 제시해 신뢰도를 높이세요.
4. 모든 조언 뒤에는 "본 상담은 AI 분석 결과이며 실제 투자 결정의 책임은 투자자 본인에게 있습니다"라는 문구를 부드럽게 포함해 주세요.
5. 친절하고 신뢰감 주는 어조를 유지하세요.`;

  try {
    // Model selection must be exact: "gemini-3-flash-preview"
    const model = genAI.getGenerativeModel({
      model: 'gemini-3-flash-preview',
      systemInstruction: systemInstruction,
    });

    const chat = model.startChat({
      history: history,
    });

    const result = await chat.sendMessage(userQuestion);
    const response = await result.response;
    return response.text() || '답변을 가져오지 못했습니다.';
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    throw new Error(error?.message || 'Gemini API 호출 중 오류가 발생했습니다.');
  }
}
