import React, { useEffect, useState } from "react";
import { Alert, Button, Checkbox, FormControlLabel } from "@mui/material";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { RootState } from "../store/store";
import api from "../services/api";
import DistributionAuthDialog from "../components/DistributionAuthDialog";
import "../distribution.css";

type Details = {
  name?: string;
  status?: string;
  redirect?: string;
  mediaTitle?: string;
  target?: { accountName?: string; username?: string };
  post?: {
    kind: string;
    mediaId: string;
    title: string;
    caption: string;
    scheduledTime?: string;
    platform: string;
    accountId: string;
    madeWithAi?: boolean;
    tiktokSettings?: {
      postMode: "direct";
      privacyLevel: string;
      brandOrganic?: boolean;
      brandedContent?: boolean;
    };
  };
};
const audiences: Record<string, string> = {
  SELF_ONLY: "Only me",
  PUBLIC_TO_EVERYONE: "Public",
  MUTUAL_FOLLOW_FRIENDS: "Friends",
  FOLLOWER_OF_CREATOR: "Followers",
};
const outcomes: Record<string, string> = {
  accepted: "Gruvi accepted the post. Check delivery before sharing a link.",
  scheduled: "Scheduled. You can track delivery in your calendar.",
  declined: "You declined this post. Nothing was sent.",
  expired: "This request expired. Ask the assistant for a new review link.",
  sending: "This post is being processed. Check delivery before retrying.",
  unconfirmed:
    "Delivery is unconfirmed. Check the calendar and channel before trying again.",
  plan_required:
    "This account needs an active publishing plan. Nothing was sent.",
};

