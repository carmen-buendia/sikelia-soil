export type SoilChartType =
  | "line"
  | "area"
  | "column"
  | "spline"
  | "bar"
  | "radar"
  | "pie";

export type SoilChartSeries = {
  name: string;
  data: (number | string | null)[];
  color?: string;
  type?: SoilChartType;
  yAxis?: number;
};

export type SoilChartProps = {
  type?: SoilChartType;
  series: SoilChartSeries[];
  categories?: string[];
  title?: string;
  subtitle?: string;
  yAxisLabel?: string;
  yAxisUnit?: string;
  yAxisMax?: number;
  yAxisMin?: number;
  height?: number;
  stacked?: boolean;
  legend?: boolean;
  secondaryYAxis?: {
    label: string;
    unit?: string;
    opposite?: boolean;
  };
  thresholdLine?: {
    value: number;
    color?: string;
    label?: string;
  };
};
