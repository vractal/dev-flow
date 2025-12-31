import Report from '~/server/models/Report'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ statusCode: 400, message: 'Report ID is required' })
  }

  try {
    const deletedReport = await Report.findByIdAndDelete(id)

    if (!deletedReport) {
      throw createError({ statusCode: 404, message: 'Relatorio nao encontrado' })
    }

    return { message: 'Relatorio excluido com sucesso' }
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
