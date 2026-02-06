
export interface DifyRetrieveRequest {
  query: string;
  retrieval_model: {
    search_method: 'keyword_search' | 'semantic_search' | 'full_text_search' | 'hybrid_search';
    reranking_enable?: boolean;
    reranking_mode?: {
      reranking_provider_name?: string;
      reranking_model_name?: string;
    };
    weights?: number;
    top_k?: number;
    score_threshold_enabled?: boolean;
    score_threshold?: number;
    metadata_filtering_conditions?: {
      logical_operator?: 'and' | 'or';
      conditions?: Array<{
        name: string;
        comparison_operator: string;
        value: string | number | null;
      }>;
    };
  };
  external_retrieval_model?: object;
}

export interface DifyRetrieveResponse {
  records: Array<{
    segment: {
      id: string;
      position: number;
      document_id: string;
      content: string;
      sign_content: string;
      answer: null | string;
      word_count: number;
      tokens: number;
      keywords: null | string[];
      index_node_id: string;
      index_node_hash: string;
      hit_count: number;
      enabled: boolean;
      disabled_at: null | string;
      disabled_by: null | string;
      status: string;
      created_by: string;
      created_at: number;
      indexing_at: number;
      completed_at: number;
      error: null | string;
      stopped_at: null | string;
      document: {
        id: string;
        data_source_type: string;
        name: string;
        doc_type: null | string;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        doc_metadata: any;
      };
    };
    score: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    child_chunks: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    files: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tsne_position: any;
  }>;
}
