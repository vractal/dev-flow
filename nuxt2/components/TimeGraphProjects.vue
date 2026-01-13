<template>
  <div class="time-graph">
    <h3 v-if="title" class="chart-title">{{ title }}</h3>
    <BarChart :data="chartData" :max-bars="maxBars" />
  </div>
</template>

<script>
import BarChart from './BarChart.vue'

export default {
  name: 'TimeGraphProjects',
  components: { BarChart },
  props: {
    labels: { type: Array, required: true },
    values: { type: Array, required: true },
    colors: { type: Array, default: () => [] },
    maxBars: { type: Number, default: null },
    title: { type: String, default: '' },
  },
  computed: {
    chartData() {
      return this.labels.map((label, i) => ({
        label,
        value: this.values[i] || 0,
        color: this.colors[i] || null,
      }))
    },
  },
}
</script>

<style scoped>
.time-graph {
  position: relative;
  height: 400px;
  padding: 1.5rem;
  margin-bottom: 20px;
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
