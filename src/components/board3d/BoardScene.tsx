import { Suspense, useEffect, useMemo, useRef, type ComponentRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { CameraControls, Environment, Lightformer } from '@react-three/drei'
import type { PanelContext } from '@/data'
import { overviewProgress, transitionProgress, useExplorerStore } from '@/store/explorerStore'
import { deviceColor } from '@/lib/resolve'
import { Enclosure } from './Enclosure'
import { DeviceModule } from './DeviceModule'
import { LABEL_H, boardRetreat, computeSlots, enclosureSize, labelY, seg } from './layout'
import { glowTexture, scanTexture, wallTexture } from './textures'

const FOV = 32

interface Props {
  ctx: PanelContext
  onOpen: (deviceId: string) => void
}

export function BoardScene({ ctx, onOpen }: Props) {
  return (
    <Canvas
      className="touch-none-all"
      dpr={[1, 2]}
      camera={{ fov: FOV, near: 0.5, far: 2000, position: [0, 0, 260] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => useExplorerStore.getState().set({ hoveredId: null })}
    >
      <color attach="background" args={['#05080f']} />
      <Suspense fallback={null}>
        <Lighting />
        <Wall />
        <Board ctx={ctx} onOpen={onOpen} />
        <CameraRig rows={ctx.panel.rows.length} cols={ctx.panel.modulesPerRow} />
      </Suspense>
    </Canvas>
  )
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[16, 24, 42]} intensity={2.3} color="#ffffff" />
      <directionalLight position={[-30, -8, 30]} intensity={0.55} color="#9cc7ff" />
      <pointLight position={[0, 40, 18]} intensity={350} distance={120} color="#d6ecff" />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.2} position={[0, 14, 40]} scale={[60, 12, 1]} color="#ffffff" />
        <Lightformer intensity={1.2} position={[-40, 0, 20]} rotation-y={Math.PI / 3} scale={[30, 50, 1]} color="#7cc8ff" />
        <Lightformer intensity={0.9} position={[40, -10, 20]} rotation-y={-Math.PI / 3} scale={[30, 50, 1]} color="#a78bfa" />
      </Environment>
    </>
  )
}

