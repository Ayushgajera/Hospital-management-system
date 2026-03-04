import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { useTheme } from '@/hooks/useTheme'

ChartJS.register(ArcElement, Tooltip, Legend)

const DEFAULT_COLORS = [
  '#3b82f6', '#ef4444', '#22c55e', '#f59e0b',
  '#8b5cf6', '#ec4899', '#06b6d4', '#f97316',
  '#14b8a6', '#6366f1',
]

export function DoughnutChart({ labels, data, backgroundColor, title, height = 300, cutout = '60%' }) {
  const { isDark } = useTheme()

  const textColor = isDark ? '#94a3b8' : '#64748b'
  const borderColor = isDark ? '#1e293b' : '#ffffff'

  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: backgroundColor || DEFAULT_COLORS.slice(0, labels?.length),
        borderWidth: 2,
        borderColor,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif" }, padding: 16 },
      },
      title: title
        ? { display: true, text: title, color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 14 } }
        : { display: false },
    },
  }

  return (
    <div style={{ height }}>
      <Doughnut data={chartData} options={options} />
    </div>
  )
}
