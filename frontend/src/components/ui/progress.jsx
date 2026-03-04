import { Progress as AntProgress } from 'antd'
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

const Progress = forwardRef(({ className, value, ...props }, ref) => (
  <div ref={ref} className={cn('', className)}>
    <AntProgress
      percent={value || 0}
      showInfo={false}
      strokeColor="#2563eb"
      trailColor="rgba(241,245,249,0.5)"
      size="small"
      {...props}
    />
  </div>
))
Progress.displayName = 'Progress'

export { Progress }
