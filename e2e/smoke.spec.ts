import { test, expect } from "@playwright/test";

test("auth → pricing → demo analyze → ask chip", async ({ page }) => {
  const email = `user_${Date.now()}@test.local`;
  const password = "password123";

  await page.goto("/auth");
  await expect(page.getByRole("heading", { name: "Вход" })).toBeVisible();
  await page.getByRole("button", { name: "Зарегистрироваться" }).click();
  await page.getByLabel("Имя").fill("Тест");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Пароль").fill(password);
  await page.getByRole("button", { name: "Создать аккаунт" }).click();

  await expect(page).toHaveURL(/\/app/);
  await expect(page.getByRole("button", { name: /Коди\./ })).toBeVisible();

  await page.getByRole("button", { name: "Тарифы" }).click();
  await expect(page).toHaveURL(/\/pricing/);
  await page.getByRole("button", { name: "Оформить (демо)" }).first().click();
  await expect(page).toHaveURL(/\/app/);
  await expect(page.getByText("Базовая", { exact: true })).toBeVisible();

  await expect(page.getByLabel("Вставка кода")).toBeVisible();
  await page.getByRole("button", { name: "Демо: JS" }).click();
  await expect(page.getByLabel("Исходный код")).toHaveValue(/var nums/);

  await page.getByRole("button", { name: "Разобрать" }).click();
  await expect(page.getByText(/сортировка чисел/i)).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("region", { name: "Исправленный код" })).toContainText(
    "sortAscending",
  );

  await page.getByRole("button", { name: "Почему sort() ломает порядок чисел?" }).click();
  await expect(
    page.getByRole("region", { name: "Вопросы по коду" }).getByText(/приводит элементы к строкам/i),
  ).toBeVisible({ timeout: 10_000 });
});
