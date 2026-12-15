import { Router } from "express";
import { ActivityItem, EntityItem, Segment } from "../type";

export function createEntitiesRouter(
  getEntities: () => EntityItem[],
  getActivities: () => ActivityItem[],
) {
  const router = Router();

  router.get("/", (req, res) => {
    const segmentParam = req.query.segment
      ? String(req.query.segment).toUpperCase()
      : "";
    const searchParam = req.query.search
      ? String(req.query.search).trim().toLowerCase()
      : "";

    let candidates: EntityItem[] = [...getEntities()];

    if (segmentParam === "B2G" || segmentParam === "B2B") {
      candidates = candidates.filter(
        (e) => e.segment === (segmentParam as Segment),
      );
    }

    if (searchParam) {
      candidates = candidates.filter(
        (e) =>
          e.name.toLowerCase().includes(searchParam) ||
          e.type.toLowerCase().includes(searchParam) ||
          e.region.toLowerCase().includes(searchParam),
      );
    }

    // Fallback ke riwayat kunjungan bila master data tidak menyediakan pilihan relevan
    let source: "MASTER_DATA" | "ACTIVITY_HISTORY" = "MASTER_DATA";
    if (candidates.length === 0) {
      source = "ACTIVITY_HISTORY";
      const historyMap = new Map<string, EntityItem>();

      for (const act of getActivities()) {
        const matchesSegment =
          segmentParam !== "B2G" && segmentParam !== "B2B"
            ? true
            : act.segment === segmentParam;
        const matchesSearch = searchParam
          ? act.entityName.toLowerCase().includes(searchParam) ||
            act.entityType.toLowerCase().includes(searchParam) ||
            act.region.toLowerCase().includes(searchParam)
          : true;

        if (matchesSegment && matchesSearch && !historyMap.has(act.entityId)) {
          historyMap.set(act.entityId, {
            id: act.entityId,
            name: act.entityName,
            type: act.entityType,
            segment: act.segment,
            region: act.region,
          });
        }
      }

      candidates = Array.from(historyMap.values());
    }

    // Hindari duplikasi entitas berdasarkan id + name + type + segment
    const uniqueMap = new Map<string, EntityItem>();
    for (const item of candidates) {
      const uniqueKey = `${item.id}::${item.name.toLowerCase()}::${item.type.toLowerCase()}::${item.segment}`;
      if (!uniqueMap.has(uniqueKey)) {
        uniqueMap.set(uniqueKey, item);
      }
    }

    res.json({
      source,
      data: Array.from(uniqueMap.values()),
    });
  });

  return router;
}
