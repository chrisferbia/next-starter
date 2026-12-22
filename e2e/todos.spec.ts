import { expect, test } from "@playwright/test";

test("add, edit, complete, filter and delete a todo", async ({ page }) => {
  const items = page.getByRole("listitem");

  await page.goto("/");
  await expect(page).toHaveURL("/todos");
  await expect(page.getByText("No todos here.")).toBeVisible();

  // Spaces pass the browser's `required` check, so the server must reject them.
  const newTodo = page.getByLabel("New todo");
  await newTodo.fill("   ");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByText("Title is required.")).toBeVisible();

  await newTodo.fill("Buy milk");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(items).toHaveText([/Buy milk/]);
  await expect(newTodo).toHaveValue("");

  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByLabel("Title").fill("Buy oat milk");
  await page.getByLabel("Description").fill("Two cartons");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL("/todos");
  await expect(items).toHaveText([/Buy oat milk.*Two cartons/]);

  // The counts come from the server, so they confirm that the change was saved.
  await page.getByRole("checkbox").click();
  await expect(page.getByText("0 items left")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("checkbox")).toBeChecked();

  await page.getByRole("link", { name: /^Active/ }).click();
  await expect(page.getByText("No todos here.")).toBeVisible();
  await page.getByRole("link", { name: /^Completed/ }).click();
  await expect(items).toHaveText([/Buy oat milk/]);

  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("link", { name: "All 0" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("No todos here.")).toBeVisible();
});

test("search finds todos regardless of case", async ({ page }) => {
  await page.goto("/todos");
  for (const title of ["Call mom", "Water plants"]) {
    await page.getByLabel("New todo").fill(title);
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByText(title)).toBeVisible();
  }

  await page.getByLabel("Search todos").fill("PLANTS");
  await page.getByLabel("Search todos").press("Enter");

  await expect(page).toHaveURL("/todos?q=PLANTS");
  await expect(page.getByRole("listitem")).toHaveText([/Water plants/]);
});

test("shows a not-found page for a missing todo", async ({ page }) => {
  await page.goto("/todos/2147483647/edit");
  await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();
});
