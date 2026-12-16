import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");

test("application metadata and version are synchronized", () => {
  const pkg = JSON.parse(read("package.json"));
  const lock = JSON.parse(read("package-lock.json"));

  assert.equal(pkg.name, "sharehaus-shopify");
  assert.match(pkg.version, /^0\.0\.\d{3}$/);
  assert.equal(lock.packages[""].name, pkg.name);
  assert.equal(lock.packages[""].version, pkg.version);
  assert.equal(pkg.private, true);
});

test("Shopify app configuration links the existing Sharehaus registration", () => {
  const config = read("shopify.app.toml");

  assert.match(config, /client_id = "[0-9a-f]{32}"/);
  assert.match(config, /name = "Sharehaus"/);
  assert.match(config, /embedded = true/);
  assert.match(config, /application_url = "https:\/\/shopify\.sharehaus\.coffee"/);
  assert.match(config, /https:\/\/shopify\.sharehaus\.coffee\/auth\/callback/);
  assert.match(config, /scopes = ""/);
  assert.doesNotMatch(config, /write_products/);
  assert.doesNotMatch(config, /Demo Source Info/);
  assert.doesNotMatch(config, /\[events\]/);
  assert.match(config, /topics = \[ "app\/uninstalled" \]/);
  assert.match(config, /topics = \[ "app\/scopes_update" \]/);
});

test("Prisma is configured for PostgreSQL and owns only the session table", () => {
  const schema = read("prisma/schema.prisma");
  const migration = read(
    "prisma/migrations/20261215190000_init_postgresql/migration.sql",
  );

  assert.match(schema, /provider = "postgresql"/);
  assert.match(schema, /url\s+= env\("DATABASE_URL"\)/);
  assert.match(schema, /model Session/);
  assert.match(migration, /CREATE TABLE "Session"/);
  assert.match(migration, /"expires" TIMESTAMP\(3\)/);
  assert.doesNotMatch(migration, /DATETIME/);
});

test("environment template is non-secret and ignored env files are excluded", () => {
  const example = read(".env.example");
  const gitignore = read(".gitignore");

  for (const name of [
    "DATABASE_URL",
    "SHOPIFY_API_KEY",
    "SHOPIFY_API_SECRET",
    "SHOPIFY_APP_URL",
  ]) {
    assert.match(example, new RegExp(`^${name}=`, "m"));
  }
  assert.match(
    example,
    /^SHOPIFY_API_SECRET="replace-with-shopify-client-secret"$/m,
  );
  assert.doesNotMatch(example, /2026/);
  assert.match(gitignore, /^\.env$/m);
  assert.match(gitignore, /^!\.env\.example$/m);
});

test("scaffold is independent of WordPress and removes template demo features", () => {
  const pkg = JSON.parse(read("package.json"));
  const dependencies = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  };

  assert.equal(
    Object.keys(dependencies).some((name) => name.startsWith("@wordpress/")),
    false,
  );
  assert.equal(existsSync(new URL("app/routes/app.additional.tsx", root)), false);
  assert.equal(
    existsSync(new URL("app/routes/webhooks.products.update.tsx", root)),
    false,
  );

  const indexRoute = read("app/routes/app._index.tsx");
  assert.match(indexRoute, /WelcomeExperience/);
  assert.doesNotMatch(indexRoute, /Scaffold ready/);
  assert.doesNotMatch(indexRoute, /productCreate/);
  assert.doesNotMatch(indexRoute, /Generate a product/);

  const healthRoute = read("app/routes/api.health.ts");
  assert.match(healthRoute, /status: "ok"/);
  assert.match(healthRoute, /service: "sharehaus-shopify"/);

  const dockerfile = read("Dockerfile");
  assert.match(dockerfile, /FROM node:22-alpine AS build/);
  assert.match(dockerfile, /USER node/);
  assert.match(dockerfile, /HEALTHCHECK/);
  assert.match(dockerfile, /\/api\/health/);
  assert.match(dockerfile, /npm run build/);
});

