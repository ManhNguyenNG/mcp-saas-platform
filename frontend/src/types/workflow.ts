export type PortDirection = 'in' | 'out';

export interface PortModel {
  id: string;
  label: string;
  dataType: string;
  direction: PortDirection;
}

export interface NodeModel {
  id: string;
  type: string;
  name: string;
  x: number;
  y: number;
  z: number;
  ports: PortModel[];
  configRequired?: boolean;
}

export interface EdgeModel {
  id: string;
  sourceNodeId: string;
  sourcePortId: string;
  targetNodeId: string;
  targetPortId: string;
}

export interface WorkflowModel {
  id: string;
  version: string;
  nodes: NodeModel[];
  edges: EdgeModel[];
  metadata?: Record<string, unknown>;
}
