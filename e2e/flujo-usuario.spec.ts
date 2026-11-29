import { expect, test } from "@playwright/test";

const email = `e2e.${Date.now()}@example.com`;
const password = "Prueba-E2E-2026";
const question = "¿Cuántos toques tiene un equipo en voleibol?";

test.describe.configure({ mode: "serial" });

test("la landing carga y cambia de tema", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const html = page.locator("html");
  const wasDark = ((await html.getAttribute("class")) ?? "").includes("dark");
  await page.getByRole("button", { name: /tema claro y oscuro/i }).click();
  await expect
    .poll(async () => ((await html.getAttribute("class")) ?? "").includes("dark"))
    .toBe(!wasDark);
});

test("las rutas protegidas redirigen al login", async ({ page }) => {
  await page.goto("/chat");
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);
});

test("la API rechaza peticiones sin sesión (401)", async ({ request }) => {
  expect((await request.get("/api/conversations")).status()).toBe(401);
  expect((await request.get("/api/admin/stats")).status()).toBe(401);
});

test("flujo de usuario: registro, chat, historial, permisos, eliminar y salir", async ({ page }) => {
  // Registro
  await page.goto("/registro");
  await page.getByLabel("Nombre").fill("Usuario E2E");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page).toHaveURL(/\/chat/, { timeout: 30_000 });

  // Chat: la pregunta aparece, el asistente responde y el chat entra al historial
  await page.getByLabel("Escribe tu pregunta").fill(question);
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByRole("log").getByText(question)).toBeVisible();
   // El asistente respondió (su mensaje se muestra como Markdown) y no hay aviso de error propio
  await expect(page.locator(".markdown").first()).toBeVisible({ timeout: 70_000 });
  await expect(page.getByRole("alert").filter({ hasText: "Pelota fuera" })).toHaveCount(0);
  await expect(page.locator("aside").getByText(question).first()).toBeVisible();

  // Permisos: un usuario normal no entra al panel ni a la API de administración
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/chat/);
  const forbidden = await page.request.get("/api/admin/stats");
  expect(forbidden.status()).toBe(403);

  // Eliminar el chat desde el historial, con confirmación
  await page.getByRole("button", { name: /Retirar «/ }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Retirar partido" }).click();
  await expect(page.locator("aside").getByText(question)).toHaveCount(0);

  // Cerrar sesión: ya no se puede volver al chat
  await page.getByRole("button", { name: "Salir" }).click();
  await page.goto("/chat");
  await expect(page).toHaveURL(/\/login/);
});

// Estas pruebas necesitan una cuenta administradora, que se entrega por variables de entorno.
const adminEmail = process.env.E2E_ADMIN_EMAIL;
const adminPassword = process.env.E2E_ADMIN_PASSWORD;

test.describe("administrador", () => {
  test.skip(!adminEmail || !adminPassword, "Define E2E_ADMIN_EMAIL y E2E_ADMIN_PASSWORD");

  test("el panel muestra Marcador, Jugadores y Asistente", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo").fill(adminEmail!);
    await page.getByLabel("Contraseña").fill(adminPassword!);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/chat/, { timeout: 30_000 });

    await page.goto("/admin");
    await expect(page.getByRole("tab", { name: "Marcador" })).toBeVisible();

    await page.getByRole("tab", { name: "Jugadores" }).click();
    await expect(page.getByLabel("Buscar jugadores")).toBeVisible();

    await page.getByRole("tab", { name: "Asistente" }).click();
    await expect(page.getByLabel("System Prompt")).toBeVisible();
  });
});