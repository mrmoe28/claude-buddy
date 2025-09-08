'use client'

import { useEffect, useRef } from 'react'

interface AudioVisualizationProps {
  isActive: boolean
  audioLevel?: number
}

export function AudioVisualization({ isActive, audioLevel = 0.5 }: AudioVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationFrameRef = useRef<number>()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = () => {
      const width = canvas.width
      const height = canvas.height
      
      // Clear canvas
      ctx.clearRect(0, 0, width, height)
      
      if (!isActive) return

      // Create gradient
      const gradient = ctx.createLinearGradient(0, 0, width, 0)
      gradient.addColorStop(0, '#FF6B35')
      gradient.addColorStop(0.5, '#FF8C65')
      gradient.addColorStop(1, '#FF6B35')

      // Draw audio bars
      const barCount = 20
      const barWidth = 3
      const barSpacing = 4
      const totalWidth = (barWidth + barSpacing) * barCount - barSpacing
      const startX = (width - totalWidth) / 2

      for (let i = 0; i < barCount; i++) {
        const x = startX + i * (barWidth + barSpacing)
        
        // Create varying heights with some randomness for visual effect
        const baseHeight = Math.sin((i / barCount) * Math.PI) * 0.7 + 0.3
        const randomFactor = Math.sin(Date.now() * 0.01 + i * 0.5) * 0.3 + 0.7
        const barHeight = (height * 0.8) * baseHeight * randomFactor * audioLevel
        
        const y = (height - barHeight) / 2

        ctx.fillStyle = gradient
        ctx.fillRect(x, y, barWidth, barHeight)
      }

      if (isActive) {
        animationFrameRef.current = requestAnimationFrame(draw)
      }
    }

    if (isActive) {
      draw()
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [isActive, audioLevel])

  // Simple CSS-based visualization as fallback
  if (!isActive) {
    return null
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Canvas-based visualization */}
      <canvas
        ref={canvasRef}
        width={300}
        height={60}
        className="w-full max-w-sm h-15"
      />
      
      {/* CSS-based bars as fallback */}
      <div className="audio-wave-container">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="audio-wave-bar"
            style={{
              height: `${Math.random() * 20 + 8}px`,
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
}