<template>
  <div class="time-graph">
    <BarChart :data="chartData" :max-bars="maxBars" />
  </div>
</template>

<script>
import BarChart from './BarChart.vue'
export default {
  name: 'TimeGraph',
  components: { BarChart },
  props: {
    labels: { type: Array, required: true },
    values: { type: Array, required: true },
    maxBars: { type: Number, default: null },
  },
  computed: {
    chartData() {
      const data = this.labels.map((label, i) => ({
        label,
        value: this.values[i] || 0,
      }))
      // Keep only the last 7 items
      return data.slice(-7)
    },
  },
}
</script>

<style scoped>
.time-graph {
  position: relative;
  height: 400px;
  background: linear-gradient(135deg, #161b22 0%, #21262d 100%);
  border: 1px solid #30363d;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .time-graph {
    padding: 1rem;
    height: 320px;
    margin-bottom: 15px;
  }
}
</style>
