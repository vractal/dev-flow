import Card from '~/server/models/Card'
import mongoose from 'mongoose'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  const matchStage: Record<string, any> = { archived: false }

  if (query.organizationId) {
    matchStage.organization = new mongoose.Types.ObjectId(String(query.organizationId))
  }

  const results: Record<string, any> = { filter: matchStage }

  try {
    // Get the raw db connection
    const db = mongoose.connection.db

    // Get index info using listIndexes
    try {
      const indexCursor = db.collection('cards').listIndexes()
      const indexes = await indexCursor.toArray()
      results.indexes = indexes.map((idx: any) => ({
        name: idx.name,
        key: idx.key,
      }))
    } catch (e: any) {
      results.indexError = e.message
    }

    // Count documents
    try {
      results.counts = {
        totalDocuments: await db.collection('cards').countDocuments({}),
        matchingDocuments: await db.collection('cards').countDocuments(matchStage),
      }
    } catch (e: any) {
      results.countError = e.message
    }

    // Run explain
    try {
      const explainResult = await db.collection('cards')
        .find(matchStage)
        .sort({ order: 1, createdAt: -1 })
        .explain('executionStats')

      results.queryPlan = {
        winningPlan: explainResult.queryPlanner?.winningPlan?.stage,
        inputStage: explainResult.queryPlanner?.winningPlan?.inputStage?.stage,
        indexName: explainResult.queryPlanner?.winningPlan?.inputStage?.indexName ||
                   explainResult.queryPlanner?.winningPlan?.inputStage?.inputStage?.indexName,
      }
      results.executionStats = {
        nReturned: explainResult.executionStats?.nReturned,
        executionTimeMillis: explainResult.executionStats?.executionTimeMillis,
        totalKeysExamined: explainResult.executionStats?.totalKeysExamined,
        totalDocsExamined: explainResult.executionStats?.totalDocsExamined,
      }
    } catch (e: any) {
      results.explainError = e.message
    }

    // Time a real query
    try {
      const t0 = Date.now()
      const cards = await Card.find(matchStage)
        .select('organization title status project members order createdAt due_date tags time_spent time_estimate note test_instructions reviewed')
        .sort({ order: 1, createdAt: -1 })
        .lean()
      const t1 = Date.now()

      results.realQuery = {
        timeMs: t1 - t0,
        cardCount: cards.length,
        sampleCardSize: cards.length > 0 ? JSON.stringify(cards[0]).length : 0,
        estimatedPayloadKB: cards.length > 0 ? ((JSON.stringify(cards[0]).length * cards.length) / 1024).toFixed(1) : 0,
      }
    } catch (e: any) {
      results.queryError = e.message
    }

    return results
  } catch (error: any) {
    console.error('[API /cards/debug] Error:', error)
    return {
      error: error.message,
      stack: error.stack,
    }
  }
})
