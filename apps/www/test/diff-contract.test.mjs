import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));
const diffSrcDir = join(repoRoot, "apps/www/src/features/diff");
const sharedDiffSrcDir = join(repoRoot, "packages/jsoncrack-react/src/diff");

function readRepoFile(...segments) {
  return readFileSync(join(repoRoot, ...segments), "utf8");
}

function collectSourceFiles(directory, extensions) {
  const files = [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath, extensions));
    } else if (extensions.some(extension => entry.name.endsWith(extension))) {
      files.push(fullPath);
    }
  }

  return files.sort();
}

function extractStyledBlock(source, componentName) {
  const marker = `export const ${componentName} = styled`;
  const markerIndex = source.indexOf(marker);
  assert.notEqual(markerIndex, -1, `Expected exported styled component ${componentName}`);

  const templateStart = source.indexOf("`", markerIndex);
  assert.notEqual(templateStart, -1, `Expected styled template for ${componentName}`);

  const templateEnd = source.indexOf("`", templateStart + 1);
  assert.notEqual(templateEnd, -1, `Expected closing styled template for ${componentName}`);

  return source.slice(templateStart + 1, templateEnd);
}

function extractBlockAfter(source, marker) {
  const markerIndex = source.indexOf(marker);
  assert.notEqual(markerIndex, -1, `Expected ${marker}`);

  const openIndex = source.indexOf("{", markerIndex);
  assert.notEqual(openIndex, -1, `Expected block after ${marker}`);

  let depth = 0;

  for (let index = openIndex; index < source.length; index += 1) {
    if (source[index] === "{") {
      depth += 1;
    } else if (source[index] === "}") {
      depth -= 1;
      if (depth === 0) {
        return source.slice(openIndex, index + 1);
      }
    }
  }

  assert.fail(`Unclosed block after ${marker}`);
}

function hasDeclaration(block, property, value) {
  const escapedValue = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`${property}\\s*:\\s*${escapedValue}\\s*;`).test(block);
}

test("diff sources keep JSON input local and avoid network or browser storage APIs", () => {
  const sourceFiles = collectSourceFiles(diffSrcDir, [".ts", ".tsx"]);
  const forbiddenTokens = [
    "fetch(",
    "XMLHttpRequest",
    "sendBeacon",
    "localStorage",
    "sessionStorage",
    "dangerouslySetInnerHTML",
  ];

  assert.ok(sourceFiles.length > 0, "Expected diff source files");

  for (const filePath of sourceFiles) {
    const source = readFileSync(filePath, "utf8");
    const displayPath = relative(repoRoot, filePath);

    for (const token of forbiddenTokens) {
      assert.equal(
        source.includes(token),
        false,
        `${displayPath} must not contain ${token}`
      );
    }
  }

  const useDiffComparison = readRepoFile("apps/www/src/features/diff/useDiffComparison.ts");

  assert.match(useDiffComparison, /\.endsWith\("\.json"\)/);
  assert.match(useDiffComparison, /await\s+file\.text\(\)/);
  assert.ok(
    useDiffComparison.includes("Only .json files are supported. Choose a local JSON file."),
    "Expected the exact unsupported-file message"
  );
  assert.ok(
    useDiffComparison.includes(
      "The selected file could not be read. Please choose the file again."
    ),
    "Expected the exact unreadable-file message"
  );
});

