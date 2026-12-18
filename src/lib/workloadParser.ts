import { QualityRequirement, TaskType } from './pricingEngine';

export interface ParsedWorkload {
    taskType?: TaskType;
    qualityRequirement?: QualityRequirement;
    currentModelId?: string;
    requestsPerMonth?: number;
    avgInputTokens?: number;
    avgOutputTokens?: number;
    cacheHitRate?: number;
    isAsyncBatchEligible?: boolean;
    confidenceNotes: string[];
}

export function parsePlainEnglishWorkload(text: string): ParsedWorkload {
    const lower = text.toLowerCase();
    const result: ParsedWorkload = { confidenceNotes: [] };

    // 1. Detect Current Model
    if (lower.includes('astra') || lower.includes('6.3')) {
        result.currentModelId = 'gpt-6.3-astra';
        result.confidenceNotes.push('Detected current model: GPT-6.3 Astra');
    } else if (lower.includes('sol') || lower.includes('6.2')) {
        result.currentModelId = 'gpt-6.2-sol';
        result.confidenceNotes.push('Detected current model: GPT-6.2 Sol');
    } else if (lower.includes('luna')) {
        result.currentModelId = 'gpt-6-luna';
        result.confidenceNotes.push('Detected current model: GPT-6 Luna');
    } else if (lower.includes('opus')) {
        result.currentModelId = 'claude-opus-5.5';
        result.confidenceNotes.push('Detected current model: Claude Opus 5.5');
    } else if (lower.includes('sonnet')) {
        result.currentModelId = 'claude-sonnet-5.5';
        result.confidenceNotes.push('Detected current model: Claude Sonnet 5.5');
    } else if (lower.includes('haiku')) {
        result.currentModelId = 'claude-haiku-5.5';
        result.confidenceNotes.push('Detected current model: Claude Haiku 5.5');
    } else if (lower.includes('carbon')) {
        result.currentModelId = 'gemini-4-carbon';
        result.confidenceNotes.push('Detected current model: Gemini 4 Carbon');
    } else if (lower.includes('hydrogen')) {
        result.currentModelId = 'gemini-4-hydrogen';
        result.confidenceNotes.push('Detected current model: Gemini 4 Hydrogen');
    } else if (lower.includes('flash-lite') || lower.includes('flash lite')) {
        result.currentModelId = 'gemini-3.5-flash-lite';
        result.confidenceNotes.push('Detected current model: Gemini 3.5 Flash-Lite');
    } else if (lower.includes('mistral large')) {
        result.currentModelId = 'mistral-large-4';
        result.confidenceNotes.push('Detected current model: Mistral Large 4');
    } else if (lower.includes('deepseek')) {
        result.currentModelId = 'deepseek-v4-pro';
        result.confidenceNotes.push('Detected current model: DeepSeek V4 Pro');
    } else if (lower.includes('llama') || lower.includes('groq')) {
        result.currentModelId = 'llama-3.3-70b-groq';
        result.confidenceNotes.push('Detected current model: Llama 3.3 70B (Groq)');
    }

    // 2. Detect Task Type
    if (lower.includes('classif') || lower.includes('tag') || lower.includes('extract') || lower.includes('json')) {
        result.taskType = 'classification';
        result.confidenceNotes.push('Task type set to Classification & Extraction');
    } else if (lower.includes('summar') || lower.includes('digest') || lower.includes('contract')) {
        result.taskType = 'summarisation';
        result.confidenceNotes.push('Task type set to Summarisation');
    } else if (lower.includes('code') || lower.includes('refactor') || lower.includes('sql') || lower.includes('unit test')) {
        result.taskType = 'code_generation';
        result.confidenceNotes.push('Task type set to Code Generation');
    } else if (lower.includes('rag') || lower.includes('q&a') || lower.includes('retrieval') || lower.includes('pdf')) {
        result.taskType = 'rag_qa';
        result.confidenceNotes.push('Task type set to RAG / Grounded Q&A');
    } else if (lower.includes('agent') || lower.includes('tool') || lower.includes('multi-step')) {
        result.taskType = 'agentic';
        result.confidenceNotes.push('Task type set to Agentic / Multi-Step');
    } else if (lower.includes('chat') || lower.includes('support') || lower.includes('bot')) {
        result.taskType = 'chat';
        result.confidenceNotes.push('Task type set to Chat & Support');
    }

    // 3. Detect Quality Requirement
    if (lower.includes('frontier') || lower.includes('best quality') || lower.includes('flagship only')) {
        result.qualityRequirement = 'frontier';
        result.confidenceNotes.push('Quality bar: Must stay frontier');
    } else if (lower.includes('cheapest') || lower.includes('lowest cost') || lower.includes('budget')) {
        result.qualityRequirement = 'cheapest';
        result.confidenceNotes.push('Quality bar: Cheapest that works');
    } else if (lower.includes('good enough') || lower.includes('balanced')) {
        result.qualityRequirement = 'good_enough';
        result.confidenceNotes.push('Quality bar: Good enough is fine');
    }

    // 4. Detect Request Volume (supports "50k/day", "200,000 requests/month", "10k per day")
    const volMatch = lower.match(
        /(\d[\d,.]*)\s*(k|m)?\s*(?:[a-z-]+\s+){0,2}(?:req(?:uest)?|call|quer(?:y|ie)|chat|ticket|doc(?:ument)?|message|summar(?:y|ie))s?(?:\s*(?:\/|per|a)\s*(day|daily|mo|month|monthly))?/
    );
    if (volMatch) {
        let num = parseFloat(volMatch[1].replace(/,/g, ''));
        const suffix = volMatch[2];
        const period = volMatch[3];
        if (suffix === 'k') num *= 1_000;
        if (suffix === 'm') num *= 1_000_000;
        if (period && (period.startsWith('day') || period === 'daily')) {
            num *= 30;
            result.confidenceNotes.push(`Converted daily volume to ${num.toLocaleString()} requests/month`);
        } else {
            result.confidenceNotes.push(`Parsed ${num.toLocaleString()} requests/month`);
        }
        result.requestsPerMonth = Math.round(num);
    }

    // 5. Detect Input & Output Token Counts
    const inputMatch = lower.match(/(\d[\d,.]*)\s*(k)?\s*(?:input|prompt|system|context)\s*token/);
    if (inputMatch) {
        let tokens = parseFloat(inputMatch[1].replace(/,/g, ''));
        if (inputMatch[2] === 'k') tokens *= 1_000;
        result.avgInputTokens = Math.round(tokens);
        result.confidenceNotes.push(`Parsed ${result.avgInputTokens.toLocaleString()} input tokens/req`);
    }

    const outputMatch = lower.match(/(\d[\d,.]*)\s*(k)?\s*(?:output|completion|response|reply)\s*token/);
    if (outputMatch) {
        let tokens = parseFloat(outputMatch[1].replace(/,/g, ''));
        if (outputMatch[2] === 'k') tokens *= 1_000;
        result.avgOutputTokens = Math.round(tokens);
        result.confidenceNotes.push(`Parsed ${result.avgOutputTokens.toLocaleString()} output tokens/req`);
    }

    // 6. Detect Caching & Async Batch Signals
    if (lower.includes('system prompt') || lower.includes('cache') || lower.includes('repeated') || lower.includes('rag')) {
        result.cacheHitRate = 0.6;
        result.confidenceNotes.push('Enabled 60% prompt cache estimate based on shared context');
    }
    if (lower.includes('async') || lower.includes('batch') || lower.includes('overnight') || lower.includes('background')) {
        result.isAsyncBatchEligible = true;
        result.confidenceNotes.push('Marked workload as async Batch API eligible (50% off)');
    }

    return result;
}