import { Pinecone } from "@pinecone-database/pinecone";

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

const RecallAiIndex = pc.Index("recall-ai");

async function createVectorMemory({ vectors, messageId, metadata }) {
  await RecallAiIndex.upsert({
    records: [
      {
        id: String(messageId),
        values: vectors,
        metadata,
      },
    ],
  });

  console.log("VECTOR UPSERT SUCCESS");
}
async function queryVectorMemory({ queryVector, limit = 5, metadata }) {
  const data = await RecallAiIndex.query({
    vector: queryVector,
    topK: limit, //closest point chiaye hote h vector ke
    includeMetadata: true,
    filter: metadata ? { metadata } : undefined,
  });

  return data.matches;
}

export { createVectorMemory, queryVectorMemory };
