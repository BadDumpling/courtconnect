'use client'

import dynamic from 'next/dynamic'
import type { Court } from '@/types'

const CourtsMap = dynamic(() => import('./CourtsMap'), { ssr: false })

interface CourtsMapLoaderProps {
  courts: Court[]
}

export default function CourtsMapLoader({ courts }: CourtsMapLoaderProps) {
  return <CourtsMap courts={courts} />
}
