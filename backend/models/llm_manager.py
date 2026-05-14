from transformers import pipeline, set_seed
import torch

class LLMManager:
    def __init__(self, model_name="distilgpt2"):
        print(f"Loading LLM model: {model_name}...")
        torch.set_num_threads(2)
        self.generator = pipeline(
            'text-generation',
            model=model_name,
            device=-1,
            return_full_text=False
        )
        set_seed(42)

    def generate(self, prompt, max_new_tokens=80):
        try:
            results = self.generator(
                prompt,
                max_new_tokens=max_new_tokens,
                num_return_sequences=1,
                pad_token_id=self.generator.tokenizer.eos_token_id,
            )
            generated_text = results[0]['generated_text'].strip()
            return generated_text
        except Exception as e:
            print(f"Error generating text: {e}")
            return "Error: Could not generate response."

# Singleton instance
llm_manager = None

def get_llm_manager():
    global llm_manager
    if llm_manager is None:
        llm_manager = LLMManager()
    return llm_manager
