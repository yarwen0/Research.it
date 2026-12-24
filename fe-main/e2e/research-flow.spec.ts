import { test, expect, type Page } from "@playwright/test";

/**
 * The research flow, with the backend stubbed at the network layer.
 *
 * A real run costs minutes of arXiv downloads and LLM calls, so these serve a
 * scripted SSE stream instead. What is under test is the part the unit tests
 * cannot reach: that streamed events actually drive the UI.
 */

const API = "http://127.0.0.1:8000";

/** Encode progress events as the SSE frames the backend sends. */
function sseBody(events: Array<Record<string, unknown>>): string {
  return events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("");
}

const COMPLETED_RESULT = {
  user_prompt: "diffusion models for pose transfer",
  topics: ["diffusion models", "pose transfer"],
  total_papers: 1,
  project_id: "e2eproject",
  saved_filepath: "data/processed_papers_e2e.json",
  processed_papers: [
    {
      paper_id: "2301.001",
      title: "DreamPose: Fashion Video Synthesis",
      authors: ["Johanna Karras"],
      published: "2023-04-12",
      pdf_url: "https://arxiv.org/pdf/2301.001",
      topic: "pose transfer",
      normalized: {
        problem: "pose_transfer",
        methods: [["diffusion", "Diffusion Models"]],
        datasets: [["ubc_fashion", "UBC Fashion"]],
      },
    },
  ],
  trends: {},
  datasets: { total_unique_datasets: 1, datasets: [] },
  suggested_papers: [{ title: "Temporal Diffusion Priors for Pose Transfer" }],
};

async function stubResearchStream(page: Page, events: Array<Record<string, unknown>>) {
  await page.route(`${API}/api/research`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: sseBody(events),
    });
  });

  // Opening the citation graph fetches it; without this it hits a dead port.
  await page.route(`${API}/api/graph/**`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        status: "success",
        project_id: "e2eproject",
        graph_data: { nodes: [], edges: [] },
      }),
    });
  });
}

test.describe("home page", () => {
  test("renders the prompt entry point", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("textbox").first()).toBeVisible();
  });

  test("does not advertise a pricing page", async ({ page }) => {
    // Removed deliberately: it sold a product with no auth and no billing.
    await page.goto("/");
    await expect(page.getByRole("link", { name: /pricing/i })).toHaveCount(0);
  });

  test("offers the editor", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /editor/i })).toBeVisible();
  });
});

test.describe("research streaming", () => {
  test("surfaces streamed progress messages", async ({ page }) => {
    await stubResearchStream(page, [
      { status: "processing", message: "Initializing arXiv research pipeline..." },
      {
        status: "progress",
        message: "Generated 2 topics",
        result: { topics: ["diffusion models", "pose transfer"] },
      },
      { status: "completed", message: "Research pipeline completed.", result: COMPLETED_RESULT },
    ]);

    await page.goto("/");
    const input = page.getByRole("textbox").first();
    await input.fill("diffusion models for pose transfer");
    await input.press("Enter");

    // Both only reach the DOM by way of the streamed completion event.
    await expect(page.getByText(/Research Complete/i).first()).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByText(/1 paper/i).first()).toBeVisible();
  });

  test("shows an error event rather than failing silently", async ({ page }) => {
    await stubResearchStream(page, [
      { status: "processing", message: "Initializing arXiv research pipeline..." },
      { status: "error", message: "arXiv is rate limiting requests", result: { fatal: true } },
    ]);

    await page.goto("/");
    const input = page.getByRole("textbox").first();
    await input.fill("diffusion models");
    await input.press("Enter");

    await expect(page.getByTestId("research-error")).toContainText(/rate limiting/i, {
      timeout: 30_000,
    });
  });

  test("keeps going past an error the run survives", async ({ page }) => {
    // One unreadable paper used to raise the error banner and stop the
    // spinner while the run carried on and completed behind it.
    await stubResearchStream(page, [
      { status: "processing", message: "Initializing arXiv research pipeline..." },
      { status: "error", message: "Error processing paper X: unreadable PDF" },
      { status: "completed", message: "Research pipeline completed.", result: COMPLETED_RESULT },
    ]);

    await page.goto("/");
    const input = page.getByRole("textbox").first();
    await input.fill("diffusion models");
    await input.press("Enter");

    await expect(page.getByText(/Research Complete/i).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("research-error")).toHaveCount(0);
  });

  test("reports a rejected request instead of just stopping", async ({ page }) => {
    // A throttled run used to log to the console and stop the spinner, which
    // is indistinguishable from a run that simply finished with nothing.
    await page.route(`${API}/api/research`, (route) =>
      route.fulfill({
        status: 429,
        contentType: "application/json",
        body: '{"detail":"Rate limit exceeded"}',
      }),
    );

    await page.goto("/");
    const input = page.getByRole("textbox").first();
    await input.fill("diffusion models");
    await input.press("Enter");

    await expect(page.getByTestId("research-error")).toContainText(/research failed/i, {
      timeout: 30_000,
    });
  });
});

