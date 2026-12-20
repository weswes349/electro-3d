import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Html, RoundedBox } from '@react-three/drei'
import type { PanelDevice } from '@/domain/types'
import { transitionProgress, useExplorerStore } from '@/store/explorerStore'
import {
  MODULE_VISUAL_H,
  NOSE_H,
  TL,
  boardRetreat,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  seg,
  smoothstep,
  type DeviceSlot,
} from './layout'
import { overviewProgress } from '@/store/explorerStore'
import { bellFaceTexture, breakerFaceTexture, frameGlowTexture, rcdFaceTexture } from './textures'

interface Props {
  slot: DeviceSlot
  color: string
  label: string
  onOpen: (id: string) => void
}

const NOSE_FRONT = 1.05
const tmpV = new THREE.Vector3()
const tmpDir = new THREE.Vector3()
const tmpFwd = new THREE.Vector3()
const hero = new THREE.Vector3()
const park = new THREE.Vector3()
const pos = new THREE.Vector3()

/**
 * Un appareil modulaire du tableau : géométrie, interactions et chorégraphie
 * d'extraction (sortie du logement → rotation → stationnement à côté du plan).
 */
export function DeviceModule({ slot, color, label, onOpen }: Props) {
  const { device } = slot
  const group = useRef<THREE.Group>(null)
  const halo = useRef<THREE.MeshBasicMaterial>(null)
  const lever = useRef<THREE.Group>(null)
  const startTime = useRef<number | null>(null)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)

  const hovered = useExplorerStore((s) => s.hoveredId === device.id)
  const selected = useExplorerStore((s) => s.selectedId === device.id)
  const phase = useExplorerStore((s) => s.phase)
  const showColors = useExplorerStore((s) => s.showCircuitColors)

  const interactive = device.kind !== 'obturateur'
  const w = slot.width - 0.06
  const isRcd = device.kind === 'differentiel'

  const faceMap = useMemo(() => {
    if (device.kind === 'disjoncteur') return breakerFaceTexture(device, w)
    if (device.kind === 'differentiel') return rcdFaceTexture(device, w)
    if (device.kind === 'sonnerie') return bellFaceTexture(w)
    return null
  }, [device, w])

  const frameTex = frameGlowTexture()
  const glowColor = useMemo(() => new THREE.Color(color), [color])

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    if (startTime.current === null) startTime.current = state.clock.elapsedTime
    const elapsed = state.clock.elapsedTime - startTime.current
    const store = useExplorerStore.getState()

    // ── apparition : le module « s'enfiche » dans le tableau
    const delay = 0.45 + slot.row * 0.16 + slot.col * 0.03
    const k = seg(elapsed, delay, delay + 0.6)
    const introZ = -3.4 * (1 - easeOutBack(k))

    const isSelected = store.selectedId === device.id
    const t = transitionProgress.get()

    if (isSelected && t > 0) {
      const { z: boardZ } = boardRetreat(t, overviewProgress.get())

      // 1. sortie du logement
      const sPull = easeOutCubic(seg(t, TL.focusEnd, TL.pullEnd))
      // 2. trajet vers le centre + rotation
      const sSpin = easeInOutCubic(seg(t, TL.pullEnd, TL.spinEnd))
      // 3. stationnement à gauche du plan
      const sPark = easeInOutCubic(seg(t, TL.spinEnd, TL.parkEnd))
      const idleW = smoothstep(TL.parkEnd - 0.04, 1, t)

      const D = store.canonicalDistance
      const persp = camera as THREE.PerspectiveCamera
      const tanHalf = Math.tan(THREE.MathUtils.degToRad(persp.fov / 2))

      // position « héros » : centrée, environ 60 % de la hauteur d'écran
      const heroDepth = MODULE_VISUAL_H / (0.6 * 2 * tanHalf)
      hero.set(0, 0.4, D - heroDepth)

      // position de stationnement : alignée sur l'ancre HTML (colonne gauche)
      let parkScale = 1
      const a = store.anchor
      if (a && a.width > 0 && a.height > 0) {
        const ndcX = ((a.x + a.width / 2) / size.width) * 2 - 1
        const ndcY = -((a.y + a.height / 2) / size.height) * 2 + 1
        tmpV.set(ndcX, ndcY, 0.5).unproject(camera)
        tmpDir.copy(tmpV).sub(camera.position).normalize()
        camera.getWorldDirection(tmpFwd)
        const wanted = (MODULE_VISUAL_H * 1.08) / ((a.height / size.height) * 2 * tanHalf)
        // le module doit rester devant le tableau : au-delà, on le réduit au lieu de l'éloigner
        const maxDepth = D - 14
        const depth = Math.min(wanted, maxDepth)
        parkScale = depth / wanted
        park.copy(camera.position).addScaledVector(tmpDir, depth / Math.max(0.2, tmpDir.dot(tmpFwd)))
      } else {
        park.copy(hero)
      }

      // composition des trois segments (en coordonnées monde)
      pos.set(slot.x, slot.y, boardZ + 7.5 * sPull)
      pos.lerp(hero, sSpin)
      // petite courbe : le module « plonge » légèrement pendant le trajet
      pos.y += Math.sin(Math.PI * sSpin) * 1.2
      pos.lerp(park, sPark)

      const time = state.clock.elapsedTime
      pos.y += idleW * Math.sin(time * 1.3) * 0.25

      g.position.set(pos.x, pos.y, pos.z - boardZ) // le groupe parent recule de boardZ
      g.rotation.set(
        Math.sin(Math.PI * sSpin) * 0.28 + idleW * 0.06,
        Math.PI * 2 * sSpin - 0.42 * sPark + idleW * Math.sin(time * 0.55) * 0.38,
        Math.sin(Math.PI * sSpin) * -0.05,
      )
      g.scale.setScalar(1 + (parkScale - 1) * sPark)
    } else {
      if (g.scale.x !== 1) g.scale.setScalar(1)
      const lift = (hovered && phase === 'board' ? 0.38 : 0) + (store.locateId === device.id ? 0.25 + Math.sin(state.clock.elapsedTime * 6) * 0.25 : 0)
      g.position.x = slot.x
      g.position.y = slot.y
      g.position.z = THREE.MathUtils.damp(g.position.z, introZ + lift, k < 1 ? 60 : 14, dt)
      g.rotation.set(0, 0, 0)
    }

    // halo
    if (halo.current) {
      const pulse = 0.75 + Math.sin(state.clock.elapsedTime * 3.2) * 0.25
      const target = isSelected ? (t > 0 ? 1 : pulse) : hovered && phase === 'board' ? 0.65 : store.locateId === device.id ? pulse : 0
      halo.current.opacity = THREE.MathUtils.damp(halo.current.opacity, target, 10, dt)
    }

    // levier : petit « clic » quand le module quitte le tableau
    if (lever.current) {
      const target = isSelected && t > TL.focusEnd ? -0.42 : -0.32
      lever.current.rotation.x = THREE.MathUtils.damp(lever.current.rotation.x, target, 12, dt)
    }
  })

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive) return
    e.stopPropagation()
    if (useExplorerStore.getState().phase !== 'board') return
    useExplorerStore.getState().set({ hoveredId: device.id })
    document.body.style.cursor = 'pointer'
  }
  const handleOut = () => {
    if (!interactive) return
    if (useExplorerStore.getState().hoveredId === device.id) useExplorerStore.getState().set({ hoveredId: null })
    document.body.style.cursor = ''
  }
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!interactive) return
    e.stopPropagation()
    if (e.delta > 6) return // c'était un glisser (rotation caméra)
    document.body.style.cursor = ''
    onOpen(device.id)
  }

  if (device.kind === 'obturateur') {
    return (
      <group ref={group} position={[slot.x, slot.y, -3]}>
        <RoundedBox args={[w, NOSE_H - 0.05, 0.95]} radius={0.08} smoothness={3} position={[0, 0, 0.02]}>
          <meshStandardMaterial color="#f5f6f6" roughness={0.42} />
        </RoundedBox>
        <mesh position={[0, 0, 0.5]}>
          <planeGeometry args={[0.05, NOSE_H - 0.6]} />
          <meshBasicMaterial color="#dfe2e5" />
        </mesh>
      </group>
    )
  }

  const leverColor = isRcd ? '#8b8e93' : '#17181a'
  const leverW = isRcd ? 1.5 : 0.86
  const leverX = isRcd ? -w * 0.22 : 0
  const wireXs = isRcd ? [-w * 0.3, w * 0.3] : [-w * 0.22, w * 0.22]

  return (
    <group
      ref={group}
      position={[slot.x, slot.y, -3]}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {/* corps (caché derrière le plastron tant que le module est en place) */}
      <mesh position={[0, 0, -3.25]}>
        <boxGeometry args={[w, 8.8, 5.6]} />
        <meshStandardMaterial color="#d3d6da" roughness={0.55} />
      </mesh>
      {/* bornes de raccordement + vis */}
      {[1, -1].map((side) => (
        <group key={side} position={[0, side * 3.25, -0.43]}>
          {wireXs.map((x) => (
            <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 0.12, 20]} />
              <meshStandardMaterial color="#c9cdd2" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
        </group>
      ))}
      {/* câbles phase (marron) / neutre (bleu) */}
      {[1, -1].map((side) =>
        wireXs.map((x, i) => (
          <mesh key={`${side}-${x}`} position={[x, side * 5.9, -2.6]}>
            <cylinderGeometry args={[0.17, 0.17, 3.0, 12]} />
            <meshStandardMaterial color={i === 0 ? '#7b4a25' : '#2563eb'} roughness={0.5} />
          </mesh>
        )),
      )}
      {/* nez de l'appareil */}
      <RoundedBox args={[w, NOSE_H, 1.5]} radius={0.1} smoothness={3} position={[0, 0, 0.3]}>
        <meshStandardMaterial color="#e7e8ea" roughness={0.45} />
      </RoundedBox>
      {faceMap && (
        <mesh position={[0, 0, NOSE_FRONT + 0.006]}>
          <planeGeometry args={[w - 0.04, NOSE_H - 0.06]} />
          <meshStandardMaterial map={faceMap} roughness={0.5} />
        </mesh>
      )}
      {/* levier de commande */}
      {device.kind !== 'sonnerie' && (
        <group ref={lever} position={[leverX, 0.62, NOSE_FRONT]} rotation={[-0.32, 0, 0]}>
          <RoundedBox args={[leverW, 1.3, 0.72]} radius={0.12} smoothness={3} position={[0, 0.6, 0.22]}>
            <meshStandardMaterial color={leverColor} roughness={0.38} metalness={0.05} />
          </RoundedBox>
        </group>
      )}
      {/* bouton test des différentiels */}
      {isRcd && (
        <mesh position={[w * 0.21, -1.2, NOSE_FRONT + 0.12]}>
          <boxGeometry args={[0.7, 0.55, 0.24]} />
          <meshStandardMaterial color="#9a9da2" roughness={0.5} />
        </mesh>
      )}
      {/* repère couleur du circuit */}
      {showColors && (
        <mesh position={[0, -NOSE_H / 2 + 0.18, NOSE_FRONT + 0.02]}>
          <planeGeometry args={[w * 0.78, 0.2]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      )}
      {/* halo de sélection */}
      <mesh position={[0, 0, NOSE_FRONT + 0.08]} renderOrder={10}>
        <planeGeometry args={[w + 2.2, NOSE_H + 2.4]} />
        <meshBasicMaterial
          ref={halo}
          map={frameTex}
          color={glowColor}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {hovered && phase === 'board' && !selected && (
        <Html position={[0, NOSE_H / 2 + 1.1, NOSE_FRONT]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full border border-white/15 bg-ink-900/90 px-3 py-1 font-mono text-[11px] tracking-wide text-white shadow-lg backdrop-blur">
            <span className="mr-1.5 inline-block size-2 rounded-full align-middle" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />
            <span className="font-semibold">{device.id}</span>
            <span className="mx-1.5 text-white/40">·</span>
            {label}
          </div>
        </Html>
      )}
    </group>
  )
}
