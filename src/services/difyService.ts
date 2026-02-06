import { DifyRetrieveRequest, DifyRetrieveResponse } from '@/types';

const DIFY_CONFIG = {
  BASE_URL: import.meta.env.VITE_DIFY_BASE_URL || 'http://localhost/v1',
  API_KEY: import.meta.env.VITE_DIFY_API_KEY,
};

export const retrieveKnowledge = async (
  query: string,
  datasetId: string,
  options?: {
    search_method?: DifyRetrieveRequest['retrieval_model']['search_method'];
    reranking_enable?: boolean;
    reranking_mode?: DifyRetrieveRequest['retrieval_model']['reranking_mode'];
    weights?: number;
    top_k?: number;
    score_threshold_enabled?: boolean;
    score_threshold?: number;
    metadata_filtering_conditions?: DifyRetrieveRequest['retrieval_model']['metadata_filtering_conditions'];
  },
): Promise<DifyRetrieveResponse> => {
  if (!DIFY_CONFIG.API_KEY) {
    throw new Error('DIFY API Key is required');
  }

  // https://docs.dify.ai/guides/knowledge-base/api-reference#retrieve-knowledge
  const retrievalModel: DifyRetrieveRequest['retrieval_model'] = {
    search_method: options?.search_method || 'hybrid_search',
    reranking_enable: options?.reranking_enable ?? false,
    reranking_mode: options?.reranking_mode,
    weights: options?.weights,
    top_k: options?.top_k || 10,
    // 默认开启阈值过滤，且阈值为 0.5
    score_threshold_enabled: options?.score_threshold_enabled ?? true,
    score_threshold: options?.score_threshold ?? 0.5,
    metadata_filtering_conditions: options?.metadata_filtering_conditions,
  };

  const response = await fetch(`${DIFY_CONFIG.BASE_URL}/datasets/${datasetId}/retrieve`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${DIFY_CONFIG.API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      retrieval_model: retrievalModel,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `DIFY API error: ${response.status} ${response.statusText} - ${errorData.message || 'Unknown error'}`,
    );
  }

  const data: DifyRetrieveResponse = await response.json();

  // 双重保险：客户端再次过滤，确保返回的结果符合阈值要求
  if (retrievalModel.score_threshold_enabled && retrievalModel.score_threshold !== undefined) {
    const threshold = retrievalModel.score_threshold;
    data.records = data.records.filter((record) => record.score >= threshold);
  }

  return data;
};

export const getDifyErrorMessage = (error: unknown): string => {
  const errorMessages: Record<string, string> = {
    NETWORK_ERROR: '网络连接失败，请检查网络设置',
    UNKNOWN_ERROR: '发生未知错误，请稍后重试',
  };

  const err = error as { code?: string; message?: string };
  const code = err?.code;
  return (code ? errorMessages[code] : undefined) || err?.message || '服务调用失败，请稍后重试';
};
