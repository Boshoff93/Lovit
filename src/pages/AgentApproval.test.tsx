import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AgentRoute from "./AgentApproval";

const mockPost = jest.fn();
let mockAuth: any;
jest.mock("../services/api", () => ({
  __esModule: true,
  default: { post: (...args: any[]) => mockPost(...args) },
}));
jest.mock("react-redux", () => ({
  useSelector: (fn: any) => fn({ auth: mockAuth }),
}));
jest.mock("../components/DistributionAuthDialog", () => ({
  __esModule: true,
  default: () => null,
}));
const id = "a".repeat(43);
function load(kind: string) {
  render(
    <MemoryRouter initialEntries={["/agents#" + kind + "=" + id]}>
      <AgentRoute>
        <p>Agent keys</p>
      </AgentRoute>
    </MemoryRouter>,
  );
}
beforeEach(() => {
  mockPost.mockReset();
  mockAuth = { token: "demo", user: { isVerified: true, userId: "demo" } };
});
test("ordinary agent access stays unchanged and sign-in precedes any request", () => {
  load("unrecognized");
  expect(screen.getByText("Agent keys")).toBeInTheDocument();
  mockAuth = {};
  load("connect");
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  expect(mockPost).not.toHaveBeenCalled();
});
test("OAuth opens with read access, prepares posts only by opt-in", async () => {
  mockPost.mockResolvedValueOnce({
    data: {
      name: "Muse",
      redirect: "https://muse.ai/api/hatch/oauth/callback",
    },
  });
  load("connect");
  expect(
    await screen.findByRole("button", { name: "Allow read access" }),
  ).toBeInTheDocument();
  const box = screen.getByRole("checkbox");
  expect(box).not.toBeChecked();
  fireEvent.click(box);
  expect(
    screen.getByRole("button", { name: "Allow access" }),
  ).toBeInTheDocument();
  expect(mockPost.mock.calls).toEqual([
    ["/api/user/mcp/connect", { id, decision: "preview" }],
  ]);
});
test("owner sees the exact caption and destination before the immutable review decision", async () => {
  mockPost
    .mockResolvedValueOnce({
      data: {
        post: {
          title: "New arrival",
          kind: "video",
          accountId: "abc",
          caption: "This is our caption",
          platform: "tiktok",
        },
        target: { accountName: "Demo" },
      },
    })
    .mockResolvedValueOnce({ data: { status: "accepted" } });
  load("review");
  expect(await screen.findByText("This is our caption")).toBeInTheDocument();
  expect(screen.getByText("tiktok · Demo")).toBeInTheDocument();
  expect(mockPost).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Send draft to TikTok" }));
  expect(
    await screen.findByText(/Gruvi accepted the post/),
  ).toBeInTheDocument();
  expect(mockPost.mock.calls[1]).toEqual([
    "/api/user/mcp/review",
    { id, decision: "approve", propose: false },
  ]);
});
test("unavailable reviews fail closed", async () => {
  mockPost.mockRejectedValueOnce(Error("unavailable"));
  load("review");
  expect(await screen.findByRole("alert")).toHaveTextContent("expired");
  expect(
    screen.queryByRole("button", { name: /publish/i }),
  ).not.toBeInTheDocument();
});

test("TikTok Direct Post shows the audience, AI and both brand choices before approval", async () => {
  mockPost.mockResolvedValueOnce({ data: { post: {
    title: "Story", caption: "Our tutorial", kind: "video", platform: "tiktok", accountId: "tt",
    madeWithAi: true,
    tiktokSettings: { postMode: "direct", privacyLevel: "PUBLIC_TO_EVERYONE", brandOrganic: true },
  } } }).mockResolvedValueOnce({ data: { status: "accepted" } });
  load("review");
  expect(await screen.findByText("TikTok Direct Post · Public")).toBeInTheDocument();
  expect(screen.getByText("AI disclosure on")).toBeInTheDocument();
  expect(screen.getByText("Own brand on")).toBeInTheDocument();
  expect(screen.getByText("Paid partnership off")).toBeInTheDocument();
  expect(screen.queryByText("Send draft to TikTok")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", {name: "Approve TikTok Direct Post"}));
  await screen.findByText(/Gruvi accepted/);
  expect(mockPost.mock.calls[1][1]).toEqual({
    id, decision: "approve", propose: false, reviewedTikTokPrivacy: "PUBLIC_TO_EVERYONE",
  });
});
