export interface IndexableArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  kind: string;
  content: string;
}

export interface RetrievedPassage {
  articleId: string;
  slug: string;
  title: string;
  category: string;
  kind: string;
  score: number;
  idfCoverage: number;
  matchedTerms: string[];
  excerpt: string;
}

export interface RetrieveOptions {
  limit?: number;
  minScore?: number;
  minIdfCoverage?: number;
}

export interface Retriever {
  retrieve(
    query: string,
    corpus: IndexableArticle[],
    options?: RetrieveOptions
  ): Promise<RetrievedPassage[]>;
}

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "being", "but", "by",
  "can", "could", "did", "do", "does", "doing", "done", "for", "from", "get",
  "got", "had", "has", "have", "having", "he", "her", "here", "hers", "him",
  "his", "how", "i", "if", "in", "into", "is", "it", "its", "just", "make",
  "may", "me", "might", "more", "most", "my", "need", "no", "not", "of", "on",
  "or", "our", "out", "over", "please", "she", "should", "so", "some", "such",
  "tell", "than", "that", "the", "their", "them", "then", "there", "these",
  "they", "this", "those", "through", "to", "too", "under", "up", "use",
  "using", "very", "want", "was", "we", "were", "what", "when", "where",
  "which", "while", "who", "whom", "why", "will", "with", "without", "would",
  "you", "your", "yours",
]);

// Light suffix normalization keeps search predictable without a full Porter stemmer
export function stemToken(token: string): string {
  if (token.length <= 3) return token;

  if (token.endsWith("ies") && token.length > 4) {
    return `${token.slice(0, -3)}y`;
  }
  if (token.endsWith("ches") || token.endsWith("shes") || token.endsWith("xes") || token.endsWith("ses")) {
    if (token.length > 4) return token.slice(0, -2);
  }
  if (token.endsWith("ing") && token.length > 5) {
    const base = token.slice(0, -3);
    // Collapse doubled consonant like "syncing" -> "sync" or "tagging" -> "tag"
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) {
      return base.slice(0, -1);
    }
    return base;
  }
  if (token.endsWith("ed") && token.length > 4) {
    const base = token.slice(0, -2);
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) {
      return base.slice(0, -1);
    }
    return base;
  }
  if (token.endsWith("s") && !token.endsWith("ss") && !token.endsWith("us") && token.length > 3) {
    return token.slice(0, -1);
  }
  return token;
}

export function tokenize(text: string): string[] {
  const raw = text.toLowerCase().match(/[a-z0-9]+/g);
  if (!raw) return [];
  const tokens: string[] = [];
  for (const word of raw) {
    if (word.length < 2) continue;
    if (STOP_WORDS.has(word)) continue;
    const stemmed = stemToken(word);
    if (stemmed.length >= 2 && !STOP_WORDS.has(stemmed)) {
      tokens.push(stemmed);
    }
  }
  return tokens;
}

