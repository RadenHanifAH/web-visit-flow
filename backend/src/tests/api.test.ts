import assert from "node:assert/strict";
import http from "node:http";
import { after, before, describe, it } from "node:test";
import { createApp } from "../app";

function requestJson(
  port: number,
  method: string,
  path: string,
  body?: unknown,
  token?: string,
): Promise<{ status: number; data: any }> {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : undefined;
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path,
        method,
        headers: {
          "Content-Type": "application/json",
          ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => {
          raw += chunk;
        });
        res.on("end", () => {
          try {
            resolve({
              status: res.statusCode ?? 500,
              data: raw ? JSON.parse(raw) : null,
            });
          } catch (err) {
            reject(err);
          }
        });
      },
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

describe("Visit Flow API Integration & Business Rules", () => {
  let server: http.Server;
  let port: number;
  let authToken: string;

  before(async () => {
    const app = createApp();
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        port = typeof addr === "object" && addr ? addr.port : 4001;
        resolve();
      });
    });

    const loginRes = await requestJson(port, "POST", "/api/auth/login", {
      username: "sales.andi",
      password: "Password123!",
    });
    assert.equal(loginRes.status, 200);
    authToken = loginRes.data.token;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("menolak akses /api/activities tanpa token autentikasi", async () => {
    const res = await requestJson(port, "GET", "/api/activities");
    assert.equal(res.status, 401);
  });

  it("memfilter aktivitas berdasarkan segmen, status, rentang tanggal, dan pencarian", async () => {
    const res = await requestJson(
      port,
      "GET",
      "/api/activities?segment=B2G&status=VISITED&from=2026-03-01&to=2026-03-31&search=melati",
      undefined,
      authToken,
    );
    assert.equal(res.status, 200);
    assert.equal(res.data.data.length, 1);
    assert.equal(res.data.data[0].entityName, "Kantor Layanan Melati");
    assert.equal(res.data.summary.total, 1);
    assert.equal(res.data.summary.visited, 1);
  });

  it("menambah rencana kunjungan dengan nama sales dan memperbarui status menjadi VISITED", async () => {
    const createRes = await requestJson(
      port,
      "POST",
      "/api/activities",
      {
        entityId: "ent-002",
        segment: "B2B",
        visitDate: "2026-03-28",
        salesName: "Andi Pratama",
        notes: "Follow up kontrak",
      },
      authToken,
    );
    assert.equal(createRes.status, 201);
    const createdId = createRes.data.data.id;
    assert.equal(createRes.data.data.salesName, "Andi Pratama");
    assert.equal(createRes.data.data.status, "NOT_VISITED");

    const patchRes = await requestJson(
      port,
      "PATCH",
      `/api/activities/${createdId}`,
      { status: "VISITED" },
      authToken,
    );
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.data.data.status, "VISITED");
  });

  it("menolak pembuatan aktivitas jika field wajib kosong", async () => {
    const invalidRes = await requestJson(
      port,
      "POST",
      "/api/activities",
      {
        entityId: "",
        segment: "B2B",
        visitDate: "",
        salesName: "",
      },
      authToken,
    );
    assert.equal(invalidRes.status, 400);
  });
});
