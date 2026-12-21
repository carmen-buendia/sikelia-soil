// apps/web/components/features/dashboard/components/FincaBoundary.tsx
"use client";

import { Source, Layer } from "react-map-gl/maplibre";
import type { Feature, MultiPolygon, Polygon } from "geojson";
import type {
  FillLayerSpecification,
  LineLayerSpecification,
} from "maplibre-gl";

const FILL_PAINT: FillLayerSpecification["paint"] = {
  "fill-color": "#FFFFFF",
  "fill-opacity": 0.08,
};

const OUTLINE_PAINT: LineLayerSpecification["paint"] = {
  "line-color": "#FFFFFF",
  "line-width": 2,
  "line-opacity": 0.95,
};

type BoundaryFeature = Feature<Polygon | MultiPolygon>;

interface FincaBoundaryProps {
  boundary: BoundaryFeature | null | undefined;
  bounds?: [number, number, number, number];
}

export function FincaBoundary({ boundary }: FincaBoundaryProps) {
  if (!boundary) return null;

  return (
    <Source id="finca-boundary" type="geojson" data={boundary}>
      <Layer id="finca-boundary-fill" type="fill" paint={FILL_PAINT} />
      <Layer id="finca-boundary-outline" type="line" paint={OUTLINE_PAINT} />
    </Source>
  );
}
