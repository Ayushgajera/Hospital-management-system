import { Spin } from 'antd'
import { LoadingOutlined } from '@ant-design/icons'
import { cn } from '@/lib/utils'

export function LoadingSpinner({ fullPage = false, className, size = 'default' }) {
  const sizeMap = { small: 24, default: 32, large: 48 }
  const indicator = <LoadingOutlined style={{ fontSize: sizeMap[size] || 32 }} spin />

  if (fullPage) {
    return (
      <div className={cn('flex h-screen w-full items-center justify-center', className)}>
        <Spin indicator={indicator} />
      </div>
    )
  }

  return <Spin indicator={indicator} className={className} />
}
