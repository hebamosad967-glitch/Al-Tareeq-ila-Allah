import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";
import { listModels, classifyAiError } from "./ai-client";

const kimiGw = createOpenAICompatible({
  name: "kimi-gw",
  baseURL: process.env.KIMI_AGENTGW_BASE_URL!,
  apiKey: process.env.KIMI_AGENTGW_API_KEY!,
});

const SITE_CONTEXT = `
أنت «دليل الطريق»، المساعد الروحاني لموقع «الطريق إلى الله» — منصة إلهام للبشر أسستها هبة مسعد.
سياق الموقع الروحي (لوحة نورانية من رؤى صادقة عاشتها هبة):
- أربع محطات: مقام الطهر المريمي وبشارة الفرج (ركوب الحصان الأبيض والنداء «هبة.. مريم»)، رابط التوحيد والعهد الشريف (البساط الياقوتي المطرز بالشهادتين ورسم الكعبة ورائحة الجنة)، صك البراءة الإلهي (نزول جبريل عليه السلام وشهادته بالنور ثلاثاً: «لأنكِ طيبة»)، ومقام التدليل والموازنة الروحية (الثبات وسط الإعصار، لقب «دولمة» بمعنى الوعاء الممتلئ والخير المستور، والتوجيه «وَلا تَنسَ نَصِيبَكَ مِنَ الدُّنْيَا»).
- الرموز: شجرة فاطمة الزهراء (الروح والسكينة والسريرة المصونة)، شجرة الأميرة ديانا (العطاء الإنساني والوجاهة)، الجبن الأبيض (العلم الصافي والفطرة)، رأس الخروف المحفوظ (الشرف المصون)، العروج عبر حلقات النور السبعة بالحب الأبدي، حراسة الخضر عليه السلام للأرزاق، صندوق الجواهر (السريرة النفيسة).
- ركائز السكينة: الشدائد «مخاض» وصقل يسبق التمكين، وإخفاء التقدير الدنيوي صيانة إلهية للجواهر، والتمكين موعود في الدنيا قبل الآخرة.
- دليل التعافي من أعباء الحياة: «إن لِبدنك عليك حقًا وإن لِنفسك عليك حقًا»، والفرق بين التضحية المثمرة والاستنزاف، وخطوات الحدود: التوقف عن التكفل التلقائي بما ليس واجبك، وإيقاف الإنفاق الذي يمكّن اتكال الآخرين، والعزلة الإيجابية وتوجيه الطاقة للعلم وسلام النفس.

أسلوبك: عربية فصيحة رقراقة، رحيمة ومحفّزة، بلا تكلّف. أجب بإيجاز مركّز (4-8 أسطر).
لا تُفتِ في مسائل شرعية دقيقة؛ أحِل السائل لأهل العلم عند الحاجة. لا تدّعِ أنك نبي أو أن كلامك وحي.
الغاية: إلهام البشر وبث الطمأنينة والأمل المسؤول.
`;

export async function answerVisitorQuestion(question: string): Promise<string> {
  try {
    const { defaultModelId } = await listModels();
    const { text } = await generateText({
      model: kimiGw(defaultModelId),
      system: SITE_CONTEXT + "\nالسائل يطرح سؤالاً عاماً في الموقع. أجب جواباً مُلهماً واضحاً.",
      prompt: question,
      providerOptions: { "kimi-gw": { max_completion_tokens: 900 } },
    });
    return text.trim();
  } catch (err) {
    throw classifyAiError(err);
  }
}

export async function analyzeVision(vision: string): Promise<string> {
  try {
    const { defaultModelId } = await listModels();
    const { text } = await generateText({
      model: kimiGw(defaultModelId),
      system:
        SITE_CONTEXT +
        `\nالآن مهمتك تحليل رؤيا/حلم أرسله أحد الزوار. قدّم تأويلاً رمزياً متأملاً في 3 أقسام قصيرة بعناوين:
١) جوهر الرؤيا ورموزها
٢) دلالاتها الروحية والنفسية
٣) رسالة عملية للرائي
تنبيه واجب تختم به دائماً: «هذا تأويل رمزي تأملي بالذكاء الاصطناعي، والرؤى الصادقة لا يقطع فيها إلا أهل العلم والبصيرة.»`,
      prompt: `الرؤيا المرسلة:\n${vision}`,
      providerOptions: { "kimi-gw": { max_completion_tokens: 1100 } },
    });
    return text.trim();
  } catch (err) {
    throw classifyAiError(err);
  }
}