test("shared diff module stays React/DOM/app independent and is consumed by www", () => {
  const sharedFiles = collectSourceFiles(sharedDiffSrcDir, [".ts"]);
  const forbiddenImport =
    /(?:from\s+|import\s*\()\s*["'](?:react|react-dom|styled-components)(?:\/[^"']*)?["']/;
  const forbiddenAppImport =
    /(?:from\s+|import\s*\()\s*["'][^"']*apps\/www[^"']*["']/;

  assert.ok(sharedFiles.length > 0, "Expected shared diff source files");

  for (const filePath of sharedFiles) {
    const source = readFileSync(filePath, "utf8");
    const displayPath = relative(repoRoot, filePath);

    assert.doesNotMatch(source, forbiddenImport, `${displayPath} must stay React-free`);
    assert.doesNotMatch(
      source,
      forbiddenAppImport,
      `${displayPath} must not import www application code`
    );
    assert.doesNotMatch(
      source,
      /\b(?:window|document)\./,
      `${displayPath} must not use browser DOM globals`
    );
  }

  const wwwFiles = collectSourceFiles(diffSrcDir, [".ts", ".tsx"]);
  const consumers = wwwFiles.filter(filePath =>
    /from\s+["']jsoncrack-react\/diff["']/.test(readFileSync(filePath, "utf8"))
  );

  assert.ok(consumers.length > 0, "Expected www diff code to consume jsoncrack-react/diff");
});

test("diff UI wiring preserves side ARIA errors, stale notice, view reset, and four diff states", () => {
  const inputPanel = readRepoFile("apps/www/src/features/diff/DiffInputPanel.tsx");
  const result = readRepoFile("apps/www/src/features/diff/DiffResult.tsx");
  const page = readRepoFile("apps/www/src/features/diff/DiffPage.tsx");
  const palette = readRepoFile("apps/www/src/features/diff/palette.ts");
  const legend = readRepoFile("apps/www/src/features/diff/DiffLegend.tsx");

  assert.ok(inputPanel.includes("aria-invalid"), "DiffInputPanel must expose aria-invalid");
  assert.ok(
    inputPanel.includes("aria-describedby"),
    "DiffInputPanel must expose aria-describedby"
  );
  assert.ok(inputPanel.includes('role="alert"'), "DiffInputPanel must use role=alert");
  assert.ok(inputPanel.includes("${side}-error"), "DiffInputPanel must associate ${side}-error");
  assert.ok(inputPanel.includes("id={errorId}"), "DiffInputPanel error must use the side error id");
  assert.ok(
    inputPanel.includes("aria-describedby={error ? errorId : undefined}"),
    "DiffInputPanel textarea must point to the side error id"
  );

  assert.ok(result.includes("getStaleNotice"), "DiffResult must use getStaleNotice");
  assert.ok(
    result.includes('data-testid="stale-result-notice"'),
    "DiffResult must expose the stale-result-notice test hook"
  );
  assert.ok(result.includes('role="status"'), "DiffResult stale notice must use role=status");

  const handleSubmit = extractBlockAfter(page, "const handleSubmit");
  assert.match(handleSubmit, /setViewMode\("canvas"\)/);
  assert.match(handleSubmit, /setOnlyChanges\(true\)/);
  assert.match(handleSubmit, /setResetViewportToken\(token\s*=>\s*token\s*\+\s*1\)/);
  assert.match(handleSubmit, /void\s+compare\(\)/);

  const directStatuses = palette.match(/DIRECT_DIFF_STATUSES[^=]*=\s*\[([\s\S]*?)\];/);
  assert.ok(directStatuses, "palette.ts must export DIRECT_DIFF_STATUSES");

  for (const status of ["added", "removed", "changed", "typeChanged"]) {
    assert.ok(
      directStatuses[1].includes(`"${status}"`),
      `DIRECT_DIFF_STATUSES must include ${status}`
    );
    assert.match(
      palette,
      new RegExp(`(?:^|\\s)${status}\\s*:`),
      `DIFF_STATUS_META must define ${status}`
    );
  }

  assert.ok(legend.includes("DIRECT_DIFF_STATUSES.map"), "DiffLegend must render all direct states");
  assert.ok(legend.includes("DIFF_STATUS_META"), "DiffLegend must use shared status metadata");
});

test("S-02 limit UI retains existing limit title and node-count copy", () => {
  const limitExceeded = readRepoFile("apps/www/src/features/diff/DiffLimitExceeded.tsx");

  assert.ok(
    limitExceeded.includes("Diff result exceeds the node limit"),
    "Expected existing limit title copy"
  );
  assert.ok(
    limitExceeded.includes("The merged diff graph contains"),
    "Expected existing node-count copy"
  );
  assert.ok(limitExceeded.includes("{nodeCount}"), "Expected nodeCount copy");
  assert.ok(limitExceeded.includes("{limit}"), "Expected limit copy");
});

test("S-01 styles provide 360px wrapping while preserving existing breakpoints and tokens", () => {
  const styles = readRepoFile("apps/www/src/features/diff/styles.ts");
  const missing = [];
  const checkDeclaration = (componentName, block, property, value) => {
    if (!hasDeclaration(block, property, value)) {
      missing.push(`${componentName}: ${property}: ${value};`);
    }
  };
  const checkPreserved = (label, pattern) => {
    if (!pattern.test(styles)) {
      missing.push(`styles.ts must preserve ${label}`);
    }
  };

  const resultHeader = extractStyledBlock(styles, "ResultHeader");
  const resultTitle = extractStyledBlock(styles, "ResultTitle");
  const statusBadge = extractStyledBlock(styles, "StatusBadge");
  const statusText = extractStyledBlock(styles, "StatusText");
  const fieldError = extractStyledBlock(styles, "FieldError");
  const staleNotice = extractStyledBlock(styles, "StaleNotice");

  checkDeclaration("ResultHeader", resultHeader, "flex-wrap", "wrap");
  checkDeclaration("ResultHeader", resultHeader, "min-width", "0");
  checkDeclaration("ResultTitle", resultTitle, "min-width", "0");
  checkDeclaration("ResultTitle", resultTitle, "overflow-wrap", "anywhere");
  checkDeclaration("StatusBadge", statusBadge, "max-width", "100%");
  checkDeclaration("StatusText", statusText, "min-width", "0");
  checkDeclaration("StatusText", statusText, "max-width", "100%");
  checkDeclaration("StatusText", statusText, "overflow-wrap", "anywhere");
  checkDeclaration("FieldError", fieldError, "min-width", "0");
  checkDeclaration("FieldError", fieldError, "overflow-wrap", "anywhere");
  checkDeclaration("FieldError", fieldError, "word-break", "break-word");
  checkDeclaration("StaleNotice", staleNotice, "min-width", "0");
  checkDeclaration("StaleNotice", staleNotice, "overflow-wrap", "anywhere");
  checkDeclaration("StaleNotice", staleNotice, "word-break", "break-word");

  const statusBadgeMediaMarker = "@media only screen and (max-width: 480px)";
  const statusBadgeMediaIndex = statusBadge.indexOf(statusBadgeMediaMarker);

  if (statusBadgeMediaIndex === -1) {
    missing.push("StatusBadge: @media only screen and (max-width: 480px)");
  } else {
    const statusBadgeMedia = statusBadge.slice(statusBadgeMediaIndex);

    if (!/white-space\s*:\s*normal\s*;/.test(statusBadgeMedia)) {
      missing.push("StatusBadge @media 480px: white-space: normal;");
    }
    if (!/overflow-wrap\s*:\s*anywhere\s*;/.test(statusBadgeMedia)) {
      missing.push("StatusBadge @media 480px: overflow-wrap: anywhere;");
    }
  }

  for (const token of ["#fff5f5", "#fecaca", "#991b1b"]) {
    if (!fieldError.includes(token)) {
      missing.push(`FieldError must retain ${token}`);
    }
  }

  for (const token of ["#fffbeb", "#fde68a", "#92400e"]) {
    if (!staleNotice.includes(token)) {
      missing.push(`StaleNotice must retain ${token}`);
    }
  }

  checkPreserved("max-width: 820px", /max-width\s*:\s*820px/);
  checkPreserved("max-width: 768px", /max-width\s*:\s*768px/);
  checkPreserved("max-width: 480px", /max-width\s*:\s*480px/);
  checkPreserved("min-height: 160px", /min-height\s*:\s*160px\s*;/);
  checkPreserved("height: 440px", /(?:^|\s)height\s*:\s*440px\s*;/m);

  if (!styles.includes('from "./palette"') || !styles.includes("DIFF_STATUS_META")) {
    missing.push("styles.ts must retain diff palette references");
  }

  assert.deepEqual(missing, [], `Missing 360px style rules:\n${missing.join("\n")}`);
});
