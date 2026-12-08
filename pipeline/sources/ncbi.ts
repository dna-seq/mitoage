/** NCBI E-utilities efetch of GenBank records, cached per accession under data/cache/genbank. */
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { cachePath, fetchWithRetry, rateLimiter } from "../lib/cache";
import { splitRecords } from "../lib/genbank";

const EFETCH = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi";
const TOOL = "mitoage-data-pipeline";
const BATCH = 100;

const gbPath = (acc: string) => cachePath("genbank", `${acc}.gb`);

/**
 * The cached file for an accession. Records are cached under their VERSION (`AF039066.1`), but a caller may
 * hold an accession without one — a RefSeq COMMENT names its source that way (RM25 item 8). An unversioned
 * accession resolves to the highest version cached for it; null when none is.
 */
function cachedPath(acc: string): string | null {
  const exact = gbPath(acc);
  if (existsSync(exact)) return exact;
  if (acc.includes(".")) return null;
  const dir = dirname(gbPath(acc));
  if (!existsSync(dir)) return null;
  const versions = readdirSync(dir)
    .map((f) => new RegExp(`^${acc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.(\\d+)\\.gb$`).exec(f))
    .filter((m): m is RegExpExecArray => m !== null)
    .sort((a, b) => Number(b[1]) - Number(a[1]));
  return versions.length ? join(dir, versions[0]![0]) : null;
}

/**
 * Ensure every accession (with version) is cached. Returns accession -> GenBank text
 * for the ones available; failures are reported in `failed`.
 */
export async function fetchGenBank(accessions: string[]): Promise<{ texts: Map<string, string>; failed: string[] }> {
  const texts = new Map<string, string>();
  const missing = accessions.filter((a) => cachedPath(a) === null);
  if (missing.length) {
    console.log(`  NCBI efetch: ${missing.length} of ${accessions.length} records not cached, fetching in batches of ${BATCH}`);
  }
  const limit = rateLimiter(2.5);
  for (let i = 0; i < missing.length; i += BATCH) {
    const batch = missing.slice(i, i + BATCH);
    await limit();
    const body = new URLSearchParams({
      db: "nuccore",
      rettype: "gbwithparts",
      retmode: "text",
      tool: TOOL,
      id: batch.join(","),
    });
    try {
      const res = await fetchWithRetry(EFETCH, {
        method: "POST",
        body,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      const text = await res.text();
      const records = splitRecords(text);
      for (const rec of records) {
        const ver = /^VERSION\s+(\S+)/m.exec(rec)?.[1];
        // A batch may ask by version (`NC_003162.1`) or without one (`AF039066`); the record is cached under
        // its own VERSION either way, and `cachedPath` finds it back for both forms.
        if (ver && (batch.includes(ver) || batch.includes(ver.split(".")[0]!))) await Bun.write(gbPath(ver), rec);
      }
      console.log(`    batch ${i / BATCH + 1}/${Math.ceil(missing.length / BATCH)}: ${records.length} records`);
    } catch (e) {
      console.warn(`    batch ${i / BATCH + 1} failed: ${(e as Error).message}`);
    }
  }
  const failed: string[] = [];
  for (const acc of accessions) {
    const p = cachedPath(acc);
    if (p !== null) texts.set(acc, await Bun.file(p).text());
    else failed.push(acc);
  }
  return { texts, failed };
}