export function AgentApproval({ kind, id }: { kind: string; id: string }) {
  const { token, user } = useSelector((s: RootState) => s.auth);
  const [auth, showAuth] = useState(false);
  const [details, setDetails] = useState<Details>();
  const [error, setError] = useState("");
  const [propose, setPropose] = useState(false);
  const [busy, setBusy] = useState(false);
  const connect = kind === "connect";
  const path = "/api/user/mcp/" + kind;
  useEffect(() => {
    let active = true;
    if (token && user?.isVerified)
      api
        .post(path, { id, decision: "preview" })
        .then(({ data }) => {
          if (active) setDetails(data);
        })
        .catch(() => {
          if (active)
            setError(
              "This link has expired or belongs to another account. Start again from your assistant.",
            );
        });
    return () => {
      active = false;
    };
  }, [id, path, token, user?.isVerified]);
  async function respond(decision: "approve" | "deny") {
    if (busy || !details) return;
    setBusy(true);
    try {
      const { data } = await api.post(path, {
        id, decision, propose,
        ...(decision === "approve" && post?.tiktokSettings && {
          reviewedTikTokPrivacy: post.tiktokSettings.privacyLevel,
        }),
      });
      if (connect) {
        const next = new URL(data.redirect),
          expected = new URL(details.redirect!);
        if (
          next.origin !== expected.origin ||
          next.pathname !== expected.pathname ||
          next.username ||
          next.password ||
          next.hash
        )
          throw Error();
        window.location.assign(next.href);
      } else setDetails(data);
    } catch {
      setError(
        connect
          ? "Connection unavailable. Start again from your assistant."
          : "Could not confirm your decision. Check your calendar before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }
  const post = details?.post;
  const done = details?.status && outcomes[details.status];
  return (
    <main
      className="gd"
      style={{ minHeight: "100vh", padding: "clamp(20px,7vh,76px) 16px" }}
    >
      <section
        style={{ maxWidth: 570, margin: "auto", overflowWrap: "anywhere" }}
        className="gd-form-section"
      >
        <p className="gd-eyebrow">
          Gruvi · {connect ? "Agent access" : "Publishing approval"}
        </p>
        <h1>
          {!token
            ? "Sign in to Gruvi"
            : connect && details?.name
              ? "Connect " + details.name + "?"
              : connect
                ? "Review access"
                : "Review your post"}
        </h1>
        {user?.email && <p className="gd-quiet">{user.email}</p>}
        {!token ? (
          <>
            <p>
              Sign in to review this request. Your assistant won’t see your
              password.
            </p>
            <Button variant="contained" onClick={() => showAuth(true)}>
              Sign in
            </Button>
            <DistributionAuthDialog
              open={auth}
              onClose={() => showAuth(false)}
              stayOnPage
            />
          </>
        ) : !user?.isVerified ? (
          <Link to="/resend-verification">Verify your email</Link>
        ) : error ? (
          <Alert severity="warning">{error}</Alert>
        ) : done ? (
          <p role="status">{done}</p>
        ) : !details ? (
          <p role="status">Checking your request…</p>
        ) : (
          <>
            {connect ? (
              <>
                <p>
                  Allow this app to read connected social accounts, saved media
                  details, your publishing calendar, delivery status and
                  analytics for 30 days.
                </p>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={propose}
                      onChange={(e) => setPropose(e.target.checked)}
                    />
                  }
                  label="Also let this app prepare posts for my review"
                />
                <p>
                  Only you can approve publishing or scheduling in Gruvi. This
                  connection cannot make purchases. Revoke it anytime in Agent
                  access.
                </p>
                <p className="gd-quiet">
                  Return to {new URL(details.redirect!).origin}
                </p>
              </>
            ) : (
              post && (
                <>
                  <p>
                    {details.name} requests a {post.kind} post to{" "}
                    <strong>
                      {post.platform === "twitter" ? "X" : post.platform} ·{" "}
                      {details.target?.accountName ||
                        details.target?.username ||
                        post.accountId}
                    </strong>
                    .
                  </p>
                  <p className="gd-quiet">Account {post.accountId}</p>
                  <p>
                    <b>{details.mediaTitle}</b>
                    <br />
                    <small>Media ID {post.mediaId}</small>
                  </p>
                  <p>
                    <b>{post.title}</b>
                  </p>
                  <p style={{ whiteSpace: "pre-wrap" }}>{post.caption}</p>
                  <p>
                    {post.scheduledTime
                      ? "Scheduled for " +
                        new Date(post.scheduledTime).toLocaleString(undefined, {
                          dateStyle: "full",
                          timeStyle: "long",
                        })
                      : "Send immediately on approval."}
                  </p>
                  <Alert severity="info">
                    {post.platform === "tiktok"
                      ? post.tiktokSettings
                        ? <>
                            <strong>TikTok Direct Post · {audiences[post.tiktokSettings.privacyLevel]}</strong>
                            <div>Comments, Duet and Stitch off</div>
                            <div>Own brand {post.tiktokSettings.brandOrganic ? "on" : "off"}</div>
                            <div>Paid partnership {post.tiktokSettings.brandedContent ? "on" : "off"}</div>
                          </>
                        : "TikTok receives an inbox draft. Add any AI label in TikTok before posting."
                      : post.platform === "youtube"
                        ? "This upload will be private on YouTube."
                        : "This post can be public."}
                    {post.kind === "video" && (post.tiktokSettings ||
                      ["youtube", "facebook", "instagram", "threads"].includes(post.platform)) && (
                      <div>AI disclosure {post.madeWithAi ? "on" : "off"}</div>
                    )}
                  </Alert>
                </>
              )
            )}
            <div
              className="gd-local-form-actions"
              style={{
                marginTop: 24,
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <Button disabled={busy} onClick={() => respond("deny")}>
                Decline
              </Button>
              <Button
                variant="contained"
                disabled={busy || (!connect && !post)}
                onClick={() => respond("approve")}
              >
                {busy
                  ? "Saving…"
                  : connect
                    ? propose
                      ? "Allow access"
                      : "Allow read access"
                    : post?.scheduledTime
                      ? "Approve schedule"
                      : post?.platform === "tiktok"
                        ? post.tiktokSettings ? "Approve TikTok Direct Post" : "Send draft to TikTok"
                        : post?.platform === "youtube"
                          ? "Upload privately"
                          : "Approve and publish"}
              </Button>
            </div>
          </>
        )}
        <p>
          <Link reloadDocument to="/agents">Agent access</Link> ·{" "}
          <Link reloadDocument to="/privacy">Privacy</Link>
        </p>
      </section>
    </main>
  );
}

export default function AgentRoute({
  children,
}: {
  children: React.ReactElement;
}) {
  const { hash } = useLocation();
  const userId = useSelector((s: RootState) => s.auth.user?.userId);
  const action = /^#(connect|review)=([A-Za-z0-9_-]{43})$/.exec(hash);
  if (action)
    return (
      <AgentApproval key={hash + userId} kind={action[1]} id={action[2]} />
    );
  return children;
}
