import type { MasonAnalysis } from '../../types/analysis';
import type { CreateEdgeRequest, CreateNodeRequest, GraphStateResponse, GraphTemplate } from '../../types/api';
import type { SignalFlowGraph } from '../../types/graph';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';
const RETRIES = 2;

async function request<T>(path: string, init?: RequestInit, attempt = 0): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      throw new Error(payload?.error ?? `API request failed with ${response.status}.`);
    }

    return response.json() as Promise<T>;
  } catch (error) {
    if (attempt < RETRIES) {
      await new Promise((resolve) => window.setTimeout(resolve, 250 * (attempt + 1)));
      return request<T>(path, init, attempt + 1);
    }
    throw error;
  }
}

export const graphApi = {
  getGraph: () => request<GraphStateResponse>('/graph'),
  getTemplates: () => request<{ templates: GraphTemplate[] }>('/graph/templates'),
  loadTemplate: (templateId: string) =>
    request<GraphStateResponse>(`/graph/templates/${encodeURIComponent(templateId)}`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),
  createNode: (payload: CreateNodeRequest) =>
    request<GraphStateResponse>('/graph/node', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createEdge: (payload: CreateEdgeRequest) =>
    request<GraphStateResponse>('/graph/edge', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateNode: (nodeId: string, patch: Partial<SignalFlowGraph['nodes'][number]>) =>
    request<GraphStateResponse>(`/graph/node/${encodeURIComponent(nodeId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  updateEdge: (edgeId: string, patch: Partial<SignalFlowGraph['edges'][number]>) =>
    request<GraphStateResponse>(`/graph/edge/${encodeURIComponent(edgeId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteElements: (ids: string[]) =>
    request<GraphStateResponse>('/graph/delete', {
      method: 'POST',
      body: JSON.stringify({ ids }),
    }),
  autoArrange: () =>
    request<GraphStateResponse>('/graph/auto-arrange', {
      method: 'POST',
      body: JSON.stringify({}),
    }),
  replaceGraph: (graph: SignalFlowGraph) =>
    request<GraphStateResponse>('/graph', {
      method: 'POST',
      body: JSON.stringify({ graph }),
    }),
  clearGraph: () =>
    request<GraphStateResponse>('/graph/clear', {
      method: 'POST',
      body: JSON.stringify({}),
    }),
  analyze: () =>
    request<MasonAnalysis>('/graph/analyze', {
      method: 'POST',
      body: JSON.stringify({}),
    }),
};
