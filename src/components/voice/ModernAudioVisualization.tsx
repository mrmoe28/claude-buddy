'use client'

import { useEffect, useRef } from 'react'

interface ModernAudioVisualizationProps {
  isActive: boolean
  isProcessing?: boolean
  audioLevel?: number
}

export function ModernAudioVisualization({ 
  isActive, 
  isProcessing = false, 
  audioLevel = 0.5 
}: ModernAudioVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationFrameRef = useRef<number>()
  const timeRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    const dpr = window.devicePixelRatio || 1
    canvas.width = 400 * dpr
    canvas.height = 80 * dpr
    canvas.style.width = '400px'
    canvas.style.height = '80px'
    ctx.scale(dpr, dpr)

    const draw = (timestamp: number) => {
      timeRef.current = timestamp * 0.001 // Convert to seconds
      
      const width = 400
      const height = 80
      
      // Clear canvas with subtle background
      ctx.fillStyle = isProcessing 
        ? 'rgba(59, 130, 246, 0.05)' // blue tint for processing
        : 'rgba(249, 115, 22, 0.05)' // orange tint for recording
      ctx.fillRect(0, 0, width, height)

      if (!isActive && !isProcessing) return

      if (isProcessing) {
        // Processing animation - flowing waves
        drawProcessingWaves(ctx, width, height, timeRef.current)
      } else {
        // Recording animation - dynamic bars
        drawRecordingBars(ctx, width, height, audioLevel, timeRef.current)
      }

      if (isActive || isProcessing) {
        animationFrameRef.current = requestAnimationFrame(draw)
      }
    }

    if (isActive || isProcessing) {
      animationFrameRef.current = requestAnimationFrame(draw)
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [isActive, isProcessing, audioLevel])

  const drawRecordingBars = (ctx: CanvasRenderingContext2D, width: number, height: number, level: number, time: number) => {
    const barCount = 40
    const barWidth = 4
    const spacing = (width - barCount * barWidth) / (barCount - 1)
    
    // Create gradient
    const gradient = ctx.createLinearGradient(0, 0, width, 0)
    gradient.addColorStop(0, 'rgba(249, 115, 22, 0.8)')   // orange
    gradient.addColorStop(0.3, 'rgba(251, 146, 60, 0.9)') // lighter orange
    gradient.addColorStop(0.7, 'rgba(239, 68, 68, 0.9)')  // red
    gradient.addColorStop(1, 'rgba(220, 38, 127, 0.8)')   // pink

    ctx.fillStyle = gradient

    for (let i = 0; i < barCount; i++) {
      const x = i * (barWidth + spacing)
      
      // Create wave-like pattern with randomness
      const waveHeight = Math.sin((i / barCount) * Math.PI * 4 + time * 3) * 0.3 + 0.7
      const randomFactor = Math.sin(time * 2 + i * 0.5) * 0.4 + 0.6
      const levelFactor = level * 0.8 + 0.2
      
      const barHeight = Math.max(
        4, 
        (height * 0.7) * waveHeight * randomFactor * levelFactor
      )
      
      const y = (height - barHeight) / 2
      
      // Add slight rounded effect
      ctx.fillRect(x, y, barWidth, barHeight)
      
      // Add glow effect
      ctx.shadowColor = 'rgba(249, 115, 22, 0.5)'
      ctx.shadowBlur = 4
      ctx.fillRect(x, y, barWidth, barHeight)
      ctx.shadowBlur = 0
    }
  }

  const drawProcessingWaves = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => {
    const centerY = height / 2
    
    // Create gradient for processing
    const gradient = ctx.createLinearGradient(0, 0, width, 0)
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.8)')   // blue
    gradient.addColorStop(0.25, 'rgba(147, 51, 234, 0.8)') // purple
    gradient.addColorStop(0.5, 'rgba(219, 39, 119, 0.8)')  // pink
    gradient.addColorStop(0.75, 'rgba(147, 51, 234, 0.8)') // purple
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.8)')   // blue

    // Draw multiple sine waves
    for (let wave = 0; wave < 3; wave++) {
      ctx.beginPath()
      ctx.strokeStyle = gradient
      ctx.lineWidth = 3 - wave * 0.5
      ctx.globalAlpha = 0.8 - wave * 0.2

      for (let x = 0; x < width; x++) {
        const frequency = 0.02 + wave * 0.01
        const amplitude = 15 + wave * 5
        const phase = time * 2 + wave * Math.PI / 3
        const y = centerY + Math.sin(x * frequency + phase) * amplitude

        if (x === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      
      ctx.stroke()
    }
    
    ctx.globalAlpha = 1
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border border-gray-200 dark:border-gray-600 shadow-inner"
          style={{ width: '400px', height: '80px' }}
        />
        
        {/* Overlay status */}
        <div className="absolute top-2 left-4 flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${
            isProcessing ? 'bg-blue-500 animate-pulse' : 'bg-orange-500 animate-bounce'
          }`}></div>
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
            {isProcessing ? 'Processing' : 'Recording'}
          </span>
        </div>
      </div>

      {/* Level indicator */}
      {isActive && !isProcessing && (
        <div className="w-64 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-150 ease-out rounded-full"
            style={{ width: `${Math.min(audioLevel * 100, 100)}%` }}
          ></div>
        </div>
      )}
    </div>
  )
}