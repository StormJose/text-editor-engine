import { Document } from "../../document/document";

export type DOMEntryKind = "block" | "inline";

interface DOMEntry {
  readonly nodeId: string;
  readonly kind: DOMEntryKind;
  element: HTMLElement;
  version: number;
}

export interface ReconcileResult {
  registered: string[];
  unregistered: string[];
  replaced: string[];
}


export class DOMMapping {
  readonly #entries: Map<string, DOMEntry> = new Map();
  #domToNode: WeakMap<HTMLElement, string> = new WeakMap();

  // ── Registration ──────────────────────────

  register(nodeId: string, element: HTMLElement, kind: DOMEntryKind): void {
    const existing = this.#entries.get(nodeId);

    if (existing) {
      if (existing.element === element) return;

      this.#domToNode.delete(existing.element);
      existing.element = element;
      existing.version += 1;
    } else {
      this.#entries.set(nodeId, { nodeId, kind, element, version: 0 });
    }

    this.#domToNode.set(element, nodeId);
  }

  registerMany(
    batch: ReadonlyArray<{
      nodeId: string;
      element: HTMLElement;
      kind: DOMEntryKind;
    }>,
  ): void {
    for (const entry of batch) {
      this.register(entry.nodeId, entry.element, entry.kind);
    }
  }

  unregister(nodeId: string): void {
    const entry = this.#entries.get(nodeId);
    if (!entry) return;

    this.#domToNode.delete(entry.element);
    this.#entries.delete(nodeId);
  }

  unregisterMany(nodeIds: ReadonlyArray<string>): void {
    for (const nodeId of nodeIds) {
      this.unregister(nodeId);
    }
  }

  // ── Reconciliation ────────────────────────

  reconcile(
    doc: Document,
    getElement: (nodeId: string) => HTMLElement | null,
  ): ReconcileResult {
    const result: ReconcileResult = {
      registered: [],
      unregistered: [],
      replaced: [],
    };

    const liveNodeIds = new Set<string>();

    for (const block of doc.children) {
      liveNodeIds.add(block.id);
      if (block.type === "paragraph") {
        for (const inline of block.children) {
          liveNodeIds.add(inline.id);
        }
      }
    }

    // Remove stale entries
    for (const [nodeId] of this.#entries) {
      if (!liveNodeIds.has(nodeId)) {
        this.unregister(nodeId);
        result.unregistered.push(nodeId);
      }
    }

    // Register or update live nodes
    for (const nodeId of liveNodeIds) {
      const element = getElement(nodeId);
      if (!element) continue;

      const existing = this.#entries.get(nodeId);
      const prevVersion = existing?.version ?? -1;
      const kind: DOMEntryKind = doc.children.some((b) => b.id === nodeId)
        ? "block"
        : "inline";

      this.register(nodeId, element, kind);

      if (!existing) {
        result.registered.push(nodeId);
      } else if (this.#entries.get(nodeId)!.version > prevVersion) {
        result.replaced.push(nodeId);
      }
    }

    return result;
  }

  // ── Lookups ───────────────────────────────

  getElement(nodeId: string): HTMLElement | undefined {
    return this.#entries.get(nodeId)?.element;
  }

  getNodeId(element: HTMLElement): string | undefined {
    return this.#domToNode.get(element);
  }

  getKind(nodeId: string): DOMEntryKind | undefined {
    return this.#entries.get(nodeId)?.kind;
  }

  getVersion(nodeId: string): number | undefined {
    return this.#entries.get(nodeId)?.version;
  }

  hasNode(nodeId: string): boolean {
    return this.#entries.has(nodeId);
  }

  // ── Reset ─────────────────────────────────

  reset(): void {
    this.#entries.clear();
    this.#domToNode = new WeakMap();
  }
}
