<template>
  <div>
    <b-container fluid>
      <h1 class="mb-4">Time Reports</h1>
      <time-reports />
    </b-container>
  </div>
</template>

<script>
import TimeReports from '@/components/timetracking/TimeReports.vue'

export default {
  components: {
    TimeReports
  },
  middleware: 'auth'
}
</script>