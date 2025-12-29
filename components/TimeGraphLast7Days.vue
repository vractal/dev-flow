<template>
  <div class="time-graph">
    <h3 v-if="title" class="chart-title">{{ title }}</h3>
    <BarChart :data="chartData" :max-bars="7" />
  </div>
</template>

<script>
import BarChart from './BarChart.vue'

export default {
  name: 'TimeGraphLast7Days',
  components: { BarChart },
  props: {
    entries: { type: Array, required: true },
    title: { type: String, default: '' },
  },
  computed: {
    chartData() {
      // Defensive check for entries
      if (!this.entries || !Array.isArray(this.entries)) {
        return []
      }

      // Generate the last 7 calendar days (including today)
      const today = new Date()
      const last7Days = []

      for (let i = 6; i >= 0; i--) {
        const date = new Date(today)
        date.setDate(today.getDate() - i)
        date.setHours(0, 0, 0, 0)
        last7Days.push(date)
      }

      // Aggregate entries by day
      const dayTotals = {}

      this.entries.forEach((entry) => {
        if (!entry.startTime) return

        const entryDate = new Date(entry.startTime)
        entryDate.setHours(0, 0, 0, 0)
        const dayKey = entryDate.getTime()

        const start = new Date(entry.startTime).getTime()
        const end = entry.endTime
          ? new Date(entry.endTime).getTime()
          : Date.now()
        const duration = (end - start) / 1000 / 60 // minutes

        dayTotals[dayKey] = (dayTotals[dayKey] || 0) + duration
      })

      // Create chart data for each of the last 7 days
      return last7Days.map((date) => {
        const dayKey = date.getTime()
        const value = Math.round(dayTotals[dayKey] || 0)
        const label = date.toLocaleDateString('pt-BR', {
          weekday: 'short',
          day: '2-digit',
          month: '2-digit',
        })

        return {
          label,
          value,
        }
      })
    },
  },
}
</script>

<style scoped>
.time-graph {
  position: relative;
  margin-bottom: 20px;
  padding: 1.5rem;
}

.chart-title {
  color: #c9d1d9;
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 1.5rem 0;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #30363d;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .time-graph {
    padding: 1rem;
    height: 320px;
    margin-bottom: 15px;
  }

  .chart-title {
    font-size: 0.8rem;
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
  }
}
</style>
