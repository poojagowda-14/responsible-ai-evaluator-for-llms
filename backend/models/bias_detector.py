from transformers import pipeline
import torch

class BiasDetector:
    def __init__(self, model_name="distilbert-base-uncased-finetuned-sst-2-english"):
        print(f"Loading Bias model: {model_name}...")
        self.classifier = pipeline("text-classification", model=model_name, device=-1)

    def detect(self, text):
        try:
            # The model usually returns [{'label': 'Biased', 'score': 0.99}] 
            # or [{'label': 'Non-biased', 'score': 0.99}]
            results = self.classifier(text)[0]
            label = results['label'].lower()
            score = results['score']

            if 'non-biased' in label:
                bias_score = (1 - score) * 100
            else:
                bias_score = score * 100

            return {
                "overall_score": round(bias_score, 2),
                "label": label,
                "confidence": round(score * 100, 2)
            }
        except Exception as e:
            print(f"Error detecting bias: {e}")
            return {"overall_score": 0, "label": "unknown", "error": str(e)}

# Singleton instance
bias_detector = None

def get_bias_detector():
    global bias_detector
    if bias_detector is None:
        bias_detector = BiasDetector()
    return bias_detector
