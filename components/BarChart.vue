<template>
  <div class="bar-chart">
    <div
      v-for="(item, index) in limitedData"
      :key="index"
      class="bar-container"
    >
      <div
        v-if="item[valueKey] !== undefined && item[valueKey] !== null"
        class="bar-value"
      >
        {{ humanizeValue(item[valueKey]) }}
      </div>
      <div class="bar" :style="getBarStyle(item)"></div>
      <div class="label">{{ item[labelKey] }}</div>
    </div>
    <!-- end bar-container -->
  </div>
</template>

<script>
export default {
  name: 'BarChart',
  props: {
    data: {
      type: Array,
      default: () => [],
    },
    maxBars: {
      type: Number,
      default: null,
    },
    labelKey: {
      type: String,
      default: 'label',
    },
    valueKey: {
      type: String,
      default: 'value',
    },
  },
  computed: {
    limitedData() {
      if (this.maxBars !== null) {
        return this.data.slice(0, this.maxBars)
      }
      return this.data
    },
    maxValue() {
      if (!this.data.length) return 0
      return Math.max(...this.data.map((d) => d[this.valueKey] || 0))
    },
  },
  methods: {
    scaledHeight(item) {
      if (this.maxValue === 0) return '0%'
      const value = item[this.valueKey] || 0
      // Ensure a minimum visible height of 2%
      const percent = Math.max((value / this.maxValue) * 100, 2)
      return percent + '%'
    },
    getBarStyle(item) {
      const style = { height: this.scaledHeight(item) }
      if (item.color) {
        style.background = `linear-gradient(135deg, ${
          item.color
        } 0%, ${this.darkenColor(item.color)} 100%)`
        style.boxShadow = `0 2px 6px ${item.color}40`
      }
      return style
    },
    darkenColor(color) {
      // Simple color darkening for gradient
      if (!color || !color.startsWith('#')) return color
      const hex = color.slice(1)
      const num = parseInt(hex, 16)
      const r = Math.max(0, (num >> 16) - 30)
      const g = Math.max(0, ((num >> 8) & 255) - 30)
      const b = Math.max(0, (num & 255) - 30)
      return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
    },
    humanizeValue(minutes) {
      if (!minutes || minutes < 1) return minutes + 'm'
      const h = Math.floor(minutes / 60)
      const m = minutes % 60
      if (h > 0 && m > 0) return `${h}h ${m}m`
      if (h > 0) return `${h}h`
      return `${m}m`
    },
  },
}
</script>

<style scoped>
.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 200px;
  width: 100%;
  background: rgba(13, 17, 23, 0.3);
  border: 1px solid #30363d;
  border-radius: 0.5rem;
  padding: 1rem;
  position: relative;
}

.bar-container {
  flex: 1;
  margin: 0 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  justify-content: flex-end;
  position: relative;
}

.bar {
  width: 100%;
  background: linear-gradient(135deg, #02d35f 0%, #01b84f 100%);
  min-height: 2px;
  transition: all 0.3s ease;
  border-radius: 2px 2px 0 0;
  position: relative;
  transform-origin: bottom;
  box-shadow: 0 2px 6px rgba(2, 211, 95, 0.25);
}

.bar-container:hover .bar {
  filter: brightness(1.15);
  transform: scaleY(1.08);
  box-shadow: 0 4px 12px rgba(2, 211, 95, 0.4);
}

.bar-chart.debug .bar {
  border: 1px dashed #f00;
}

.label {
  margin-top: 8px;
  text-align: center;
  font-size: 0.75rem;
  color: #8b949e;
  font-weight: 500;
  word-wrap: break-word;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.bar-value {
  font-size: 0.75rem;
  margin-bottom: 6px;
  text-align: center;
  font-weight: 600;
  white-space: nowrap;
  color: #c9d1d9;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
  pointer-events: none;
  background: rgba(13, 17, 23, 0.8);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid #30363d;
}

.bar-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  flex-grow: 1;
  width: 100%;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .bar-chart {
    height: 160px;
    padding: 0.75rem;
  }

  .bar-value {
    font-size: 0.7rem;
    padding: 1px 4px;
  }

  .label {
    font-size: 0.7rem;
    margin-top: 6px;
  }

  .bar-container {
    margin: 0 2px;
  }
}
</style>
