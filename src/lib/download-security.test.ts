import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  sanitizeDownloadFilename,
  validateDownloadUrl,
} from "@/lib/download-security";

describe("validateDownloadUrl (SSRF protection)", () => {
  const repo = { owner: "PrivateStack-TownHall", repo: "Syllabus" };

  it("allows valid HTTPS raw.githubusercontent.com URLs inside the configured repository", () => {
    const valid = validateDownloadUrl(
      "https://raw.githubusercontent.com/PrivateStack-TownHall/Syllabus/master/1%20-%20JavaScript/JS-00%20-%20Git%20dan%20GitHub/resources/README.md",
      repo,
    );
    assert.ok(valid);
    assert.equal(valid.hostname, "raw.githubusercontent.com");
  });

  it("rejects arbitrary hosts, non-HTTPS protocols, cloud metadata, and other GitHub repos", () => {
    const disallowed = [
      "http://169.254.169.254/latest/meta-data/",
      "https://169.254.169.254/latest/meta-data/",
      "http://localhost:3015/api/programs",
      "file:///etc/passwd",
      "https://evil.example.com/PrivateStack-TownHall/Syllabus/master/file.md",
      "http://raw.githubusercontent.com/PrivateStack-TownHall/Syllabus/master/file.md",
      "https://raw.githubusercontent.com/other-org/other-repo/main/secret.txt",
      "https://raw.githubusercontent.com:8443/PrivateStack-TownHall/Syllabus/master/file.md",
      "https://user:pass@raw.githubusercontent.com/PrivateStack-TownHall/Syllabus/master/file.md",
      "https://raw.githubusercontent.com/PrivateStack-TownHall/Syllabus/master/%2e%2e/%2e%2e/other/repo/file.md",
      "not-a-url",
    ];

    for (const candidate of disallowed) {
      assert.equal(
        validateDownloadUrl(candidate, repo),
        null,
        `Expected URL to be rejected: ${candidate}`,
      );
    }
  });
});

describe("sanitizeDownloadFilename (header injection protection)", () => {
  it("strips quotes, CRLF, and path separators from filenames", () => {
    const injected = new URL(
      "https://raw.githubusercontent.com/org/repo/main/evil%22%0d%0aX-Injected:%201.pdf",
    );
    const filename = sanitizeDownloadFilename(injected);
    assert.equal(filename.includes('"'), false);
    assert.equal(filename.includes("\r"), false);
    assert.equal(filename.includes("\n"), false);
    assert.equal(filename.includes("/"), false);
  });

  it("preserves clean filenames with spaces", () => {
    const clean = new URL(
      "https://raw.githubusercontent.com/org/repo/main/MA%20banner.png",
    );
    assert.equal(sanitizeDownloadFilename(clean), "MA banner.png");
  });
});