function cleanMarkdownLine(text: string): string {
  return text
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

export function extractBestPassage(
  content: string,
  queryTerms: string[],
  idfMap: Map<string, number>
): string {
  const blocks = content
    .split(/\n{2,}/)
    .map((block) => cleanMarkdownLine(block))
    .filter((block) => block.length > 0);

  if (blocks.length === 0) return "";

  const uniqueQuery = new Set(queryTerms);
  let bestBlock = blocks[0];
  let bestScore = -1;

  for (const block of blocks) {
    const blockTokens = new Set(tokenize(block));
    let score = 0;
    let hits = 0;
    for (const term of uniqueQuery) {
      if (blockTokens.has(term)) {
        hits += 1;
        score += idfMap.get(term) ?? 1;
      }
    }
    // Slight preference for substantive paragraphs over one-line labels
    if (block.length > 45 && hits > 0) {
      score += 0.15;
    }
    if (score > bestScore) {
      bestScore = score;
      bestBlock = block;
    }
  }

  const normalized = bestBlock.replace(/\s+/g, " ").trim();
  if (normalized.length <= 420) return normalized;

  const clipped = normalized.slice(0, 420);
  const lastPeriod = clipped.lastIndexOf(". ");
  if (lastPeriod > 180) {
    return clipped.slice(0, lastPeriod + 1);
  }
  return `${clipped.trimEnd()}...`;
}

/**
 * Local Okapi BM25 retriever with field weighting (title > category > body).
 * Implements the Retriever interface so a vector store such as pgvector
 * can replace it later without changing the ask endpoint or UI.
 */
export class BM25Retriever implements Retriever {
  private readonly k1 = 1.2;
  private readonly b = 0.75;
  private readonly titleWeight = 3.0;
  private readonly categoryWeight = 1.5;
  private readonly bodyWeight = 1.0;

  async retrieve(
    query: string,
    corpus: IndexableArticle[],
    options: RetrieveOptions = {}
  ): Promise<RetrievedPassage[]> {
    const N = corpus.length;
    const limit = options.limit ?? 3;
    // Scale BM25+ score floor smoothly for tiny knowledge bases (1-3 docs), where IDF is naturally compressed
    const defaultMinScore = N <= 2 ? 0.42 : N === 3 ? 0.78 : 1.1;
    const minScore = options.minScore ?? defaultMinScore;
    const minIdfCoverage = options.minIdfCoverage ?? 0.34;

    const queryTokens = Array.from(new Set(tokenize(query)));
    if (queryTokens.length === 0 || N === 0) {
      return [];
    }
    const docs = corpus.map((article) => {
      const titleTokens = tokenize(article.title);
      const categoryTokens = tokenize(article.category);
      const bodyTokens = tokenize(article.content);

      const tf = new Map<string, number>();
      const addWeighted = (tokens: string[], weight: number) => {
        for (const t of tokens) {
          tf.set(t, (tf.get(t) ?? 0) + weight);
        }
      };

      addWeighted(titleTokens, this.titleWeight);
      addWeighted(categoryTokens, this.categoryWeight);
      addWeighted(bodyTokens, this.bodyWeight);

      const weightedLength =
        titleTokens.length * this.titleWeight +
        categoryTokens.length * this.categoryWeight +
        bodyTokens.length * this.bodyWeight;

      return { article, tf, weightedLength };
    });

    const totalLength = docs.reduce((sum, d) => sum + d.weightedLength, 0);
    const avgdl = totalLength / N || 1;

    const df = new Map<string, number>();
    for (const doc of docs) {
      for (const term of doc.tf.keys()) {
        df.set(term, (df.get(term) ?? 0) + 1);
      }
    }

    const idfMap = new Map<string, number>();
    // Smooth BM25+ IDF keeps weights positive on small knowledge bases
    const oovIdf = Math.log(1 + (N + 0.5) / 0.5);
    for (const term of queryTokens) {
      const docFreq = df.get(term);
      if (!docFreq) {
        idfMap.set(term, oovIdf);
      } else {
        idfMap.set(term, Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5)));
      }
    }

    const totalQueryIdf = queryTokens.reduce(
      (sum, term) => sum + (idfMap.get(term) ?? oovIdf),
      0
    );

    const scored: RetrievedPassage[] = [];

    for (const doc of docs) {
      let bm25Score = 0;
      let matchedIdf = 0;
      const matchedTerms: string[] = [];

      for (const term of queryTokens) {
        const termFreq = doc.tf.get(term) ?? 0;
        if (termFreq <= 0) continue;

        const idf = idfMap.get(term) ?? 0;
        const norm = 1 - this.b + this.b * (doc.weightedLength / avgdl);
        const tfNorm = (termFreq * (this.k1 + 1)) / (termFreq + this.k1 * norm);

        bm25Score += idf * tfNorm;
        matchedIdf += idf;
        matchedTerms.push(term);
      }

      if (matchedTerms.length === 0) continue;

      const minTermsRequired = Math.min(2, queryTokens.length);
      const idfCoverage = totalQueryIdf > 0 ? matchedIdf / totalQueryIdf : 0;

      if (matchedTerms.length < minTermsRequired) continue;
      if (idfCoverage < minIdfCoverage) continue;
      if (bm25Score < minScore) continue;

      scored.push({
        articleId: doc.article.id,
        slug: doc.article.slug,
        title: doc.article.title,
        category: doc.article.category,
        kind: doc.article.kind,
        score: Number(bm25Score.toFixed(4)),
        idfCoverage: Number(idfCoverage.toFixed(4)),
        matchedTerms,
        excerpt: extractBestPassage(doc.article.content, queryTokens, idfMap),
      });
    }

    scored.sort((a, b) => b.score - a.score);
    if (scored.length === 0) return [];

    // Keep citations tightly focused on articles close to the top hit
    const topScore = scored[0].score;
    return scored
      .filter((item, idx) => idx === 0 || item.score >= topScore * 0.55)
      .slice(0, limit);
  }
}

export const defaultRetriever: Retriever = new BM25Retriever();
