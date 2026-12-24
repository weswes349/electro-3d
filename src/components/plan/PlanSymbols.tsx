import type { EquipmentType } from '@/domain/types'

interface SymbolProps {
  type: EquipmentType
  color: string
  /** couleur de remplissage quand l'équipement est alimenté */
  active?: boolean
  indicative?: boolean
}

/**
 * Symboles du plan électrique (symboles usuels des plans d'électricité du bâtiment), d'après la légende du plan d'exemple A404
 * (PC 16A+T, interrupteurs, pot de centre, applique, RJ45, 20 A, 32 A…).
 * Dessinés autour de (0, 0), en unités du plan.
 */
export function PlanSymbol({ type, color, active = false, indicative = false }: SymbolProps) {
  const sw = 1.05
  const dash = indicative ? '2 1.6' : undefined
  const fillActive = active ? color : 'none'
  switch (type) {
    case 'pc16':
      return (
        <g>
          <line x1={0} y1={-3} x2={0} y2={-6.6} stroke={color} strokeWidth={sw} />
          <line x1={-2} y1={-6.6} x2={2} y2={-6.6} stroke={color} strokeWidth={sw} />
          <circle r={3.2} fill={color} />
        </g>
      )
    case 'pc20':
    case 'pc32':
      return (
        <g>
          <line x1={0} y1={-9} x2={0} y2={-2.6} stroke={color} strokeWidth={sw} />
          <path d="M-3.2 -2.6 L3.2 -2.6 L0 3 Z" fill={type === 'pc20' ? color : fillActive} stroke={color} strokeWidth={sw} />
          {type === 'pc32' && <line x1={-3.6} y1={-5.2} x2={3.6} y2={-5.2} stroke={color} strokeWidth={sw} />}
        </g>
      )
    case 'rj45':
      return (
        <g>
          <circle r={2.8} fill={fillActive} stroke={color} strokeWidth={sw} />
          <line x1={0} y1={-2.8} x2={0} y2={-6.4} stroke={color} strokeWidth={sw} />
          <text x={4} y={1.4} fontSize={3.4} fill={color} fontFamily="JetBrains Mono Variable, monospace">
            RJ45
          </text>
        </g>
      )
    case 'light':
      return (
        <g>
          <circle r={8.5} fill={active ? `${color}33` : 'none'} stroke={color} strokeWidth={1.15} strokeDasharray={dash} />
          <circle r={1.3} fill={color} opacity={active ? 1 : 0.6} />
        </g>
      )
    case 'applique':
      return (
        <g>
          <path d="M-6 2 A6 6 0 0 1 6 2 Z" fill={active ? color : 'none'} stroke={color} strokeWidth={sw} />
          <path d="M-3 2 L3 2 L0 -2.4 Z" fill={color} />
        </g>
      )
    case 'switch':
    case 'switch-temoin':
      return (
        <g>
          <line x1={1.5} y1={-1.5} x2={6} y2={-6} stroke={color} strokeWidth={sw} />
          <circle r={2.2} fill={type === 'switch-temoin' ? color : '#0b1324'} stroke={color} strokeWidth={sw} />
        </g>
      )
    case 'va-et-vient':
      return (
        <g>
          <line x1={1.5} y1={-1.5} x2={6} y2={-6} stroke={color} strokeWidth={sw} />
          <line x1={-1.5} y1={-1.5} x2={-6} y2={-6} stroke={color} strokeWidth={sw} />
          <circle r={2.2} fill="#0b1324" stroke={color} strokeWidth={sw} />
        </g>
      )
    case 'double':
      return (
        <g>
          <line x1={1.5} y1={-1.5} x2={7} y2={-7} stroke={color} strokeWidth={sw} />
          <line x1={4} y1={-4} x2={6.5} y2={-1.5} stroke={color} strokeWidth={sw} />
          <line x1={5.6} y1={-5.6} x2={8.1} y2={-3.1} stroke={color} strokeWidth={sw} />
          <circle r={2.2} fill="#0b1324" stroke={color} strokeWidth={sw} />
        </g>
      )
    case 'rayonnant':
      return (
        <g>
          <rect x={-14} y={-3.6} width={28} height={7.2} rx={1} fill={active ? `${color}30` : '#0b1324'} stroke={color} strokeWidth={sw} />
          <text x={0} y={1.3} fontSize={3.5} textAnchor="middle" fill={color} fontFamily="Inter Variable, sans-serif" letterSpacing={0.2}>
            RAYONNANT
          </text>
        </g>
      )
    case 'seche-serviettes':
      return (
        <g>
          <rect x={-12} y={-3.4} width={24} height={6.8} fill={active ? `${color}30` : '#0b1324'} stroke={color} strokeWidth={sw} />
          {[-8, -4, 0, 4, 8].map((x) => (
            <line key={x} x1={x - 1.5} y1={3.4} x2={x + 1.5} y2={-3.4} stroke={color} strokeWidth={0.5} opacity={0.6} />
          ))}
          <text x={0} y={1.2} fontSize={3.2} textAnchor="middle" fill={color} fontFamily="Inter Variable, sans-serif" fontWeight={600}>
            S/SERV
          </text>
        </g>
      )
    case 'vr':
      return (
        <g>
          <line x1={0} y1={-6} x2={0} y2={2} stroke={color} strokeWidth={sw} />
          <circle cy={3.6} r={2.6} fill={color} />
          <text x={3.6} y={-2.4} fontSize={3.4} fill={color} fontFamily="JetBrains Mono Variable, monospace" fontWeight={600}>
            VR
          </text>
        </g>
      )
    case 'hotte':
      return (
        <g>
          <path d="M-5 2.5 L5 2.5 L2 -1.5 L-2 -1.5 Z" fill={fillActive} stroke={color} strokeWidth={sw} />
          <line x1={0} y1={-1.5} x2={0} y2={-6} stroke={color} strokeWidth={sw} />
          <circle cy={-6} r={1.2} fill={color} />
        </g>
      )
    case 'daaf':
      return (
        <g>
          <circle r={4.6} fill="#0b1324" stroke={color} strokeWidth={sw} />
          <text y={1.6} fontSize={4.4} textAnchor="middle" fill={color} fontFamily="Inter Variable, sans-serif" fontWeight={700}>
            D
          </text>
        </g>
      )
    case 'tableau':
      return (
        <g>
          <rect x={-9} y={-4.5} width={18} height={9} fill="#0b1324" stroke={color} strokeWidth={1.2} />
          <path d="M-9 4.5 L9 -4.5 L9 4.5 Z" fill={color} />
        </g>
      )
    case 'ic':
      return (
        <g>
          <rect x={-5} y={-3.4} width={10} height={6.8} rx={1.2} fill={active ? `${color}40` : '#0b1324'} stroke={color} strokeWidth={sw} strokeDasharray={dash} />
          <text y={1.3} fontSize={3.4} textAnchor="middle" fill={color} fontFamily="Inter Variable, sans-serif" fontWeight={700}>
            IC
          </text>
        </g>
      )
    case 'sonnerie':
      return (
        <g>
          <circle r={5.2} fill="#0b1324" stroke={color} strokeWidth={sw} strokeDasharray={dash ?? '2 1.6'} />
          <path
            d="M-2.6 2 Q-2.2 1 -2.2 -0.6 Q-2 -3 0 -3 Q2 -3 2.2 -0.6 Q2.2 1 2.6 2 Z"
            fill={active ? color : 'none'}
            stroke={color}
            strokeWidth={0.8}
          />
          <circle cy={2.8} r={0.7} fill={color} />
        </g>
      )
  }
}