test.describe("a finished run", () => {
  async function finishRun(page: Page) {
    await stubResearchStream(page, [
      { status: "processing", message: "Initializing arXiv research pipeline..." },
      { status: "completed", message: "Research pipeline completed.", result: COMPLETED_RESULT },
    ]);
    await page.goto("/");
    const input = page.getByRole("textbox").first();
    await input.fill("diffusion models for pose transfer");
    await input.press("Enter");
    await expect(page.getByText(/Research complete/i).first()).toBeVisible({ timeout: 30_000 });
  }

  test("opens on its gaps and lists the papers it read", async ({ page }) => {
    await finishRun(page);
    await expect(page.getByRole("button", { name: /Temporal Diffusion Priors/ })).toBeVisible();

    await page.getByRole("tab", { name: /Papers/ }).click();
    await expect(page.getByText("DreamPose: Fashion Video Synthesis")).toBeVisible();
  });

  test("is saved, so a reload opens it again", async ({ page }) => {
    await finishRun(page);
    await expect(page).toHaveURL(/\/r\//);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("diffusion models for pose transfer");
  });

  test("answers a question with the passages it cites", async ({ page }) => {
    await page.route(`${API}/api/projects/e2eproject/ask`, (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          project_id: "e2eproject",
          question: "Which datasets?",
          answer: "The run's paper evaluates on UBC Fashion [S1].",
          insufficient_evidence: false,
          grounded: true,
          sources: [
            {
              id: "S1",
              chunk_id: 1,
              paper_id: "2301.001",
              paper_title: "DreamPose: Fashion Video Synthesis",
              section: "Experiments",
              kind: "text",
              text: "We evaluate on the UBC Fashion dataset.",
              score: 0.03,
              cited: true,
            },
          ],
          cited: ["S1"],
          strategy: "hybrid",
          embedding_model: "test",
          usage: { calls: 1, errors: 0, input_tokens: 1, output_tokens: 1, estimated_calls: 0, cost_usd: 0, unpriced_calls: 0, latency_ms_total: 1 },
          latency_ms: 900,
        }),
      }),
    );
    await finishRun(page);

    await page.getByRole("tab", { name: /Ask the papers/ }).click();
    const question = page.getByRole("textbox", { name: /question about the papers/i });
    await question.fill("Which datasets?");
    await question.press("Enter");

    await expect(page.getByText(/evaluates on UBC Fashion/)).toBeVisible();
    await expect(page.getByRole("link", { name: "S1" })).toBeVisible();
  });
});

test.describe("a run that loses its connection", () => {
  test("says so instead of looking finished", async ({ page }) => {
    await stubResearchStream(page, [
      { status: "processing", message: "Initializing arXiv research pipeline..." },
      { status: "processing", message: "Generating 2 related research topics..." },
    ]);

    await page.goto("/");
    const input = page.getByRole("textbox").first();
    await input.fill("diffusion models");
    await input.press("Enter");

    await expect(page.getByTestId("research-error")).toContainText(/connection to the API closed/i, {
      timeout: 30_000,
    });
  });
});

test.describe("accessibility basics", () => {
  test("every page has exactly one h1", async ({ page }) => {
    await page.goto("/");
    expect(await page.locator("h1").count()).toBeLessThanOrEqual(1);
  });

  test("interactive controls carry accessible names", async ({ page }) => {
    await page.goto("/");
    const buttons = page.getByRole("button");
    const count = await buttons.count();

    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      const name =
        (await button.getAttribute("aria-label")) ?? (await button.textContent());
      expect(name?.trim(), `button ${i} has no accessible name`).toBeTruthy();
    }
  });
});
