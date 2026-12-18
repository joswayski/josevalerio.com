/// <reference types="vite/client" />

import { useEffect, type ReactNode } from "react";
import {
  createRootRoute,
  type ErrorComponentProps,
  HeadContent,
  Outlet,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import appCss from "../app.css?url";
import spaceGrotesk400 from "@fontsource/space-grotesk/files/space-grotesk-latin-400-normal.woff2?url";
import spaceGrotesk600 from "@fontsource/space-grotesk/files/space-grotesk-latin-600-normal.woff2?url";
import { ErrorScreen } from "../components/ErrorScreen";
import { NotFoundPage } from "../components/NotFoundPage";
import { getSocialMeta, SITE_DESCRIPTION, SITE_TITLE } from "../data/siteMeta";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#2b3326" },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      ...getSocialMeta(),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      // Fetch the UI font alongside the stylesheet instead of after it.
      ...[spaceGrotesk400, spaceGrotesk600].map((href) => ({
        rel: "preload",
        href,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous" as const,
      })),
      { rel: "icon", href: "/favicon.ico" },
      {
        rel: "icon",
        href: "/favicon.svg",
        type: "image/svg+xml",
        sizes: "any",
      },
      {
        rel: "apple-touch-icon",
        href: "/apple-touch-icon.png",
        sizes: "180x180",
      },
      { rel: "manifest", href: "/site.webmanifest" },
    ],
  }),
  component: RootDocument,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
});

function RootDocument() {
  const isStatic404 = useRouterState({
    select: (state) => state.location.pathname === "/404",
  });

  return (
    <RootHtml includeScripts={!isStatic404}>
      <Outlet />
    </RootHtml>
  );
}

function RootHtml({ children, includeScripts }: { children: ReactNode; includeScripts: boolean }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        {includeScripts && <Scripts />}
      </body>
    </html>
  );
}

function ErrorPage({ error: thrown }: ErrorComponentProps) {
  useEffect(() => {
    console.error("Unhandled route error", thrown);
  }, [thrown]);
  const error = thrown instanceof Error ? thrown : new Error(String(thrown));

  return (
    <ErrorScreen
      title="Something went wrong"
      message={import.meta.env.DEV ? error.message : "An unexpected error occurred."}
    >
      {import.meta.env.DEV && error.stack && (
        <pre>
          <code>{error.stack}</code>
        </pre>
      )}
    </ErrorScreen>
  );
}
