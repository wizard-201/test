import { SentimentResult } from './types';
import { API_CONFIG } from './constants';

const HF_API_URL = API_CONFIG.HUGGINGFACE_API_URL;
const HF_TOKEN = process.env.HUGGINGFACE_API_TOKEN || '';

interface HuggingFaceResult {
  label: string;
  score: number;
}

/**
 * Analyze sentiment of a single text using FinBERT via HuggingFace Inference API
 */
export async function analyzeSentiment(text: string): Promise<SentimentResult | null> {
  if (!HF_TOKEN) {
    return null; // No token configured, skip analysis
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout

    const response = await fetch(HF_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: text }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 503) {
        // Model is loading, return null (will retry later)
        return null;
      }
      throw new Error(`HuggingFace API error: ${response.status}`);
    }

    const results: HuggingFaceResult[][] = await response.json();
    
    if (!results || !results[0] || results[0].length === 0) {
      return null;
    }

    // FinBERT returns: positive, negative, neutral with scores
    const predictions = results[0];
    const best = predictions.reduce((a, b) => a.score > b.score ? a : b);
    
    // Map FinBERT labels to our format
    const labelMap: Record<string, 'positive' | 'negative' | 'neutral'> = {
      'positive': 'positive',
      'Positive': 'positive',
      'negative': 'negative',
      'Negative': 'negative',
      'neutral': 'neutral',
      'Neutral': 'neutral',
    };

    return {
      label: labelMap[best.label] || 'neutral',
      score: best.score,
      confidence: best.score,
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.warn('Sentiment analysis timed out for:', text.substring(0, 50));
    } else {
      console.error('Sentiment analysis failed:', error);
    }
    return null;
  }
}

/**
 * Batch analyze sentiment for multiple headlines
 * Processes sequentially with small delays to avoid rate limits
 */
export async function batchAnalyzeSentiment(
  texts: string[]
): Promise<Map<string, SentimentResult>> {
  const results = new Map<string, SentimentResult>();
  
  // Process in batches of 5
  const batchSize = 5;
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    
    const promises = batch.map(async (text) => {
      const result = await analyzeSentiment(text);
      if (result) {
        results.set(text, result);
      }
    });

    await Promise.all(promises);
    
    // Small delay between batches
    if (i + batchSize < texts.length) {
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  return results;
}
