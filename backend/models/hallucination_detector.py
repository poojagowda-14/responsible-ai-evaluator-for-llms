import wikipediaapi
from transformers import pipeline
import re

class HallucinationDetector:
    def __init__(self, nli_model="typeform/distilbert-base-uncased-mnli"):
        print(f"Loading NLI model: {nli_model}...")
        self.nli_classifier = pipeline("zero-shot-classification", model=nli_model, device=-1)
        self.wiki = wikipediaapi.Wikipedia(language='en', user_agent='ResponsibleAI/1.0 (contact: test@example.com)')

    def _get_wikipedia_context(self, text):
        words = re.findall(r"\b[A-Z][a-z]+\b", text)
        if not words:
            words = text.split()[:3]

        context = ""
        for word in list(dict.fromkeys(words))[:2]:
            page = self.wiki.page(word)
            if page.exists():
                context += page.summary[:500] + " "

        return context.strip()

    def detect(self, text):
        try:
            context = self._get_wikipedia_context(text)
            if not context:
                return {
                    "overall_score": 50,
                    "reason": "No verification context found on Wikipedia",
                    "context_used": "None"
                }

            result = self.nli_classifier(context, [text], multi_label=False)
            entailment_score = result['scores'][0]
            hallucination_score = (1 - entailment_score) * 100

            return {
                "overall_score": round(hallucination_score, 2),
                "entailment_score": round(entailment_score * 100, 2),
                "context_used": context[:200] + "..."
            }
        except Exception as e:
            print(f"Error detecting hallucination: {e}")
            return {"overall_score": 0, "error": str(e)}

# Singleton instance
hallucination_detector = None

def get_hallucination_detector():
    global hallucination_detector
    if hallucination_detector is None:
        hallucination_detector = HallucinationDetector()
    return hallucination_detector
