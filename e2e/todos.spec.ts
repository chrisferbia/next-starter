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

test("moves between pages and leaves a page that becomes empty", async ({
  page,
}) => {
  const items = page.getByRole("listitem");

  await page.goto("/todos");
  for (let i = 1; i <= 11; i++) {
    await page.getByLabel("New todo").fill(`Paged ${i}`);
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByText(`Paged ${i}`, { exact: true })).toBeVisible();
  }

  await page.goto("/todos?q=paged");
  await expect(items).toHaveCount(10);
  await expect(page.getByText("Page 1 of 2")).toBeVisible();

  await page.getByRole("link", { name: "Next" }).click();
  await expect(page).toHaveURL("/todos?q=paged&page=2");
  await expect(items).toHaveText([/Paged 1/]);

  await page.getByRole("button", { name: "Delete" }).click();
  await expect(items).toHaveCount(10);
  await expect(
    page.getByRole("navigation", { name: "Pagination" }),
  ).toBeHidden();
});

test("clears completed todos", async ({ page }) => {
  await page.goto("/todos");
  await page.getByLabel("New todo").fill("Finished task");
  await page.getByRole("button", { name: "Add" }).click();

  const item = page.getByRole("listitem").filter({ hasText: "Finished task" });
  await item.getByRole("checkbox").click();
  await page.getByRole("button", { name: "Clear completed (1)" }).click();

  // The count comes from the server, so it confirms that the list refreshed.
  await expect(page.getByRole("link", { name: "Completed 0" })).toBeVisible();
  await page.goto("/todos?q=finished");
  await expect(page.getByText("No todos here.")).toBeVisible();
});
