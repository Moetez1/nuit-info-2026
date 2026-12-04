/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import {
  Accessibility, Atom, Bike, Binary, Bird, Bone, BookOpen, Baby, Brain, Building2, Clock, Cpu, Dna, Droplets, Ear,
  Eye, Factory, Fish, Flame, Globe, Hand, HandHeart, HeartPulse, Languages, Leaf, Lightbulb, Map, Microscope, Moon,
  Mountain, Orbit, Pill, Plane, Puzzle, Recycle, Rocket, Satellite, Shield, Snowflake, Sparkles, Sprout, Sun, Syringe,
  Telescope, TreePine, Users, Waves, Wheat, Wind, Zap, type LucideIcon,
} from 'lucide-react'
import type { IconeNom } from '@/data/types'

const ICONES: Record<IconeNom, LucideIcon> = {
  Accessibility, Atom, Bike, Binary, Bird, Bone, BookOpen, Baby, Brain, Building2, Clock, Cpu, Dna, Droplets, Ear,
  Eye, Factory, Fish, Flame, Globe, Hand, HandHeart, HeartPulse, Languages, Leaf, Lightbulb, Map, Microscope, Moon,
  Mountain, Orbit, Pill, Plane, Puzzle, Recycle, Rocket, Satellite, Shield, Snowflake, Sparkles, Sprout, Sun, Syringe,
  Telescope, TreePine, Users, Waves, Wheat, Wind, Zap,
}

export function OeuvreIcone({ nom, className }: { nom: IconeNom; className?: string }) {
  const Icone = ICONES[nom] ?? Sparkles
  return <Icone aria-hidden="true" focusable="false" className={className} strokeWidth={1.25} />
}
