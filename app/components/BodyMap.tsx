'use client'

import MaleBodyMap from './MaleBodyMap'
import FemaleBodyMap from './FemaleBodyMap'

interface BodyMapProps {
  gender: string
}

export default function BodyMap({ gender }: BodyMapProps) {
  if (gender === 'Female') {
    return <FemaleBodyMap />
  }

  return <MaleBodyMap />
}