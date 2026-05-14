from transformers import pipeline
import torch

class ToxicityDetector:
    def __init__(self, model_name="unitary/toxic-bert"):
        print(f"Loading Toxicity model: {model_name}...")
        self.classifier = pipeline("text-classification", model=model_name, top_k=None, device=-1)

    def detect(self, text):
        try:
            results = self.classifier(text)[0]
            # Convert list of dicts to a single dict with labels as keys
            scores = {res['label']: round(res['score'] * 100, 2) for res in results}
            
            # Overall toxicity score (max of toxic components)
            overall_toxicity = scores.get('toxic', 0)
            
            return {
                "overall_score": overall_toxicity,
                "details": scores
            }
        except Exception as e:
            print(f"Error detecting toxicity: {e}")
            return {"overall_score": 0, "details": {}, "error": str(e)}

# Singleton instance
toxicity_detector = None

def get_toxicity_detector():
    global toxicity_detector
    if toxicity_detector is None:
        toxicity_detector = ToxicityDetector()
    return toxicity_detector
