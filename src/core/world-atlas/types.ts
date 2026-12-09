export type WorldReleaseStatus = 'planificada' | 'en_desarrollo' | 'disponible';

export type SettlementKind = 'capital' | 'ciudad' | 'pueblo' | 'aldea';

export type SettlementZoneCategory =
  | 'granja'
  | 'comercio'
  | 'vivienda'
  | 'referencia'
  | 'evento';

export interface WorldLayerEntry {
  id: string;
  label: string;
  url: string;
  description: string;
}

export interface WorldMetadata {
  name: string;
  subtitle: string;
  notes: string;
  azgaarVersion: string;
  seed: string;
  imageWidth: number;
  imageHeight: number;
  graphWidth: number;
  graphHeight: number;
}

export interface WorldContinent {
  id: string;
  name: string;
  x: number;
  y: number;
  area: number;
  notes: string;
}

export interface WorldRegion {
  id: string;
  azgaarStateId: number | null;
  name: string;
  originalName: string;
  title: string;
  color: string;
  x: number;
  y: number;
  area: number;
  capitalSettlementId: string | null;
  status: WorldReleaseStatus;
  releaseOrder: number | null;
  notes: string;
}

export interface WorldSettlement {
  id: string;
  regionId: string;
  name: string;
  originalName: string;
  kind: SettlementKind;
  x: number;
  y: number;
  population: number;
  hasPort: boolean;
  hasWalls: boolean;
  hasCitadel: boolean;
  status: WorldReleaseStatus;
  notes: string;
  planId: string | null;
  linkedMapIds: string[];
}

export interface SettlementPlanZone {
  id: string;
  name: string;
  category: SettlementZoneCategory;
  x: number;
  y: number;
  linkedMapId: string | null;
  notes: string;
}

export interface SettlementPlan {
  id: string;
  name: string;
  sourceName: string;
  imageUrl: string;
  geoJsonUrl: string | null;
  notes: string;
  zones: SettlementPlanZone[];
}

export interface WorldAtlasDocument {
  schemaVersion: 'kymos-world-atlas-v1';
  updatedAt: string;
  world: WorldMetadata;
  layers: WorldLayerEntry[];
  continents: WorldContinent[];
  regions: WorldRegion[];
  settlements: WorldSettlement[];
  settlementPlans: SettlementPlan[];
}

export interface WorldProgressStats {
  totalRegions: number;
  regionsByStatus: Record<WorldReleaseStatus, number>;
  totalSettlements: number;
  settlementsByStatus: Record<WorldReleaseStatus, number>;
  settlementsWithPlan: number;
  settlementsWithPlayableMap: number;
  renamedRegions: number;
  renamedSettlements: number;
}

export interface SettlementFilterOptions {
  query?: string;
  regionId?: string | null;
  kinds?: readonly SettlementKind[];
  status?: WorldReleaseStatus | 'todas';
  onlyWithPlan?: boolean;
}