function Wall() {
  const tex = wallTexture()
  return (
    <mesh position={[0, 0, -7.5]}>
      <planeGeometry args={[320, 320]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  )
}

function Board({ ctx, onOpen }: Props) {
  const group = useRef<THREE.Group>(null)
  const dim = useRef<THREE.MeshBasicMaterial>(null)
  const slots = useMemo(() => computeSlots(ctx.panel), [ctx.panel])
  const rows = ctx.panel.rows.length

  useFrame(() => {
    const { z, dim: d } = boardRetreat(transitionProgress.get(), overviewProgress.get())
    if (group.current) group.current.position.z = z
    if (dim.current) dim.current.opacity = d
  })

  const labelOf = (id: string) => {
    const d = ctx.devices.find((x) => x.id === id)
    const c = ctx.circuits.find((x) => x.id === d?.circuitId)
    if (d?.kind === 'differentiel') return `Différentiel ${d.rating} A ${d.sensitivityMa} mA`
    return c?.name ?? d?.boardLabel ?? 'Non repéré'
  }

  return (
    <group ref={group}>
      <Enclosure panel={ctx.panel} />
      {slots.map((slot) => (
        <DeviceModule
          key={slot.device.id}
          slot={slot}
          color={deviceColor(ctx, slot.device)}
          label={labelOf(slot.device.id)}
          onOpen={onOpen}
        />
      ))}
      <LabelHighlights ctx={ctx} rows={rows} />
      <ScanLine rows={rows} cols={ctx.panel.modulesPerRow} />
      {/* voile d'assombrissement : le tableau passe au second plan */}
      <mesh position={[0, 0, 1.7]} renderOrder={5}>
        <planeGeometry args={[600, 600]} />
        <meshBasicMaterial ref={dim} color="#03060c" transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Surbrillance de la case d'étiquette du module survolé / sélectionné. */
function LabelHighlights({ ctx, rows }: { ctx: PanelContext; rows: number }) {
  const hoveredId = useExplorerStore((s) => s.hoveredId)
  const selectedId = useExplorerStore((s) => s.selectedId)
  const locateId = useExplorerStore((s) => s.locateId)
  const slots = useMemo(() => computeSlots(ctx.panel), [ctx.panel])
  const glow = glowTexture()
  const ids = [...new Set([hoveredId, selectedId, locateId].filter(Boolean) as string[])]
  return (
    <>
      {ids.map((id) => {
        const s = slots.find((x) => x.device.id === id)
        if (!s) return null
        const color = deviceColor(ctx, s.device)
        return (
          <mesh key={id} position={[s.x, labelY(s.row, rows), 0.42]} renderOrder={4}>
            <planeGeometry args={[s.width + 1.4, LABEL_H + 1.4]} />
            <meshBasicMaterial
              map={glow}
              color={color}
              transparent
              opacity={0.55}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        )
      })}
    </>
  )
}

/** Balayage lumineux d'ouverture sur le tableau. */
function ScanLine({ rows, cols }: { rows: number; cols: number }) {
  const ref = useRef<THREE.Mesh>(null)
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const start = useRef<number | null>(null)
  const { w, h } = enclosureSize(rows, cols)
  const tex = scanTexture()
  useFrame((state) => {
    if (start.current === null) start.current = state.clock.elapsedTime
    const t = seg(state.clock.elapsedTime - start.current, 0.3, 2.1)
    // uniquement pendant l'apparition, en vue tableau
    const on = useExplorerStore.getState().phase === 'board' && t > 0 && t < 1
    if (ref.current) {
      ref.current.position.y = h / 2 - t * h
      ref.current.visible = on
    }
    if (mat.current) mat.current.opacity = on ? Math.sin(Math.PI * t) * 0.9 : 0
  })
  return (
    <mesh ref={ref} position={[0, h / 2, 1.5]} renderOrder={8}>
      <planeGeometry args={[w + 6, 2.4]} />
      <meshBasicMaterial
        ref={mat}
        map={tex}
        color="#3ee8ff"
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

/** Caméra : vue générale légèrement en perspective, vue de face pendant les transitions. */
function CameraRig({ rows, cols }: { rows: number; cols: number }) {
  const ref = useRef<ComponentRef<typeof CameraControls>>(null)
  const size = useThree((s) => s.size)
  const phase = useExplorerStore((s) => s.phase)
  const resetViewToken = useExplorerStore((s) => s.resetViewToken)
  const zoomToken = useExplorerStore((s) => s.zoomToken)
  const introDone = useRef(false)

  const D = useMemo(() => {
    const { w, h } = enclosureSize(rows, cols)
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const aspect = size.width / Math.max(1, size.height)
    // marge pour la barre supérieure et les commandes
    const fitH = (h / 2 + 5) / tanHalf
    // sur écran étroit, on garde de la place pour la barre de commandes à droite
    const fitW = (w / 2 + (aspect < 0.8 ? 8 : 2.5)) / (tanHalf * aspect)
    return Math.max(fitH, fitW) * 1.04
  }, [rows, cols, size.width, size.height])

  useEffect(() => {
    useExplorerStore.getState().set({ canonicalDistance: D })
  }, [D])

  const goDefault = (animate: boolean) => {
    ref.current?.setLookAt(D * 0.13, D * 0.05, D, 0, -0.5, 0, animate)
  }
  const goFront = (animate: boolean) => {
    ref.current?.setLookAt(0, 0, D, 0, 0, 0, animate)
  }

  // ouverture : travelling depuis une vue lointaine et inclinée
  useEffect(() => {
    const c = ref.current
    if (!c || introDone.current) return
    introDone.current = true
    c.setLookAt(-D * 0.55, D * 0.35, D * 1.9, 0, 0, 0, false)
    const id = window.setTimeout(() => goDefault(true), 60)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [D])

  useEffect(() => {
    if (!ref.current || !introDone.current) return
    if (phase === 'opening' || phase === 'overview' || phase === 'plan') goFront(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, D])

  // retour à la vue générale à la fin de l'animation de retour
  const prevPhase = useRef(phase)
  useEffect(() => {
    if (prevPhase.current !== 'board' && phase === 'board') goDefault(true)
    prevPhase.current = phase
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  useEffect(() => {
    if (resetViewToken > 0) goDefault(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetViewToken])

  useEffect(() => {
    if (zoomToken.n > 0) ref.current?.dolly(zoomToken.dir * D * 0.18, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomToken])

  const enabled = phase === 'board'

  return (
    <CameraControls
      ref={ref}
      makeDefault
      enabled={enabled}
      smoothTime={0.55}
      draggingSmoothTime={0.12}
      minDistance={22}
      maxDistance={D * 2.2}
      minAzimuthAngle={-1.15}
      maxAzimuthAngle={1.15}
      minPolarAngle={Math.PI / 2 - 0.95}
      maxPolarAngle={Math.PI / 2 + 0.85}
      dollyToCursor
    />
  )
}
