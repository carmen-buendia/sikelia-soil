// packages/db/src/schema/farms.ts
import { sqliteTable, text, index } from "drizzle-orm/sqlite-core";
import { users } from "./auth";

export const farms = sqliteTable(
  "farms",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    // GeoJSON Polygon o Feature guardado como JSON estructurado
    boundaryGeoJson: text("boundary_geojson", { mode: "json" }),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    deletedAt: text("deleted_at"),
  },
  (t) => ({
    ownerIdx: index("farms_owner_idx").on(t.ownerId),
  }),
);
