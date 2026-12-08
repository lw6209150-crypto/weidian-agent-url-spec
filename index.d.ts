export interface AgentSpec {
  readonly key: string;
  readonly name: string;
  readonly site: string;
  readonly mode: 'direct' | 'paste';
  readonly template: string | null;
  readonly aliases: readonly string[];
}

export const DIRECT_AGENTS: readonly AgentSpec[];
export const PASTE_AGENTS: readonly AgentSpec[];
export const ALL_AGENTS: readonly AgentSpec[];
export const AGENTS_BY_KEY: Readonly<Record<string, AgentSpec>>;

export function isValidWeidianId(value: unknown): boolean;
export function buildWeidianUrl(id: string): string | null;
export function buildAgentUrl(agentKey: string, id: string): string | null;
export function extractWeidianId(input: string): string | null;
export function convertToAllAgents(input: string): {
  id: string;
  weidian: string;
  links: Record<string, string>;
} | null;
