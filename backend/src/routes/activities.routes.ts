import crypto from "crypto";
import { Router } from "express";
import {
  ActivityItem,
  CreateActivityPayload,
  EntityItem,
  Segment,
  UpdateActivityPayload,
  VisitStatus,
} from "../type";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function createActivitiesRouter(
  getActivities: () => ActivityItem[],
  setActivities: (next: ActivityItem[]) => void,
  getEntities: () => EntityItem[],
) {
  const router = Router();

  router.get("/", (req, res) => {
    const segment = req.query.segment
      ? String(req.query.segment).toUpperCase()
      : "";
    const status = req.query.status
      ? String(req.query.status).toUpperCase()
      : "";
    const from = req.query.from ? String(req.query.from).trim() : "";
    const to = req.query.to ? String(req.query.to).trim() : "";
    const search = req.query.search
      ? String(req.query.search).trim().toLowerCase()
      : "";

    if (from && !DATE_REGEX.test(from)) {
      res
        .status(400)
        .json({ message: 'Format tanggal "from" harus YYYY-MM-DD.' });
      return;
    }
    if (to && !DATE_REGEX.test(to)) {
      res
        .status(400)
        .json({ message: 'Format tanggal "to" harus YYYY-MM-DD.' });
      return;
    }
    if (from && to && from > to) {
      res
        .status(400)
        .json({
          message: "Tanggal mulai tidak boleh lebih besar dari tanggal akhir.",
        });
      return;
    }

    const filtered = getActivities().filter((item) => {
      if (segment === "B2G" || segment === "B2B") {
        if (item.segment !== (segment as Segment)) return false;
      }

      if (status === "VISITED" || status === "NOT_VISITED") {
        if (item.status !== (status as VisitStatus)) return false;
      }

      if (from && item.visitDate < from) {
        return false;
      }

      if (to && item.visitDate > to) {
        return false;
      }

      if (search) {
        const matchesEntity = item.entityName.toLowerCase().includes(search);
        const matchesSales = item.salesName.toLowerCase().includes(search);
        if (!matchesEntity && !matchesSales) return false;
      }

      return true;
    });

    const summary = {
      total: filtered.length,
      visited: filtered.filter((i) => i.status === "VISITED").length,
      notVisited: filtered.filter((i) => i.status === "NOT_VISITED").length,
    };

    res.json({
      data: filtered,
      summary,
    });
  });

  router.post("/", (req, res) => {
    const payload = (req.body ?? {}) as Partial<CreateActivityPayload>;
    const entityId = String(payload.entityId ?? "").trim();
    const segment = String(payload.segment ?? "")
      .toUpperCase()
      .trim();
    const visitDate = String(payload.visitDate ?? "").trim();
    const salesName = String(payload.salesName ?? "").trim();
    const notes = payload.notes ? String(payload.notes).trim() : undefined;

    if (!entityId) {
      res.status(400).json({ message: "Entitas wajib dipilih." });
      return;
    }
    if (segment !== "B2G" && segment !== "B2B") {
      res.status(400).json({ message: "Segmen wajib dipilih (B2G atau B2B)." });
      return;
    }
    if (!visitDate || !DATE_REGEX.test(visitDate)) {
      res
        .status(400)
        .json({
          message: "Tanggal kunjungan wajib diisi (format YYYY-MM-DD).",
        });
      return;
    }
    if (!salesName) {
      res.status(400).json({ message: "Nama sales wajib diisi." });
      return;
    }

    const entity = getEntities().find((e) => e.id === entityId);
    if (!entity) {
      res
        .status(404)
        .json({ message: "Entitas tidak ditemukan pada data master." });
      return;
    }

    const newActivity: ActivityItem = {
      id: `act-${crypto.randomBytes(3).toString("hex")}`,
      entityId: entity.id,
      entityName: entity.name,
      entityType: entity.type,
      region: entity.region,
      segment: segment as Segment,
      salesName,
      visitDate,
      status: "NOT_VISITED",
      notes,
    };

    const updated = [newActivity, ...getActivities()];
    setActivities(updated);

    res.status(201).json({
      message: "Rencana kunjungan berhasil ditambahkan.",
      data: newActivity,
    });
  });

  router.patch("/:id", (req, res) => {
    const { id } = req.params;
    const body = (req.body ?? {}) as Partial<UpdateActivityPayload>;
    const nextStatus = String(body.status ?? "")
      .toUpperCase()
      .trim();

    if (nextStatus !== "VISITED" && nextStatus !== "NOT_VISITED") {
      res
        .status(400)
        .json({ message: "Status harus bernilai VISITED atau NOT_VISITED." });
      return;
    }

    const currentList = getActivities();
    const index = currentList.findIndex((item) => item.id === id);

    if (index === -1) {
      res.status(404).json({ message: "Rencana kunjungan tidak ditemukan." });
      return;
    }

    const updatedItem: ActivityItem = {
      ...currentList[index],
      status: nextStatus as VisitStatus,
      salesName: body.salesName?.trim()
        ? body.salesName.trim()
        : currentList[index].salesName,
      notes:
        body.notes !== undefined
          ? String(body.notes).trim()
          : currentList[index].notes,
    };

    const nextList = [...currentList];
    nextList[index] = updatedItem;
    setActivities(nextList);

    res.json({
      message: "Status kunjungan berhasil diperbarui.",
      data: updatedItem,
    });
  });

  return router;
}