test("onboarding checklist matches the approved reference copy and actions", () => {
  const state = read("app/lib/merchant/state.ts");

  for (const title of [
    "Connect your Shopify store",
    "Connect your Sharehaus business",
    "Create your branded products",
    "Set up fulfillment payments",
    "Publish your products",
  ]) {
    assert.match(state, new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }

  for (const action of [
    "Connect account",
    "Set up products",
    "Set up payments",
    "Publish products",
  ]) {
    assert.match(state, new RegExp(action.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }

  // Actions must target Workspace applications, never the old interstitial.
  assert.doesNotMatch(state, /\/app\/connect/);
  assert.match(state, /kind: "launch"/);
});

test("merchant navigation exposes the approved Sharehaus sections", () => {
  const shell = read("app/routes/app.tsx");

  assert.match(shell, /<NavMenu>/);
  for (const label of [
    "Overview",
    "Products",
    "Orders",
    "Settings",
    "Help &amp; Support",
  ]) {
    assert.match(shell, new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});

test("welcome experience uses the approved Sharehaus copy and verified destinations", () => {
  const welcome = read(
    "app/components/merchant/WelcomeExperience.tsx",
  );

  for (const copy of [
    "Your brand. Your products.",
    "We manufacture and fulfill.",
    "Get started with Sharehaus",
    "Connect existing account",
    "Coffee",
    "Apparel",
    "Drinkware",
    "Create",
    "Publish",
    "Sell",
    "We fulfill",
  ]) {
    assert.match(welcome, new RegExp(copy.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  assert.match(welcome, /destinations\.onboarding/);
  assert.match(welcome, /destinations\.launch\.connectBusiness/);
  assert.doesNotMatch(welcome, /\/app\/connect/);
  assert.match(welcome, /noopener noreferrer/);
});

test("merchant UI removes scaffold, repository, framework and database metadata", () => {
  const files = [
    "app/routes/app.tsx",
    "app/routes/app._index.tsx",
    "app/routes/app.connect.tsx",
    "app/routes/app.products.tsx",
    "app/routes/app.orders.tsx",
    "app/routes/app.settings.tsx",
    "app/routes/app.help.tsx",
    "app/components/merchant/BrandHeader.tsx",
    "app/components/merchant/WelcomeExperience.tsx",
    "app/components/merchant/OnboardingChecklist.tsx",
    "app/components/merchant/MerchantDashboard.tsx",
    "app/components/merchant/ConnectionNotice.tsx",
    "app/components/merchant/SectionHeader.tsx",
  ];

  for (const file of files) {
    const content = read(file);
    assert.doesNotMatch(content, /Scaffold ready/i, file);
    assert.doesNotMatch(content, /Repository:/i, file);
    assert.doesNotMatch(content, /Framework:/i, file);
    assert.doesNotMatch(content, /Database:/i, file);
    assert.doesNotMatch(content, /PostgreSQL/i, file);
    assert.doesNotMatch(content, /React Router/i, file);
  }
});

test("documentation points at canonical Sharehaus governance and commands", () => {
  const readme = read("README.md");
  const agents = read("AGENTS.md");

  for (const doc of [
    "https://github.com/sharehaus/sharehaus-docs",
    "COMMANDMENTS.md",
    "MODULE_OWNERSHIP_AND_CONTRACTS.md",
    "procedures/NEW_MODULE_SCAFFOLDING.md",
  ]) {
    assert.match(readme, new RegExp(doc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  assert.match(readme, /PostgreSQL/);
  assert.match(readme, /npm run build/);
  assert.match(readme, /npm test/);
  assert.match(agents, /COMMANDMENTS\.md/);
  assert.match(agents, /npm run typecheck/);
  assert.match(agents, /npm run lint/);
  assert.match(agents, /npm test/);
  assert.match(agents, /npm run build/);
});
