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
      <div class="bar" :style="getBarStyle(item)" />
      <div class="label">{{ item[labelKey] }}</div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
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
})

const limitedData = computed(() => {
  if (props.maxBars !== null) {
    return props.data.slice(0, props.maxBars)
  }
  return props.data
})

const maxValue = computed(() => {
  if (!props.data.length) return 0
  return Math.max(...props.data.map((d) => d[props.valueKey] || 0))
})

function scaledHeight(item) {
  if (maxValue.value === 0) return '0%'
  const value = item[props.valueKey] || 0
  const percent = Math.max((value / maxValue.value) * 100, 2)
  return percent + '%'
}

function darkenColor(color) {
  if (!color || !color.startsWith('#')) return color
  const hex = color.slice(1)
  const num = parseInt(hex, 16)
  const r = Math.max(0, (num >> 16) - 30)
  const g = Math.max(0, ((num >> 8) & 255) - 30)
  const b = Math.max(0, (num & 255) - 30)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

function getBarStyle(item) {
  const style = { height: scaledHeight(item) }
  if (item.color) {
    style.background = `linear-gradient(135deg, ${item.color} 0%, ${darkenColor(item.color)} 100%)`
    style.boxShadow = `0 2px 6px ${item.color}40`
  }
  return style
}

function humanizeValue(minutes) {
  if (!minutes || minutes < 1) return minutes + 'm'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h > 0 && m > 0) return `${h}h ${m}m`
  if (h > 0) return `${h}h`
  return `${m}m`
}
</script>

<style scoped>
.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 200px;
  width: 100%;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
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
  background: linear-gradient(135deg, var(--app-primary) 0%, var(--app-primary-active) 100%);
  min-height: 2px;
  transition: all 0.3s ease;
  border-radius: 2px 2px 0 0;
  position: relative;
  transform-origin: bottom;
  box-shadow: var(--app-shadow-sm);
}

.bar-container:hover .bar {
  filter: brightness(1.15);
  transform: scaleY(1.08);
  box-shadow: var(--app-shadow-md);
}

.label {
  margin-top: 8px;
  text-align: center;
  font-size: 0.75rem;
  color: var(--app-text-muted);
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
  color: var(--app-text-secondary);
  pointer-events: none;
  background: var(--app-bg-primary);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid var(--app-border-color);
}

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
