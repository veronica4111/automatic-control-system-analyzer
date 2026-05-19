import type { SignalFlowGraph } from '../types/graph';

export function exportGraphSvg(graph: SignalFlowGraph): string {
  const minX = Math.min(...graph.nodes.map((node) => node.x), 0) - 80;
  const minY = Math.min(...graph.nodes.map((node) => node.y), 0) - 80;
  const maxX = Math.max(...graph.nodes.map((node) => node.x), 900) + 160;
  const maxY = Math.max(...graph.nodes.map((node) => node.y), 500) + 120;
  const nodeById = new Map(graph.nodes.map((node) => [node.id, node]));

  const edges = graph.edges.map((edge) => {
    const source = nodeById.get(edge.source);
    const target = nodeById.get(edge.target);
    if (!source || !target) return '';
    const x1 = source.x + 74;
    const y1 = source.y + 21;
    const x2 = target.x;
    const y2 = target.y + 21;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3B82F6" stroke-width="2.5" marker-end="url(#arrow)"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 8}" fill="#C084FC" font-family="monospace" font-size="13" text-anchor="middle">${edge.gain}</text>`;
  });

  const nodes = graph.nodes.map(
    (node) =>
      `<rect x="${node.x}" y="${node.y}" width="74" height="42" rx="10" fill="#1D4ED8" stroke="rgba(255,255,255,0.55)"/><text x="${node.x + 37}" y="${node.y + 26}" fill="white" font-family="Arial" font-size="13" font-weight="700" text-anchor="middle">${node.label}</text>`,
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${maxX - minX} ${maxY - minY}"><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0,10 3,0 6" fill="#3B82F6"/></marker></defs><rect x="${minX}" y="${minY}" width="${maxX - minX}" height="${maxY - minY}" fill="#0F172A"/>${edges.join('')}${nodes.join('')}</svg>`;
}
